import {createHash} from 'node:crypto';

export async function uploadRoadPhoto(bytes:Buffer,reportId:string,kind:'before'|'after'){
  const cloud=process.env.CLOUDINARY_CLOUD_NAME,key=process.env.CLOUDINARY_API_KEY,secret=process.env.CLOUDINARY_API_SECRET;
  if(!cloud||!key||!secret)throw new Error('Cloudinary is not configured. Add the cloud name, API key, and API secret in Vercel.');
  const publicId=`roadguard/${reportId}/${kind}`,timestamp=Math.floor(Date.now()/1000),toSign=`public_id=${publicId}&timestamp=${timestamp}${secret}`;
  const signature=createHash('sha1').update(toSign).digest('hex');
  const form=new FormData();
  form.append('file',new Blob([new Uint8Array(bytes)],{type:'image/jpeg'}),`${kind}.jpg`);
  form.append('public_id',publicId);form.append('timestamp',String(timestamp));form.append('api_key',key);form.append('signature',signature);
  const response=await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud)}/image/upload`,{method:'POST',body:form,signal:AbortSignal.timeout(25000)});
  const result=await response.json().catch(()=>null);
  if(!response.ok||typeof result?.secure_url!=='string'){
    const message=typeof result?.error?.message==='string'?result.error.message:'Cloudinary upload failed.';
    throw new Error(message.slice(0,240));
  }
  return {url:result.secure_url as string,publicId:result.public_id as string};
}
