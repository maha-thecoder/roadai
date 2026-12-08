import {NextResponse} from 'next/server';
import sharp from 'sharp';
import {hasOfficerSession} from '@/lib/auth';
import {getComplaints} from '@/lib/store';

export const runtime='nodejs';
export const maxDuration=20;
export async function GET(request:Request){
  if(!await hasOfficerSession(request))return NextResponse.json({error:'Official sign-in required.'},{status:401});
  try{
    const id=new URL(request.url).searchParams.get('complaintId')||'';
    if(!id)return NextResponse.json({error:'A report ID is required.'},{status:400});
    const complaint=(await getComplaints()).find(item=>item.id===id);
    if(!complaint?.photoUrl)return NextResponse.json({error:'Original report photo not found.'},{status:404});
    const url=new URL(complaint.photoUrl);
    if(url.protocol!=='https:'||!url.hostname.endsWith('.res.cloudinary.com'))return NextResponse.json({error:'The stored image location is invalid.'},{status:422});
    const response=await fetch(url,{signal:AbortSignal.timeout(10000)});
    if(!response.ok)return NextResponse.json({error:'Could not load the original report photo.'},{status:502});
    const raw=Buffer.from(await response.arrayBuffer());
    if(raw.byteLength>4*1024*1024)return NextResponse.json({error:'Original photo is too large to compare.'},{status:413});
    const image=await sharp(raw).resize({width:1280,height:1280,fit:'inside',withoutEnlargement:true}).jpeg({quality:78}).toBuffer();
    return NextResponse.json({beforeDataUrl:`data:image/jpeg;base64,${image.toString('base64')}`},{headers:{'Cache-Control':'private, no-store'}});
  }catch{return NextResponse.json({error:'Could not load the original report photo.'},{status:500});}
}
