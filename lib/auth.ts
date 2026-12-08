import {firebaseAuth} from '@/lib/firebase-admin';

export const OFFICER_COOKIE='roadguard_firebase_session';
export const SESSION_TTL_MS=5*24*60*60*1000;
const SESSION_TTL=SESSION_TTL_MS;
function allowedOfficer(email:string){return new Set((process.env.OFFICER_EMAILS||'').split(',').map(value=>value.trim().toLowerCase()).filter(Boolean)).has(email.toLowerCase());}
function cookieFrom(request:Request){return (request.headers.get('cookie')||'').split(';').map(item=>item.trim()).find(item=>item.startsWith(`${OFFICER_COOKIE}=`))?.slice(OFFICER_COOKIE.length+1)||'';}

export async function createOfficerSession(idToken:string){
  const auth=firebaseAuth(),decoded=await auth.verifyIdToken(idToken,true);
  const email=decoded.email||'';
  if(!email)throw new Error('This Firebase account has no email address. Sign in with an email account.');
  if(!decoded.email_verified)throw new Error('Verify this email address in Firebase before official sign-in.');
  if(!allowedOfficer(email))throw new Error('This email is not listed in OFFICER_EMAILS. Add it to the officer allowlist, then restart the app.');
  if(Date.now()/1000-(decoded.auth_time||0)>5*60)throw new Error('Please sign in again before opening the staff workspace.');
  return {token:await auth.createSessionCookie(idToken,{expiresIn:SESSION_TTL}),maxAge:SESSION_TTL/1000,email};
}

export async function officerSession(request:Request){
  try{
    const token=cookieFrom(request);if(!token)return null;
    const decoded=await firebaseAuth().verifySessionCookie(token,true),email=decoded.email||'';
    if(!email||!decoded.email_verified||!allowedOfficer(email))return null;
    return {uid:decoded.uid,email};
  }catch{return null;}
}

export async function hasOfficerSession(request:Request){return !!(await officerSession(request));}
