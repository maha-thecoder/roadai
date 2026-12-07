import {NextResponse} from 'next/server';
import {getComplaints,getRoads} from '@/lib/store';
import {hasOfficerSession} from '@/lib/auth';

export async function GET(request:Request){
  if(!hasOfficerSession(request))return NextResponse.json({error:'Official sign-in required.'},{status:401});
  const [complaints,roads]=await Promise.all([getComplaints(),getRoads()]);
  const groups=new Map<string,{contractor:string;totalFailures:number;totalDamagedAreaSqM:number;activeSLABreaches:number}>();
  for(const complaint of complaints){
    if(!complaint.contractor)continue;
    const group=groups.get(complaint.contractor)||{contractor:complaint.contractor,totalFailures:0,totalDamagedAreaSqM:0,activeSLABreaches:0};
    group.totalFailures++;
    group.totalDamagedAreaSqM+=complaint.estAreaSqM??0;
    if(complaint.status==='NOTICE_SENT'&&Date.now()-new Date(complaint.createdAt).getTime()>7*86400000)group.activeSLABreaches++;
    groups.set(complaint.contractor,group);
  }
  const contractors=[...groups.values()].sort((a,b)=>b.totalFailures-a.totalFailures);
  const open=complaints.filter(item=>item.status!=='VERIFIED_CLOSED');
  return NextResponse.json({complaints,roads,summary:{total:complaints.length,open:open.length,underWarranty:open.filter(c=>c.tenderId&&roads.some(r=>r.tenderId===c.tenderId&&new Date(r.warrantyExpiryDate)>=new Date())).length,verified:complaints.filter(c=>c.status==='VERIFIED_CLOSED').length,duplicates:complaints.filter(c=>c.duplicateOf).length},contractors},{headers:{'Cache-Control':'no-store'}});
}
