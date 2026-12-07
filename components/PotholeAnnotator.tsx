'use client';
import {useEffect,useRef} from 'react';
import type {Analysis} from '@/lib/types';

export default function PotholeAnnotator({src,analysis}:{src:string;analysis:Analysis|null}){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current;if(!src||!canvas)return;
    let disposed=false;
    const image=new Image();
    image.onload=()=>{
      if(disposed)return;
      const ctx=canvas.getContext('2d');if(!ctx)return;
      const scale=Math.min(920/image.width,560/image.height,1);
      canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
      ctx.drawImage(image,0,0,canvas.width,canvas.height);
      for(const detection of analysis?.detections||[]){
        const [top,left,bottom,right]=detection.boundingBox;
        const x=left/1000*canvas.width,y=top/1000*canvas.height,w=(right-left)/1000*canvas.width,h=(bottom-top)/1000*canvas.height;
        ctx.strokeStyle='#7be0bd';ctx.lineWidth=Math.max(2,canvas.width/300);ctx.strokeRect(x,y,w,h);
        const label=`POTHOLE ${(detection.confidence*100).toFixed(0)}%`;
        ctx.font='bold 13px Arial';const labelWidth=ctx.measureText(label).width+12,labelY=Math.max(0,y-24);
        ctx.fillStyle='#06251b';ctx.fillRect(x,labelY,labelWidth,22);ctx.fillStyle='#9af0d2';ctx.fillText(label,x+6,labelY+15);
      }
    };
    image.onerror=()=>{if(!disposed)ref.current?.getContext('2d')?.clearRect(0,0,canvas.width,canvas.height);};
    image.src=src;
    return()=>{disposed=true;image.onload=null;image.onerror=null;};
  },[src,analysis]);
  return <canvas ref={ref} className="max-h-[540px] max-w-full rounded-xl object-contain" aria-label="Uploaded photo with model-detected pothole boxes"/>;
}
