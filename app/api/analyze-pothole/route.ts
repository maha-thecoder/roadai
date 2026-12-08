import {NextResponse} from 'next/server';
import {analyzePotholeImage} from '@/lib/pothole-model';
import {createAnalysisToken} from '@/lib/analysis-token';

export const runtime='nodejs';
export const maxDuration=30;
const MAX_IMAGE_BYTES=4*1024*1024;

function matchesImageType(bytes:Buffer,type:string){
  if(type==='image/jpeg')return bytes.length>3&&bytes[0]===0xff&&bytes[1]===0xd8&&bytes[bytes.length-2]===0xff&&bytes[bytes.length-1]===0xd9;
  if(type==='image/png')return bytes.length>8&&bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if(type==='image/webp')return bytes.length>12&&bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP';
  return false;
}

export async function POST(request:Request){
  const contentLength=Number(request.headers.get('content-length')||0);
    if(contentLength>MAX_IMAGE_BYTES+128*1024)return NextResponse.json({error:'Photo must be under 4 MB for reliable upload.'},{status:413});
  try{
    const form=await request.formData(),image=form.get('image');
    if(!(image instanceof File))return NextResponse.json({error:'Choose a JPEG, PNG, or WebP road photo.'},{status:400});
    if(image.size===0||image.size>MAX_IMAGE_BYTES)return NextResponse.json({error:'Photo must be under 4 MB for reliable upload.'},{status:413});
    const bytes=Buffer.from(await image.arrayBuffer());
    if(!matchesImageType(bytes,image.type))return NextResponse.json({error:'The uploaded file is not a valid JPEG, PNG, or WebP image.'},{status:415});
    const analysis=await analyzePotholeImage(bytes);
    const token=createAnalysisToken(bytes,analysis);
    return NextResponse.json({analysis,analysisToken:token},{headers:{'Cache-Control':'no-store'}});
  }catch(error){
    const message=error instanceof Error?error.message:'Could not analyze this image.';
    if(/checksum mismatch|unsupported input or output signature/i.test(message)){
      console.error('Pothole detector configuration error:',message);
      return NextResponse.json({error:'The pothole detector is not available. Contact the project administrator.'},{status:503});
    }
    if(/ANALYSIS_TOKEN_SECRET/i.test(message)){
      console.error('Pothole analysis token configuration error:',message);
      return NextResponse.json({error:'Image analysis is not configured on the server. Set ANALYSIS_TOKEN_SECRET to a random value of at least 32 characters in Vercel, then redeploy.'},{status:503});
    }
    if(/unsupported image format|corrupt|pixel limit|input image exceeds/i.test(message.toLowerCase()))return NextResponse.json({error:'This photo cannot be decoded. Try a JPEG, PNG, or WebP image.'},{status:415});
    if(/at least 64|could not prepare this photo|under 4 mb/i.test(message.toLowerCase()))return NextResponse.json({error:message},{status:422});
    console.error('Pothole image analysis failed:',error);
    return NextResponse.json({error:'Pothole analysis failed. Please retry with a clear road photo.'},{status:503});
  }
}
