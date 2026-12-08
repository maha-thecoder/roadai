import {NextResponse} from 'next/server';
import {OFFICER_COOKIE} from '@/lib/auth';
export const runtime='nodejs';
export async function POST(){
  const response=NextResponse.json({ok:true});
  response.cookies.set(OFFICER_COOKIE,'',{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:0});
  return response;
}
