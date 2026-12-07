import fs from 'node:fs/promises';
import path from 'node:path';
import {FileBlob,PresentationFile} from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';

const root=process.cwd();
const input=path.join(root,'roadguard_pptx','RoadGuard-AI-PromptWars-Complete.pptx');
const draft=path.join(root,'.pptx_build','roadguard-final-draft.pptx');
const output=path.join(root,'roadguard_pptx','RoadGuard-AI-PromptWars-Final.pptx');
const p=await PresentationFile.importPptx(await FileBlob.load(input));
const C={blue:'#0879C9',blue2:'#1194E8',pink:'#F06C9B',gold:'#FFD03F',white:'#FFFFFF',muted:'#CFD7E2',panel:'#202126',stroke:'#40434D',green:'#55D6B0',purple:'#8F69E8'};
function shape(slide,name,x,y,w,h,fill=C.panel,stroke=C.stroke,r=12){return slide.shapes.add({name,geometry:'roundRect',position:{left:x,top:y,width:w,height:h},fill,line:{style:'solid',fill:stroke,width:1},borderRadius:r});}
function txt(slide,name,copy,x,y,w,h,size=11,color=C.white,bold=false,align='left',font='Arial'){const o=slide.shapes.add({name,geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:{style:'solid',fill:'none',width:0}});o.text=copy;o.text.style={fontSize:`${size}pt`,typeface:font,color,bold,alignment:align};o.text.insets={left:2,right:2,top:1,bottom:1};return o;}
function clearBody(slideRecord,{removeArchitecture=false}={}){for(const e of slideRecord.elements){if(e.kind==='image'){if(removeArchitecture&&e.position?.left>0&&e.position?.top>100)p.resolve(e.id).delete();continue;}if(e.kind==='shape'&&/^Rectangle /.test(e.name||''))continue;if(e.kind==='textbox'&&['Title 1','Slide Number Placeholder 5','Footer Placeholder 6'].includes(e.name))continue;p.delete({id:e.id});}}

// Replace the former overview and evaluator band with a direct problem-to-solution comparison.
const content=await p.inspect({select:'$.slides[1,2]',include:['index','elements.id','elements.kind','elements.name','elements.text','elements.alt']});
clearBody(content.records[0]);
{
const s=p.slides.getItem(1);
txt(s,'problem-solution-intro','RoadGuard targets four gaps between spotting road damage and confirming a repair.',56,116,1168,30,14,C.muted,false);
txt(s,'problem-column-heading','PROBLEM FOUND',58,158,540,22,11,C.pink,true);
txt(s,'solution-column-heading','SOLUTION PROVIDED',660,158,562,22,11,C.green,true);
const rows=[
['Reports arrive without dependable location or context.','Capture EXIF GPS, fall back to browser location or a map pin, and attach an optional Telugu or English voice note.'],
['Photo-only reports are difficult to size and prioritize consistently.','Validate the image as a road pothole, mark its bounding box and estimate dimensions from visible scale anchors.'],
['Road ownership, active warranty and nearby duplicate reports are hard to check together.','Match a location to the DLP road registry, calculate nearest-segment distance and check for reports within 150 m.'],
['A notice does not prove that the repair happened.','Apply weather-aware priority, route to a demo DLP notice or municipal work order, then compare before and after evidence.'],
];
rows.forEach((r,i)=>{const y=192+i*102;shape(s,`problem-row-${i}`,54,y,548,84,'#202126',C.pink,10);txt(s,`problem-${i}`,r[0],70,y+13,516,58,11.5,C.white,false);shape(s,`solution-row-${i}`,654,y,572,84,'#202126',C.green,10);txt(s,`solution-${i}`,r[1],670,y+11,540,62,11,C.white,false);s.shapes.add({name:`problem-solution-arrow-${i}`,geometry:'rightArrow',position:{left:610,top:y+31,width:34,height:20},fill:C.gold,line:{style:'solid',fill:C.gold,width:0}});});
txt(s,'solution-disclosure','The seeded Nellore road registry is synthetic. Photo dimensions are scale-anchored estimates and need field confirmation.',64,610,1152,25,10,C.muted,false,'center');
s.speakerNotes.text='Problem-to-solution summary based on the supplied RoadGuard AI brief. The existing demonstration uses synthetic road and complaint data. Size estimates support triage and do not replace field measurement.';
}

