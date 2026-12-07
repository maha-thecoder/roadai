'use client';

type PuterClient={ai:{chat:{(prompt:string,options?:Record<string,unknown>):Promise<any>;(prompt:string,media:File|string,testMode?:boolean,options?:Record<string,unknown>):Promise<any>}}};
declare global { interface Window { puter?:PuterClient } }

async function getPuter():Promise<PuterClient>{
  for(let attempt=0;attempt<100;attempt++){
    if(window.puter)return window.puter;
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  throw new Error('Puter.js did not load. Check your internet connection and reload the page.');
}

export async function puterChat(prompt:string,media?:File|string):Promise<string>{
  const puter=await getPuter();
  const response=media
    ? await puter.ai.chat(prompt,media,false,{model:'gpt-5.4-nano',temperature:0.2,normalize:true})
    : await puter.ai.chat(prompt,{model:'gpt-5.4-nano',temperature:0.2,normalize:true});
  const content=response?.message?.content??response?.text??response?.message;
  const text=typeof content==='string'?content:Array.isArray(content)?content.map((part:any)=>part.text||'').join('\n'):'';
  if(!text.trim())throw new Error('Puter returned an empty answer. Please try again.');
  return text.trim();
}

export function parsePuterJson<T>(text:string):T{
  const cleaned=text.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');
  const start=cleaned.indexOf('{'),end=cleaned.lastIndexOf('}');
  if(start<0||end<start)throw new Error('Puter did not return valid JSON. Please try again.');
  return JSON.parse(cleaned.slice(start,end+1)) as T;
}

export async function makeComparisonImage(beforeDataUrl:string,after:File):Promise<File>{
  const beforeBlob=await fetch(beforeDataUrl).then(response=>response.blob());
  const [beforeBitmap,afterBitmap]=await Promise.all([createImageBitmap(beforeBlob),createImageBitmap(after)]);
  const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=680;
  const context=canvas.getContext('2d');if(!context)throw new Error('Could not prepare the comparison image.');
  context.fillStyle='#fff';context.fillRect(0,0,canvas.width,canvas.height);
  context.fillStyle='#111827';context.font='bold 28px sans-serif';context.fillText('BEFORE · ORIGINAL REPORT',32,42);context.fillText('AFTER · REPAIR PHOTO',632,42);
  const draw=(bitmap:ImageBitmap,x:number)=>{const maxW=536,maxH=590,scale=Math.min(maxW/bitmap.width,maxH/bitmap.height);const w=bitmap.width*scale,h=bitmap.height*scale;context.drawImage(bitmap,x+(maxW-w)/2,64+(maxH-h)/2,w,h);};
  draw(beforeBitmap,32);draw(afterBitmap,632);beforeBitmap.close();afterBitmap.close();
  const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/jpeg',0.88));
  if(!blob)throw new Error('Could not prepare the comparison image.');
  return new File([blob],'before-after-road-repair.jpg',{type:'image/jpeg'});
}
