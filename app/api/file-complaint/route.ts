import {createHash,randomBytes,randomUUID} from 'node:crypto';
import sharp from 'sharp';
import {NextResponse} from 'next/server';
import {AnalysisSchema} from '@/lib/analysis';
import {verifyAnalysisToken} from '@/lib/analysis-token';
import {haversine,nearestRoad} from '@/lib/geo';
import {addComplaint,getComplaints,getRoads,updateComplaint} from '@/lib/store';
import {uploadRoadPhoto} from '@/lib/cloudinary';
import type {Complaint} from '@/lib/types';

export const runtime='nodejs';
export const maxDuration=30;

function escapeHtml(value:string){return value.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]||char));}
function safeText(value:unknown,max:number){return typeof value==='string'?value.trim().slice(0,max):'';}

export async function POST(request:Request){
  try{
    const contentLength=Number(request.headers.get('content-length')||0);
    if(contentLength>4.3*1024*1024)return NextResponse.json({error:'Photo must be under 4 MB.'},{status:413});
    const form=await request.formData();
    const rawAnalysis=form.get('analysis'),imageFile=form.get('image');
    if(typeof rawAnalysis!=='string'||!(imageFile instanceof File))return NextResponse.json({error:'A photo and validated model result are required.'},{status:400});
    let submittedAnalysis:unknown;
    try{submittedAnalysis=JSON.parse(rawAnalysis);}catch{return NextResponse.json({error:'The pothole analysis was malformed. Analyze the photo again.'},{status:400});}
    const parsed=AnalysisSchema.safeParse(submittedAnalysis),rawLat=form.get('lat'),rawLng=form.get('lng');
    if(!parsed.success||typeof rawLat!=='string'||typeof rawLng!=='string'||!rawLat.trim()||!rawLng.trim())return NextResponse.json({error:'A valid analysis and map location are required.'},{status:400});
    const lat=Number(rawLat),lng=Number(rawLng);
    if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180){
      return NextResponse.json({error:'A valid analysis and map location are required.'},{status:400});
    }
    if(imageFile.size===0||imageFile.size>4*1024*1024||!['image/jpeg','image/png','image/webp'].includes(imageFile.type))return NextResponse.json({error:'Choose a valid JPEG, PNG, or WebP photo under 4 MB.'},{status:415});
    const image=Buffer.from(await imageFile.arrayBuffer()),token=safeText(form.get('analysisToken'),2048);
    if(!verifyAnalysisToken(token,image,parsed.data))return NextResponse.json({error:'This analysis has expired or does not match the uploaded photo. Analyze the photo again.'},{status:403});
    const analysis=parsed.data;
    if(!analysis.isRoadPothole)return NextResponse.json({error:'The selected photo did not pass the pothole detector confidence threshold.'},{status:422});

    const [complaints,roads]=await Promise.all([getComplaints(),getRoads()]);
    const existing=complaints.filter(c=>c.status!=='VERIFIED_CLOSED'&&haversine({lat,lng},{lat:c.lat,lng:c.lng})<=150).sort((a,b)=>haversine({lat,lng},{lat:a.lat,lng:a.lng})-haversine({lat,lng},{lat:b.lat,lng:b.lng}))[0]||null;
    const closest=nearestRoad({lat,lng},roads),roadRecord=closest&&closest.distanceMeters<150?closest.road:null;
    const underWarranty=!!roadRecord&&new Date(roadRecord.warrantyExpiryDate)>=new Date();
    let rainProbability=0;
    try{
      const weather=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&hourly=precipitation_probability&forecast_days=2`,{signal:AbortSignal.timeout(5000)});
      if(weather.ok){const forecast=await weather.json();rainProbability=Math.max(0,...(forecast.hourly?.precipitation_probability||[]).slice(0,48).filter((v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)));}
    }catch{}
    const visualCoverage=Math.min(20,analysis.imageCoveragePercent*1.5);
    const priorityScore=Math.min(100,Math.round(analysis.confidence*65+visualCoverage+(rainProbability>50?15:0)+(existing?5:0)));
    if(existing){
      const updated=await updateComplaint(existing.id,{priorityScore:Math.max(existing.priorityScore,priorityScore),statusReason:'A new detector-flagged report was received within 150 m; officer review is recommended.'});
      return NextResponse.json({complaint:{id:updated?.id||existing.id,status:updated?.status||existing.status,roadName:updated?.roadName||existing.roadName},nearbyDuplicate:{id:existing.id,roadName:existing.roadName},dispatch:{sent:false,reason:'Similar open report found within 150 m; this report was linked for review.'},noticePreview:{recipient:process.env.DEMO_CONTRACTOR_EMAIL||null,subject:`Road damage field review · ${existing.id}`,body:'This report was linked to a nearby open report. No additional email will be sent.',available:false,reason:'A similar open report already exists; duplicate reports do not trigger another email.'}});
    }

    const photo=await sharp(image,{limitInputPixels:20_000_000}).rotate().resize({width:1280,height:1280,fit:'inside',withoutEnlargement:true}).jpeg({quality:80,mozjpeg:true}).toBuffer();
    const id=`RG-${new Date().getFullYear()}-${randomUUID().slice(0,8).toUpperCase()}`;
    const {url:photoUrl}=await uploadRoadPhoto(photo,id,'before');
    const recipient=process.env.DEMO_CONTRACTOR_EMAIL?.trim()||null;
    const mailConfigured=!!(recipient&&process.env.SMTP_HOST&&process.env.SMTP_PORT&&process.env.SMTP_USER&&process.env.SMTP_PASS);
    const canSendNotice=underWarranty&&!!roadRecord?.tenderId&&mailConfigured;
    const noticeToken=canSendNotice?randomBytes(32).toString('base64url'):null;
    const noticeExpiresAt=noticeToken?new Date(Date.now()+10*60*1000).toISOString():null;
    const locationSource=safeText(form.get('source'),40)||'Map pin';
    const base:Complaint={
      id,createdAt:new Date().toISOString(),lat,lng,locationSource,streetName:roadRecord?.roadName||'Nellore area',roadId:roadRecord?.id||null,
      roadName:roadRecord?.roadName||'Unmatched road',tenderId:roadRecord?.tenderId||null,contractor:roadRecord?.contractor||null,warrantyActive:underWarranty,
      status:'PENDING_REVIEW',isRoadPothole:true,sizeClass:'Not measured',estLengthCm:null,estWidthCm:null,estAreaSqM:null,severityScore:null,
      detectionConfidence:analysis.confidence,imageCoveragePercent:analysis.imageCoveragePercent,modelId:analysis.modelId,modelRevision:analysis.modelRevision,
      depthCategory:'Not measured',failureCause:'Pothole candidate detected; field inspection required.',priorityScore,rainProbability,asphaltKg:null,
      photoUrl,noticeHtml:'',noticeSendTokenHash:noticeToken?createHash('sha256').update(noticeToken).digest('hex'):null,noticeSendExpiresAt:noticeExpiresAt,emailSentAt:null,duplicateOf:null,statusReason:underWarranty?'Candidate matched to a synthetic active warranty record; field verification is required before a repair notice.':roadRecord?'Candidate matched to an expired synthetic warranty record; officer review is required.':'No matching road record was found; verify location and registry before dispatch.',
    };
    const locationLink=`https://maps.google.com/?q=${lat},${lng}`;
    const fallback=`RoadGuard AI report ${id}\nRoad: ${base.roadName} · Tender: ${roadRecord?.tenderId||'unmatched'}\nLocation: ${lat.toFixed(5)}, ${lng.toFixed(5)}\nA road-damage candidate was flagged for field review. Confirm the defect, dimensions, warranty, and repair scope on site before authorizing work.`;
    const draft=safeText(form.get('noticeDraft'),5000);
    const emailBody=draft||fallback;
    const emailContext=`${emailBody}\n\nOpen reported location: ${locationLink}\n\nModel output is a pothole candidate only; this email does not authorize work. Confirm the defect, dimensions, and warranty in the field.`;
    const html=`<h2>RoadGuard AI — ${underWarranty?'DLP candidate for field review':'Road damage report for review'}</h2><p>${escapeHtml(emailBody).replace(/\r?\n/g,'<br>')}</p><p><a href="${locationLink}">Open reported location</a></p><p>Model output is a pothole candidate only; this message does not authorize work. Confirm the defect, dimensions, and warranty in the field.</p>`;
    const unavailableReason=!underWarranty?'No active warranty match was found, so a contractor notice cannot be sent.':!roadRecord?.tenderId?'No tender record is available for this report.':!mailConfigured?'Email delivery is not configured. Ask the project administrator to check SMTP settings.':'';
    const dispatch={sent:false,reason:canSendNotice?'Waiting for your email confirmation.':unavailableReason};
    base.noticeHtml=html;
    await addComplaint(base);
    return NextResponse.json({complaint:{id:base.id,status:base.status,roadName:base.roadName,priorityScore:base.priorityScore,photoUrl:base.photoUrl},nearbyDuplicate:null,dispatch,warranty:{underWarranty,roadRecord:roadRecord?{roadName:roadRecord.roadName,tenderId:roadRecord.tenderId}:null,distanceMeters:closest?Math.round(closest.distanceMeters):null},triage:{score:priorityScore,reason:'Confidence, image-space coverage, rainfall, and nearby-report context. Not engineering severity.'},noticePreview:{recipient,subject:`Road damage field review · ${id}`,body:emailContext,available:canSendNotice,reason:unavailableReason||''},...(noticeToken?{noticeToken}:{})},{headers:{'Cache-Control':'no-store'}});
  }catch(error){
    console.error('Complaint filing failed:',error);
    const message=error instanceof Error?error.message:'Could not file the road report.';
    return NextResponse.json({error:/Firebase|Firestore|Cloudinary|photo/i.test(message)?message:'Could not file the road report. Please try again.'},{status:500});
  }
}
