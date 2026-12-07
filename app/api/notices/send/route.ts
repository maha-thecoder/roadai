import {NextResponse} from 'next/server';
import {hasOfficerSession} from '@/lib/auth';
import {sendNotice} from '@/lib/mailer';
import {getComplaints,updateComplaint} from '@/lib/store';

export const runtime='nodejs';
export const maxDuration=30;
export async function POST(request:Request){
  if(!hasOfficerSession(request))return NextResponse.json({error:'Official sign-in required.'},{status:401});
  try{
    const body=await request.json(),id=typeof body.complaintId==='string'?body.complaintId:'';
    if(!id)return NextResponse.json({error:'A report ID is required.'},{status:400});
    const complaint=(await getComplaints()).find(item=>item.id===id);
    if(!complaint)return NextResponse.json({error:'Report not found.'},{status:404});
    if(!complaint.warrantyActive||!complaint.tenderId)return NextResponse.json({error:'No active warranty match was confirmed for this report.'},{status:409});
    if(complaint.status!=='PENDING_REVIEW'||complaint.emailSentAt)return NextResponse.json({error:'This notice is not awaiting dispatch.'},{status:409});
    await updateComplaint(id,{status:'NOTICE_SENDING',statusReason:'An authorized officer approved the notice for email.'});
    try{
      const result=await sendNotice(`Road damage field review · ${complaint.id}`,complaint.noticeHtml);
      const sentAt=new Date().toISOString();
      const updated=await updateComplaint(id,{status:'NOTICE_SENT',emailSentAt:sentAt,statusReason:`Field-review notice emailed to the configured demo recipient at ${sentAt}.`});
      return NextResponse.json({sent:true,recipient:result.recipient,complaint:updated});
    }catch(error){
      await updateComplaint(id,{status:'PENDING_REVIEW',statusReason:'Email delivery failed. Correct SMTP configuration and retry.'});
      const message=error instanceof Error?error.message:'SMTP delivery failed.';
      return NextResponse.json({error:message},{status:502});
    }
  }catch{return NextResponse.json({error:'Could not send this notice.'},{status:500});}
}
