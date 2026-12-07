import {NextResponse} from 'next/server';
import {getComplaints,updateComplaint} from '@/lib/store';
import {hasOfficerSession} from '@/lib/auth';

export async function POST(req:Request){
  if(!hasOfficerSession(req))return NextResponse.json({error:'Official sign-in required.'},{status:401});
  try{
    const {complaintId,approved,reason,afterPhotoDataUrl}=await req.json();
    if(typeof complaintId!=='string'||typeof approved!=='boolean'||typeof reason!=='string')return NextResponse.json({error:'A repair verdict is required.'},{status:400});
    if(typeof afterPhotoDataUrl!=='string'||!/^data:image\/[\w.+-]+;base64,/.test(afterPhotoDataUrl)||afterPhotoDataUrl.length>16*1024*1024)return NextResponse.json({error:'The after-repair image is missing or too large.'},{status:400});
    const before=(await getComplaints()).find(item=>item.id===complaintId);
    if(!before)return NextResponse.json({error:'Complaint not found.'},{status:404});
    if(!before.photoDataUrl)return NextResponse.json({error:'This ticket has no original photo, so repair proof cannot be compared.'},{status:422});
    const updated=await updateComplaint(complaintId,{status:'REPAIR_PROOF_SUBMITTED',afterPhotoDataUrl,repairRecommendation:approved,repairReason:reason.slice(0,1000),repairSubmittedAt:new Date().toISOString(),statusReason:'Repair proof uploaded by an authorized officer. Awaiting final review.'});
    return NextResponse.json({complaint:updated,recommendation:approved,reason:reason.slice(0,1000)});
  }catch{return NextResponse.json({error:'Repair verification failed.'},{status:500});}
}
