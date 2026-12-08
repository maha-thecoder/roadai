import {NextResponse} from 'next/server';
import {createOfficerSession,OFFICER_COOKIE} from '@/lib/auth';

export const runtime='nodejs';
export async function POST(request:Request){
  try{
    const origin=request.headers.get('origin');
    if(origin&&new URL(origin).host!==new URL(request.url).host)return NextResponse.json({error:'Invalid sign-in origin.'},{status:403});
    const body=await request.json(),idToken=typeof body.idToken==='string'?body.idToken:'';
    if(!idToken||idToken.length>10000)return NextResponse.json({error:'A Firebase sign-in token is required.'},{status:400});
    const session=await createOfficerSession(idToken),response=NextResponse.json({ok:true,email:session.email});
    response.cookies.set(OFFICER_COOKIE,session.token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:session.maxAge});
    return response;
  }catch(error){
    const message=error instanceof Error?error.message:'Sign-in is unavailable.';
    const expected=/not listed in OFFICER_EMAILS|verify this email|no email address|sign in again/i.test(message);
    return NextResponse.json({error:expected?message:'Sign-in is unavailable. Check Firebase server configuration.'},{status:expected?403:503});
  }
}
