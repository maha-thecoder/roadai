import {createHmac,createHash,timingSafeEqual} from 'node:crypto';

export const OFFICER_COOKIE='roadguard_officer_session';
const SESSION_TTL=12*60*60*1000;
type Session={role:'official';username:string;exp:number};

function secret(){
  const value=process.env.ANALYSIS_TOKEN_SECRET||'';
  if(value.length<32)throw new Error('ANALYSIS_TOKEN_SECRET must contain at least 32 characters.');
  return value;
}
function sign(value:string){return createHmac('sha256',secret()).update(`roadguard-officer-v1:${value}`).digest('base64url');}
function equal(a:string,b:string){return timingSafeEqual(createHash('sha256').update(a).digest(),createHash('sha256').update(b).digest());}

export function checkOfficerCredentials(username:string,password:string){
  const configuredUser=process.env.OFFICER_USERNAME||'',configuredPassword=process.env.OFFICER_PASSWORD||'';
  if(!configuredUser||!configuredPassword||configuredPassword.length<12||secret().length<32)return false;
  return equal(username,configuredUser)&&equal(password,configuredPassword);
}
export function createOfficerSession(username:string){
  const payload=Buffer.from(JSON.stringify({role:'official',username,exp:Date.now()+SESSION_TTL} satisfies Session)).toString('base64url');
  return {token:`${payload}.${sign(payload)}`,maxAge:SESSION_TTL/1000};
}
export function hasOfficerSession(request:Request){
  try{
    const cookies=request.headers.get('cookie')||'';
    const token=cookies.split(';').map(item=>item.trim()).find(item=>item.startsWith(`${OFFICER_COOKIE}=`))?.slice(OFFICER_COOKIE.length+1)||'';
    const [payload,signature,...extra]=token.split('.');
    if(!payload||!signature||extra.length||!equal(signature,sign(payload)))return false;
    const session=JSON.parse(Buffer.from(payload,'base64url').toString('utf8')) as Session;
    return session.role==='official'&&typeof session.username==='string'&&Number.isSafeInteger(session.exp)&&session.exp>Date.now();
  }catch{return false;}
}
