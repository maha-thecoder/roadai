import {NextResponse} from 'next/server';
import {hasOfficerSession} from '@/lib/auth';
import {getComplaints,getRoads} from '@/lib/store';

export const runtime='nodejs';
export async function GET(request:Request){
  if(!await hasOfficerSession(request))return NextResponse.json({error:'Official sign-in required.'},{status:401});
  const [complaints,roads]=await Promise.all([getComplaints(),getRoads()]);
  return NextResponse.json({complaints,roads},{headers:{'Cache-Control':'no-store'}});
}
