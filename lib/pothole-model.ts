import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import * as ort from 'onnxruntime-web';
import type {Analysis} from '@/lib/types';

const IMAGE_SIZE=640;
const CONFIDENCE_THRESHOLD=0.45;
const MODEL_ID='roadguard-pothole-yolo26n' as const;
const MODEL_REVISION='f45b4f7' as const;
const MODEL_SHA256='4b1a73a0ead1d08eb41bba6dd84d74e79dfd1bac2b41ba443b02c9e9f43588dd';
const MODEL_PATH=path.join(process.cwd(),'models','pothole-detector.onnx');
const WASM_DIR=path.join(process.cwd(),'node_modules','onnxruntime-web','dist');
const WASM_PATHS={
  mjs:path.join(WASM_DIR,'ort-wasm-simd-threaded.mjs'),
  wasm:path.join(WASM_DIR,'ort-wasm-simd-threaded.wasm'),
};

let sessionPromise:Promise<ort.InferenceSession>|undefined;

async function loadSession(){
  if(!sessionPromise){
    ort.env.wasm.numThreads=1;
    ort.env.logLevel='error';
    ort.env.wasm.wasmPaths=WASM_PATHS;
    sessionPromise=(async()=>{
      const model=await readFile(MODEL_PATH);
      const digest=createHash('sha256').update(model).digest('hex');
      if(digest!==MODEL_SHA256)throw new Error('Pothole model checksum mismatch.');
      const session=await ort.InferenceSession.create(new Uint8Array(model),{executionProviders:['wasm'],graphOptimizationLevel:'all'});
      const input=session.inputMetadata[0],output=session.outputMetadata[0];
      if(session.inputNames[0]!=='images'||!('shape' in input)||!('shape' in output)||input.shape.join(',')!=='1,3,640,640'||output.shape.join(',')!=='1,300,6'){
        await session.release();
        throw new Error('The configured pothole model has an unsupported input or output signature.');
      }
      return session;
    })();
  }
  return sessionPromise;
}

function reject(width:number,height:number,reason:string):Analysis{
  return {isRoadPothole:false,rejectionReason:reason,confidence:null,boundingBox:null,imageCoveragePercent:0,imageWidth:width,imageHeight:height,detections:[],modelId:MODEL_ID,modelRevision:MODEL_REVISION};
}

export async function analyzePotholeImage(input:Buffer):Promise<Analysis>{
  if(input.byteLength===0||input.byteLength>4*1024*1024)throw new Error('Photo must be under 4 MB.');
  const decoder=sharp(input,{limitInputPixels:20_000_000,failOn:'error'});
  const normalized=await decoder.rotate().toBuffer({resolveWithObject:true});
  const width=normalized.info.width,height=normalized.info.height;
  if(!width||!height||width<64||height<64)throw new Error('Photo is too small to analyze. Use an image at least 64 × 64 pixels.');
  if(width>10000||height>10000)throw new Error('Photo dimensions exceed the 10,000-pixel limit. Resize it before uploading.');
  const scale=Math.min(IMAGE_SIZE/width,IMAGE_SIZE/height);
  const resizedWidth=Math.max(1,Math.round(width*scale)),resizedHeight=Math.max(1,Math.round(height*scale));
  const padLeft=Math.floor((IMAGE_SIZE-resizedWidth)/2),padTop=Math.floor((IMAGE_SIZE-resizedHeight)/2);
  const {data,info}=await sharp(normalized.data).resize(IMAGE_SIZE,IMAGE_SIZE,{fit:'contain',position:'centre',background:{r:114,g:114,b:114}}).removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true});
  if(info.channels!==3||data.length!==IMAGE_SIZE*IMAGE_SIZE*3)throw new Error('Could not prepare this photo for pothole detection.');
  const pixels=IMAGE_SIZE*IMAGE_SIZE,tensorData=new Float32Array(3*pixels);
  for(let i=0;i<pixels;i++){
    tensorData[i]=data[i*3]/255;
    tensorData[pixels+i]=data[i*3+1]/255;
    tensorData[pixels*2+i]=data[i*3+2]/255;
  }
  const session=await loadSession();
  const outputs=await session.run({images:new ort.Tensor('float32',tensorData,[1,3,IMAGE_SIZE,IMAGE_SIZE])});
  const output=outputs[session.outputNames[0]];
  if(!(output.data instanceof Float32Array)||output.dims.join(',')!=='1,300,6')throw new Error('Pothole model returned an unexpected result.');
  const detections:Array<{confidence:number;boundingBox:[number,number,number,number];imageCoveragePercent:number}>=[];
  for(let i=0;i<300;i++){
    const offset=i*6,x1=output.data[offset],y1=output.data[offset+1],x2=output.data[offset+2],y2=output.data[offset+3],confidence=output.data[offset+4],classId=output.data[offset+5];
    if(classId!==0||!Number.isFinite(confidence)||confidence<CONFIDENCE_THRESHOLD)continue;
    const left=Math.max(0,Math.min(width,(x1-padLeft)/scale)),top=Math.max(0,Math.min(height,(y1-padTop)/scale));
    const right=Math.max(0,Math.min(width,(x2-padLeft)/scale)),bottom=Math.max(0,Math.min(height,(y2-padTop)/scale));
    if(right<=left||bottom<=top)continue;
    const imageCoveragePercent=((right-left)*(bottom-top))/(width*height)*100;
    detections.push({confidence,boundingBox:[top/height*1000,left/width*1000,bottom/height*1000,right/width*1000],imageCoveragePercent});
  }
  detections.sort((a,b)=>b.confidence-a.confidence);
  const selected=detections.slice(0,25),best=selected[0];
  if(!best)return reject(width,height,`No pothole candidate met the ${(CONFIDENCE_THRESHOLD*100).toFixed(0)}% confidence threshold.`);
  return {isRoadPothole:true,rejectionReason:null,confidence:best.confidence,boundingBox:best.boundingBox,imageCoveragePercent:best.imageCoveragePercent,imageWidth:width,imageHeight:height,detections:selected,modelId:MODEL_ID,modelRevision:MODEL_REVISION};
}

export const potholeModelInfo={id:MODEL_ID,revision:MODEL_REVISION,confidenceThreshold:CONFIDENCE_THRESHOLD};
