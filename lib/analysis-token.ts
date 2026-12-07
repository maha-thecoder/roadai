import {createHash,createHmac,randomBytes,timingSafeEqual} from 'node:crypto';
import type {Analysis} from '@/lib/types';

const TOKEN_TTL_MS=10*60*1000;
const runtime=globalThis as typeof globalThis & {__roadguardAnalysisSecret?:string};

function secret(){
  if(process.env.ANALYSIS_TOKEN_SECRET&&process.env.ANALYSIS_TOKEN_SECRET.length>=32)return process.env.ANALYSIS_TOKEN_SECRET;
  if(process.env.NODE_ENV==='production')throw new Error('ANALYSIS_TOKEN_SECRET must be set to at least 32 characters in production.');
  runtime.__roadguardAnalysisSecret??=randomBytes(32).toString('hex');
  return runtime.__roadguardAnalysisSecret;
}

function canonical(value:unknown):string{
  if(Array.isArray(value))return `[${value.map(canonical).join(',')}]`;
  if(value&&typeof value==='object')return `{${Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([key,item])=>`${JSON.stringify(key)}:${canonical(item)}`).join(',')}}`;
  return JSON.stringify(value);
}

function imageDigest(image:Buffer){return createHash('sha256').update(image).digest('hex');}
function analysisDigest(analysis:Analysis){return createHash('sha256').update(canonical(analysis)).digest('hex');}
function signature(payload:string){return createHmac('sha256',secret()).update(payload).digest();}

export function createAnalysisToken(image:Buffer,analysis:Analysis){
  const body=Buffer.from(JSON.stringify({image:imageDigest(image),analysis:analysisDigest(analysis),exp:Date.now()+TOKEN_TTL_MS})).toString('base64url');
  return `${body}.${signature(body).toString('base64url')}`;
}

export function verifyAnalysisToken(token:string,image:Buffer,analysis:Analysis){
  try{
    const [body,provided,...rest]=token.split('.');
    if(!body||!provided||rest.length)return false;
    const expected=signature(body),received=Buffer.from(provided,'base64url');
    if(received.length!==expected.length||!timingSafeEqual(received,expected))return false;
    const payload=JSON.parse(Buffer.from(body,'base64url').toString('utf8')) as {image?:string;analysis?:string;exp?:number};
    return Number.isSafeInteger(payload.exp)&&payload.exp!>Date.now()&&payload.exp!<=Date.now()+TOKEN_TTL_MS+60_000&&payload.image===imageDigest(image)&&payload.analysis===analysisDigest(analysis);
  }catch{return false;}
}

export function parseImageDataUrl(value:unknown):Buffer|null{
  if(typeof value!=='string'||value.length>11*1024*1024)return null;
  const match=/^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if(!match)return null;
  const image=Buffer.from(match[1],'base64');
  return image.length>0&&image.length<=8*1024*1024?image:null;
}
