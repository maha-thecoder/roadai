import {NextResponse} from 'next/server';
import {checkOfficerCredentials,createOfficerSession,OFFICER_COOKIE} from '@/lib/auth';

export const runtime='nodejs';
export async function POST(request:Request){
  try{
    const body=await request.json();
    const username=typeof body.username==='string'?body.username.slice(0,120):'',password=typeof body.password==='string'?body.password.slice(0,256):'';
    if(!checkOfficerCredentials(username,password))return NextResponse.json({error:'Sign-in failed. Check your official credentials and server configuration.'},{status:401});
    const session=createOfficerSession(username),response=NextResponse.json({ok:true});
    response.cookies.set(OFFICER_COOKIE,session.token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:session.maxAge});
    return response;
  }catch(error){
    const message=error instanceof Error?error.message:'Sign-in is unavailable.';
    return NextResponse.json({error:message.includes('ANALYSIS_TOKEN_SECRET')?message:'Sign-in is unavailable. Check the server credentials.'},{status:503});
  }
}
