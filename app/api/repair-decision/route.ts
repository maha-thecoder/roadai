import {NextResponse} from 'next/server';
import {hasOfficerSession} from '@/lib/auth';
import {getComplaints,updateComplaint} from '@/lib/store';

export async function POST(request:Request){
  if(!await hasOfficerSession(request))return NextResponse.json({error:'Official sign-in required.'},{status:401});
  try{
    const body=await request.json(),complaintId=typeof body.complaintId==='string'?body.complaintId:'',resolved=body.resolved,reason=typeof body.reason==='string'?body.reason.trim().slice(0,1000):'';
    if(!complaintId||typeof resolved!=='boolean')return NextResponse.json({error:'Choose a repair outcome.'},{status:400});
    const complaint=(await getComplaints()).find(item=>item.id===complaintId);
    if(!complaint)return NextResponse.json({error:'Report not found.'},{status:404});
    if(complaint.status!=='REPAIR_PROOF_SUBMITTED'||!complaint.afterPhotoUrl)return NextResponse.json({error:'Upload repair evidence before reviewing this report.'},{status:409});
    if(!reason)return NextResponse.json({error:'Add a short field-review note before saving the decision.'},{status:400});
    const updated=await updateComplaint(complaintId,{status:resolved?'VERIFIED_CLOSED':'REJECTED_FRAUDULENT_OR_INCOMPLETE',officialReviewOutcome:resolved?'resolved':'unresolved',officialReviewedAt:new Date().toISOString(),statusReason:reason});
    return NextResponse.json({complaint:updated});
  }catch{return NextResponse.json({error:'Could not save the official review.'},{status:500});}
}
