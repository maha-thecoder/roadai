import fs from 'node:fs/promises';
import {FileBlob,PresentationFile} from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';

const input='roadguard_pptx/RoadGuard-AI-PromptWars-Updated.pptx';
const draft='.pptx_build/RoadGuard-AI-PromptWars-ShortSlides-Draft.pptx';
const p=await PresentationFile.importPptx(await FileBlob.load(input));
const C={blue:'#0879C9',blue2:'#1194E8',pink:'#F06C9B',gold:'#FFD03F',white:'#FFFFFF',muted:'#CFD7E2',panel:'#202126',panel2:'#262A33',stroke:'#4C5564',green:'#55D6B0'};
function shape(slide,name,x,y,w,h,fill,stroke,r=12){return slide.shapes.add({name,geometry:'roundRect',position:{left:x,top:y,width:w,height:h},fill,line:{style:'solid',fill:stroke,width:2},borderRadius:r});}
function text(slide,name,copy,x,y,w,h,size,color,bold=false,align='left'){
  const o=slide.shapes.add({name,geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:{style:'solid',fill:'none',width:0}});
  o.text=copy;o.text.style={fontSize:`${size}pt`,typeface:'Arial',color,bold,alignment:align};o.text.insets={left:2,right:2,top:1,bottom:1};return o;
}

// Slide 4: replace the detailed table and supporting notes with two quick-scan cards.
const s4=p.slides.getItem(3);
for(const id of ['tb/etsvmp0j','sh/kbm987y5','sh/i94r6xgz','sh/jadsz2xk','sh/w72947yt'])p.delete({id});
shape(s4,'demo-ready-card',72,168,548,376,'#1B2730',C.green,16);
shape(s4,'pilot-needs-card',660,168,548,376,'#29242A',C.pink,16);
text(s4,'demo-ready-heading','DEMO READY',104,194,484,34,20,C.green,true);
text(s4,'pilot-needs-heading','PILOT NEEDS',692,194,484,34,20,C.pink,true);
const ready=['Next.js App','GPS: Photo / Pin / Browser','AI Detection','Warranty Match'];
const needs=['Verified Registry','Officer Login','Field Verification','1 Ward Pilot'];
ready.forEach((label,i)=>{
  const y=246+i*65;shape(s4,`demo-ready-item-${i}`,100,y,490,48,C.panel,C.stroke,9);
  text(s4,`demo-ready-item-copy-${i}`,label,118,y+7,454,34,16,C.white,i===0);
});
needs.forEach((label,i)=>{
  const y=246+i*65;shape(s4,`pilot-needs-item-${i}`,688,y,490,48,C.panel,C.stroke,9);
  text(s4,`pilot-needs-item-copy-${i}`,label,706,y+7,454,34,16,C.white,i===0);
});
text(s4,'synthetic-data-truth','Synthetic Data Used. No Fake Claims.',72,578,1136,36,18,C.gold,true,'center');

// Slide 5: preserve the cards and outcomes table; identify all percentages as pilot goals.
const s5=p.slides.getItem(4);
text(s5,'impact-pilot-goals','Pilot goals to validate: 50% faster triage  •  90% duplicate detection  •  100% repair tracking',58,108,1164,22,12,C.gold,true);
p.resolve('sh/w32dkbuh').position={left:58,top:134,width:1164,height:20};
p.resolve('sh/w32dkbuh').text.style={fontSize:'11pt',typeface:'Arial',color:C.muted,bold:false};

const pptx=await PresentationFile.exportPptx(p);await pptx.save(draft);
for(const i of [3,4]){
  const png=await p.export({slide:p.slides.getItem(i),format:'png',scale:1});
  await fs.writeFile(`.pptx_build/short-${i+1}.png`,new Uint8Array(await png.arrayBuffer()));
}
const inspected=await p.inspect({select:'$.slides[3,4]',include:['id','index','title','elements.id','elements.kind','elements.name','elements.text','elements.position']});
await fs.writeFile('.pptx_build/short-slides-inspect.json',JSON.stringify(inspected.records,null,2));
console.log(JSON.stringify({draft,slideCount:p.slides.items.length}));
