import {NextResponse} from 'next/server';
import sharp from 'sharp';
import {getComplaints,updateComplaint} from '@/lib/store';
import {hasOfficerSession} from '@/lib/auth';
import {uploadRoadPhoto} from '@/lib/cloudinary';

export const runtime='nodejs';
export const maxDuration=30;
export async function POST(req:Request){
  if(!await hasOfficerSession(req))return NextResponse.json({error:'Official sign-in required.'},{status:401});
  try{
    const form=await req.formData(),complaintId=form.get('complaintId'),approved=form.get('approved'),reason=form.get('reason'),file=form.get('image');
    if(typeof complaintId!=='string'||(approved!=='true'&&approved!=='false')||typeof reason!=='string'||!(file instanceof File))return NextResponse.json({error:'A repair verdict and photo are required.'},{status:400});
    if(file.size===0||file.size>4*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type))return NextResponse.json({error:'Choose a JPEG, PNG, or WebP after-repair photo under 4 MB.'},{status:415});
    const before=(await getComplaints()).find(item=>item.id===complaintId);
    if(!before)return NextResponse.json({error:'Complaint not found.'},{status:404});
    if(!before.photoUrl)return NextResponse.json({error:'This ticket has no original photo, so repair proof cannot be compared.'},{status:422});
    const bytes=Buffer.from(await file.arrayBuffer()),optimized=await sharp(bytes,{limitInputPixels:20_000_000}).rotate().resize({width:1280,height:1280,fit:'inside',withoutEnlargement:true}).jpeg({quality:80,mozjpeg:true}).toBuffer();
    const {url:afterPhotoUrl}=await uploadRoadPhoto(optimized,complaintId,'after');
    const updated=await updateComplaint(complaintId,{status:'REPAIR_PROOF_SUBMITTED',afterPhotoUrl,repairRecommendation:approved==='true',repairReason:reason.slice(0,1000),repairSubmittedAt:new Date().toISOString(),statusReason:'Repair proof uploaded by an authorized officer. Awaiting final review.'});
    return NextResponse.json({complaint:{id:updated?.id,status:updated?.status,afterPhotoUrl},recommendation:approved==='true',reason:reason.slice(0,1000)});
  }catch{return NextResponse.json({error:'Repair verification failed.'},{status:500});}
}