// Replace the standalone architecture slide with a 60/40 diagram and technology stack layout.
clearBody(content.records[1],{removeArchitecture:true});
// The imported source image has a stable ID in this deck; delete from the live image facade as well.
p.resolve('im/3q5onqdc').delete();
{
const s=p.slides.getItem(2),title=p.resolve('sh/n6ls3alk');
title.text='TECHNICAL APPROACH';title.position={left:160,top:37,width:960,height:66};title.text.style={fontSize:'36pt',typeface:'Times New Roman',color:'#FFFFFF',bold:true,alignment:'center'};
shape(s,'architecture-frame',34,128,728,516,'#FFFFFF','#FFFFFF',10);
const architecture=await fs.readFile('C:/Users/suraj/Downloads/roadguard_architecture.png');
s.images.add({blob:new Uint8Array(architecture),contentType:'image/png',alt:'User supplied RoadGuard AI system architecture, showing citizen input, web application, API routes, three-agent pipeline, JSON storage and output paths',fit:'contain',crop:{left:0,top:0.095,right:0.22,bottom:0.045},geometry:'roundRect',borderRadius:8,position:{left:42,top:136,width:712,height:500}});
shape(s,'technology-stack-panel',780,128,466,516,'#1B2029',C.blue2,12);
txt(s,'technology-stack-heading','TECH STACK USED',802,145,420,24,13,C.blue2,true);
const stacks=[
['Web application','Next.js App Router, React, TypeScript and Tailwind CSS. Leaflet displays the Nellore map.'],
['Image and voice','Gemini multimodal vision for pothole analysis; Exifr reads photo GPS; browser SpeechRecognition captures voice notes.'],
['Location and roads','OpenStreetMap Nominatim reverse geocoding. Haversine distance matches reports to road segments and nearby duplicates.'],
['Weather and priority','Open-Meteo hourly precipitation probability feeds an explainable urgency score.'],
['API and storage','Next.js route handlers persist synthetic road and complaint records in local JSON with atomic writes.'],
['Notices and audit','Nodemailer sends only to the configured demo inbox, or saves an outbox preview. Gemini compares before and after repair images.'],
];
stacks.forEach((item,i)=>{const y=181+i*73;txt(s,`stack-title-${i}`,item[0],802,y,420,18,10.5,[C.pink,C.gold,C.blue2,C.green,C.purple,C.pink][i],true);txt(s,`stack-copy-${i}`,item[1],802,y+20,420,47,9.5,C.white,false);});
txt(s,'stack-disclosure','Demo registry is synthetic. External APIs and Gemini credentials are required for live integrations.',802,620,420,18,8.5,C.muted,false);
// Mask imported-image overflow beyond the new 60/40 content frame.
for(const [name,x,y,w,h] of [['architecture-top-mask',78,104,1124,24],['architecture-bottom-mask',78,644,1124,24],['architecture-gutter-mask',762,128,18,516]])s.shapes.add({name,geometry:'rect',position:{left:x,top:y,width:w,height:h},fill:'#1A1A1A',line:{style:'solid',fill:'none',width:0}});
s.speakerNotes.text='The supplied architecture image occupies the main technical exhibit area, with technologies used listed at right. The app uses Next.js, React, TypeScript, Tailwind, Leaflet, Gemini, Exifr, Nominatim, Open-Meteo and Nodemailer. JSON seed data is synthetic, and live integrations require network access and credentials.';
}

// Remove the AI-evaluator checklist from the references slide and retain only a concise data caveat.
for(const id of ['sh/v2tcn650','sh/u1kbu1ov','sh/5svutgni'])p.resolve(id).delete();
const refsDisclosure=p.resolve('sh/47mt0b6x');
refsDisclosure.position={left:68,top:526,width:1144,height:24};
refsDisclosure.text.style={fontSize:'12pt',typeface:'Arial',color:C.gold,alignment:'center'};

const pptx=await PresentationFile.exportPptx(p);await pptx.save(draft);
for(let i=0;i<p.slides.items.length;i++){const b=await p.export({slide:p.slides.getItem(i),format:'png',scale:1});await fs.writeFile(`.pptx_build/requested-${i+1}.png`,new Uint8Array(await b.arrayBuffer()));}
console.log(JSON.stringify({draft,output,slideCount:p.slides.items.length}));
