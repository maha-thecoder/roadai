import {NextResponse} from 'next/server';
import {hasOfficerSession} from '@/lib/auth';
import {sendNotice} from '@/lib/mailer';
import {claimNoticeSend,getComplaints,updateComplaint} from '@/lib/store';

export const runtime='nodejs';
export const maxDuration=30;
export async function POST(request:Request){
  try{
    const origin=request.headers.get('origin');
    if(origin&&new URL(origin).host!==new URL(request.url).host)return NextResponse.json({error:'Invalid request origin.'},{status:403});
    const body=await request.json(),id=typeof body.complaintId==='string'?body.complaintId:'',token=typeof body.noticeToken==='string'?body.noticeToken:'';
    if(!id)return NextResponse.json({error:'A report ID is required.'},{status:400});
    let complaint;
    if(token){
      const claimed=await claimNoticeSend(id,token);
      if(!claimed.ok)return NextResponse.json({error:claimed.error},{status:claimed.status});
      complaint=claimed.complaint;
    }else{
      if(!await hasOfficerSession(request))return NextResponse.json({error:'Official sign-in or a valid report email confirmation is required.'},{status:401});
      complaint=(await getComplaints()).find(item=>item.id===id);
      if(!complaint)return NextResponse.json({error:'Report not found.'},{status:404});
      if(!complaint.warrantyActive||!complaint.tenderId)return NextResponse.json({error:'No active warranty match was confirmed for this report.'},{status:409});
      if(complaint.status!=='PENDING_REVIEW'||complaint.emailSentAt)return NextResponse.json({error:'This notice is not awaiting dispatch.'},{status:409});
      await updateComplaint(id,{status:'NOTICE_SENDING',statusReason:'An authorized officer approved the notice for email.'});
    }
    try{
      const result=await sendNotice(`Road damage field review · ${complaint.id}`,complaint.noticeHtml);
      const sentAt=new Date().toISOString();
      const updated=await updateComplaint(id,{status:'NOTICE_SENT',emailSentAt:sentAt,noticeSendTokenHash:null,noticeSendExpiresAt:null,statusReason:`Field-review notice emailed to the configured demo recipient at ${sentAt}.`});
      return NextResponse.json({sent:true,recipient:result.recipient,complaint:{id:updated?.id,status:updated?.status,emailSentAt:updated?.emailSentAt}});
    }catch(error){
      await updateComplaint(id,{status:'PENDING_REVIEW',statusReason:'Email delivery failed. Correct SMTP configuration and retry.'});
      const message=error instanceof Error?error.message:'SMTP delivery failed.';
      return NextResponse.json({error:message},{status:502});
    }
  }catch(error){console.error('[api/notices/send] Failed:',error);return NextResponse.json({error:'Could not send this notice.'},{status:500});}
}
