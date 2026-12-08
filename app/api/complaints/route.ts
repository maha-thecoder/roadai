import {NextResponse} from 'next/server';
import {getComplaints,getRoads} from '@/lib/store';

export const runtime='nodejs';
export async function GET(){
  const [complaints,roads]=await Promise.all([getComplaints(),getRoads()]);
  const publicReports=complaints.map(complaint=>({
    id:complaint.id,createdAt:complaint.createdAt,lat:Math.round(complaint.lat*1000)/1000,lng:Math.round(complaint.lng*1000)/1000,
    roadName:complaint.roadName,status:complaint.status==='VERIFIED_CLOSED'?'SOLVED':'UNRESOLVED',photoUrl:complaint.photoUrl,
    ...(complaint.status==='VERIFIED_CLOSED'&&complaint.afterPhotoUrl?{afterPhotoUrl:complaint.afterPhotoUrl,resolvedAt:complaint.officialReviewedAt}:{}),
  }));
  const open=publicReports.filter(item=>item.status==='UNRESOLVED'),solved=publicReports.filter(item=>item.status==='SOLVED');
  return NextResponse.json({complaints:publicReports,roads,summary:{total:publicReports.length,open:open.length,verified:solved.length}},{headers:{'Cache-Control':'no-store'}});
}
