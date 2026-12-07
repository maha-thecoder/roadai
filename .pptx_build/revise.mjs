import fs from 'node:fs/promises';import path from 'node:path';import {pathToFileURL} from 'node:url';import {FileBlob,PresentationFile} from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';
const root=process.cwd(),SKILL='C:/Users/suraj/.codex/plugins/cache/openai-primary-runtime/presentations/26.1201.11735/skills/presentations';
const input=path.join(root,'roadguard_pptx','RoadGuard-AI-PromptWars.pptx'),draft=path.join(root,'.pptx_build','roadguard-complete-draft.pptx'),output=path.join(root,'roadguard_pptx','RoadGuard-AI-PromptWars-Complete.pptx'),architecture='C:/Users/suraj/Downloads/roadguard_architecture.png';
const p=await PresentationFile.importPptx(await FileBlob.load(input));
const snap=await p.inspect({select:'$.slides[*]',include:['id','index','elements.id','elements.kind','elements.name','elements.text']});
const keepNames=new Set(['Title 1','Slide Number Placeholder 5','Footer Placeholder 6']);
for(const slide of snap.records.slice(1)){for(const e of slide.elements){
 if(e.kind==='image')continue;
 if(e.kind==='shape'&&/^Rectangle /.test(e.name||''))continue;
 if(e.kind==='textbox'&&keepNames.has(e.name))continue;
 p.delete({id:e.id});
}}

// Keep the cover readable while giving the evaluator the project, problem, and theme at a glance.
const cover=p.resolve('sh/wn6dc7eh');cover.text='Name: RoadGuard AI\nProblem: Pothole repair accountability\nTheme: Civic Tech';cover.text.style={fontSize:'17pt',typeface:'Arial',color:'#FFFFFF',bold:true,alignment:'left'};
const coverName=p.resolve('sh/3qxwn2x8');coverName.text='RoadGuard AI';

const C={blue:'#0879C9',blue2:'#1194E8',pink:'#F06C9B',gold:'#FFD03F',white:'#FFFFFF',muted:'#CFD7E2',panel:'#202126',stroke:'#40434D',green:'#55D6B0',purple:'#8F69E8'};
function shape(slide,name,x,y,w,h,fill=C.panel,stroke=C.stroke,r=14){return slide.shapes.add({name,geometry:'roundRect',position:{left:x,top:y,width:w,height:h},fill,line:{style:'solid',fill:stroke,width:1},borderRadius:r});}
function txt(slide,name,copy,x,y,w,h,size=12,color=C.white,bold=false,align='left',font='Arial'){const o=slide.shapes.add({name,geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:{style:'solid',fill:'none',width:0}});o.text=copy;o.text.style={fontSize:`${size}pt`,typeface:font,color,bold,alignment:align};o.text.insets={left:2,right:2,top:1,bottom:1};return o;}
function card(slide,x,y,w,h,kicker,title,body,accent=C.blue){shape(slide,`card-${title}`,x,y,w,h,C.panel,accent,12);slide.shapes.add({name:`accent-${title}`,geometry:'rect',position:{left:x+1,top:y+1,width:6,height:h-2},fill:accent,line:{style:'solid',fill:accent,width:0}});txt(slide,`kicker-${title}`,kicker.toUpperCase(),x+17,y+12,w-30,18,9.5,accent,true);txt(slide,`heading-${title}`,title,x+17,y+34,w-30,26,15,C.white,true);txt(slide,`copy-${title}`,body,x+17,y+65,w-30,h-72,11.5,C.muted,false);}
function table(slide,values,x,y,w,h,widths,name){const t=slide.tables.add({rows:values.length,columns:values[0].length,left:x,top:y,width:w,height:h,columnWidths:widths,values});t.borders.assign({style:'solid',fill:'#555B66',width:1});for(let r=0;r<values.length;r++)for(let c=0;c<values[0].length;c++){const cell=t.getCell(r,c);cell.fill=r===0?C.blue:(r%2===0?'#242831':'#1B1E25');cell.text.style={fontSize:r===0?'10.5pt':'9.5pt',typeface:'Arial',color:C.white,bold:r===0};}return t;}

// Slide 2: clearer solution detail and explicit evidence for the AI review.
{
const s=p.slides.getItem(1);txt(s,'solution-lead','RoadGuard connects a citizen’s road photo to a warranty decision and an auditable repair outcome.',60,121,1160,40,15,C.muted,false);
card(s,52,176,376,240,'01 · CITIZEN INTAKE','Capture usable evidence','Photo or camera upload; EXIF GPS and timestamp extraction; browser location fallback; Nellore map pin; optional Telugu or English voice context.',C.pink);
card(s,452,176,376,240,'02 · VISION + GEO','Assess and match the road','Gemini checks that the image shows a road pothole, draws a normalized box, estimates dimensions from visible anchors, then matches a synthetic DLP segment and checks for a nearby duplicate.',C.gold);
card(s,852,176,376,240,'03 · ROUTE + VERIFY','Create a repair trail','Rain forecast can raise priority. Active DLP cases receive a bilingual demo notice. Expired or unmatched roads route to a municipal work order. A before/after audit keeps incomplete repairs open.',C.blue2);
txt(s,'ai-review-heading','WHAT AN AI EVALUATOR CAN VERIFY',62,448,1156,25,12,C.green,true);
const items=[['Problem fit','Links report, contract and repair'],['Novelty','Warranty + duplicate + rain triage'],['Feasibility','Runnable web app with local JSON'],['Responsible use','Estimates disclosed; field review']];
for(let i=0;i<items.length;i++){const x=60+i*292;shape(s,`evaluation-${i}`,x,483,276,106,'#1A2029',[C.pink,C.gold,C.blue2,C.green][i],10);txt(s,`evaluation-title-${i}`,items[i][0],x+12,496,252,20,12,[C.pink,C.gold,C.blue2,C.green][i],true);txt(s,`evaluation-copy-${i}`,items[i][1],x+12,524,252,48,10.5,C.white,false);}
txt(s,'solution-disclosure','Registry records are synthetic. Scale-anchored photo dimensions support triage, not final engineering measurement.',68,615,1144,28,10.5,C.muted,false,'center');
s.speakerNotes.text='RoadGuard links evidence capture, pothole triage, warranty matching, notice routing and repair verification. The app labels seeded roads and complaints synthetic. AI reviewers can assess problem clarity, novelty, feasibility, measurable impact and responsible use from the visible evidence on the following slides.';
}

// Slide 3: use the supplied system architecture image as the main technical exhibit.
{
const s=p.slides.getItem(2),title=p.resolve('sh/n6ls3alk');title.text='SYSTEM ARCHITECTURE';title.position={left:330,top:38,width:620,height:52};title.text.style={fontSize:'30pt',typeface:'Times New Roman',color:'#FFFFFF',bold:true,alignment:'center'};
const bytes=await fs.readFile(architecture);s.images.add({blob:new Uint8Array(bytes),contentType:'image/png',alt:'RoadGuard AI system architecture showing citizen input, Next.js app, API routes, three-agent pipeline, local JSON and external services, and outcomes',fit:'cover',crop:{left:0,top:0.095,right:0,bottom:0.045},geometry:'roundRect',borderRadius:8,position:{left:80,top:105,width:1120,height:560}});
s.speakerNotes.text='Architecture graphic supplied by the user. It describes the prototype design. The registry is synthetic, size estimates are approximate, and external services may be unavailable. DLP notices are restricted to the configured demo inbox.';
}

// Slide 4: deeper feasibility, viability, launch dependencies and safeguards.
{
const s=p.slides.getItem(3);txt(s,'feasibility-lead','The core demo is feasible as one Next.js application. A city pilot depends on verified records, privacy controls and service operations.',54,145,1172,36,14,C.muted,false);
table(s,[
['Area','Feasible in the current demo','Viability, dependency and control'],
['Application','Next.js App Router, TypeScript, Tailwind and Leaflet run in one web app.','No external database server. Add authentication, role access, backups and hosted storage before citywide use.'],
['Citizen location','EXIF GPS → browser location → user-selected map pin. Source is shown.','Permission may be denied and EXIF may be stripped. Keep manual pinning and explain location accuracy.'],
['AI inspection','Gemini returns pothole validation, bounding box, size, depth and severity; Zod checks the response shape.','Requires a supported model and API key. Label photo estimates; field staff confirm repair scope.'],
['Warranty data','Nearest road segment and expiry date are matched against local JSON seed records.','Current Nellore contracts are synthetic. Import an authority-approved registry and record data provenance.'],
['External services','Nominatim reverse geocodes; Open-Meteo supplies a 48-hour rain signal.','Network, rate limits and service terms matter. Add timeouts, monitoring and a fallback path.'],
['Email and audit','SMTP can send a notice to the configured demo inbox; otherwise the app saves an outbox preview.','Never direct demo email to real contractors. Production needs approved recipients, delivery logs and SLA ownership.'],
['Pilot operation','Start with a limited ward and a small set of verified roads.','Set a baseline, train reviewers, define retention and escalation rules, then assess workload and accuracy before expanding.'],
],48,193,1184,371,[180,470,534],'feasibility-table');
shape(s,'viability-band',60,581,1160,58,'#1B2029',C.green,10);txt(s,'viability-band-label','VIABILITY GATE',76,596,155,19,10,C.green,true);txt(s,'viability-band-copy','Proceed from demo to pilot only after road records, privacy rules, field review and notice ownership are approved.',230,594,970,30,11,C.white,false);
s.speakerNotes.text='This slide separates implemented demo paths from conditions for real operation. Local JSON is appropriate for a self-contained demo, not a multi-operator city service. The seeded road registry is synthetic. Production readiness requires verified contracts, access control, image retention policies, service monitoring and human review.';
}

// Slide 5: broader benefit map, measurable pilot outcomes, and explicit no-results caveat.
{
const s=p.slides.getItem(4),t=p.resolve('sh/dgbulwnm');t.position={left:300,top:38,width:680,height:70};t.text.style={fontSize:'34pt',typeface:'Times New Roman',color:'#FFFFFF',bold:true,alignment:'center'};txt(s,'impact-lead','The proposal targets faster triage and clearer accountability. A pilot must establish whether those outcomes occur.',56,119,1168,34,14,C.muted,false);
card(s,48,163,286,158,'RESIDENTS','Report with context','Attach a photo, location source and voice note; follow the ticket status.',C.pink);
card(s,350,163,286,158,'ROAD OFFICERS','Review by risk','See severity, warranty status, nearby duplicates and rain context together.',C.gold);
card(s,652,163,286,158,'CONTRACTORS','Clear repair notice','Notice includes road, GPS link, dimensions and a response window.',C.blue2);
card(s,954,163,278,158,'PUBLIC FINANCE','Track warranty exposure','Identify active DLP defects and duplicate reports before separate work is commissioned.',C.green);
txt(s,'impact-table-title','PILOT OUTCOMES TO MEASURE',58,337,1160,22,11,C.green,true);
table(s,[
['Outcome area','Pilot measure','Evidence needed'],
['Response speed','Median report-to-review and report-to-notice time','Timestamped intake, review and dispatch log'],
['Warranty accountability','Share of reports matched to verified road and tender records','Approved road registry and match audit'],
['Duplicate handling','Duplicate reports found, merged and escalated','Location review and merge log'],
['Repair quality','Share of proposed repairs approved after visual and field review','Before/after photos plus inspector decision'],
['Public value','DLP repairs completed without a separate municipal work order','Tender and work-order audit; do not infer savings from estimates alone'],
],58,365,1164,238,[205,450,509],'impact-table');
txt(s,'impact-caveat','Benefits are expected outcomes, not measured results. The app’s duplicate-spend figure is an estimate until audited.',66,612,1148,22,10,C.muted,false,'center');
s.speakerNotes.text='Potential benefits include simpler citizen reporting, better triage for officers, clearer evidence for contractors and more visible warranty obligations. No impact results or savings are claimed. Compare pilot measures with a documented baseline and audit work orders before attributing any public-money savings.';
}

// Slide 6: source traceability plus AI judging checklist.
{
const s=p.slides.getItem(5),t=p.resolve('sh/pc76hkr2');t.position={left:170,top:38,width:940,height:70};t.text.style={fontSize:'32pt',typeface:'Times New Roman',color:'#FFFFFF',bold:true,alignment:'center'};txt(s,'references-lead','The prototype scope comes from the project brief; linked services are documented by their maintainers.',60,120,1160,34,14,C.muted,false);
table(s,[
['Source','Deck use','Reference'],
['RoadGuard AI project brief','Feature scope, route flow and synthetic data requirements','User-provided project brief'],
['Gemini API documentation','Multimodal image analysis and structured JSON','ai.google.dev/gemini-api/docs'],
['OpenStreetMap Nominatim policy','Reverse-geocoding service usage','operations.osmfoundation.org/policies/nominatim'],
['Open-Meteo documentation','Hourly precipitation probability API','open-meteo.com/en/docs'],
['ExifR documentation','Photo metadata and GPS extraction','github.com/MikeKovarik/exifr'],
],58,164,1164,300,[255,460,449],'reference-table');
shape(s,'ai-rubric-panel',58,485,1164,117,'#1B2029',C.purple,12);txt(s,'ai-rubric-title','AI REVIEW CHECKLIST',76,498,300,22,11,C.purple,true);txt(s,'ai-rubric-copy','Problem clarity: citizen reports lack a repair trail  |  Novelty: warranty + duplicate + weather signals\nFeasibility: complete web/API/data path  |  Impact: pilot measures and stakeholders\nResponsible AI: synthetic data disclosed, estimates qualified, human inspection retained',76,528,1125,62,10.5,C.white,false);
txt(s,'source-disclosure','Synthetic Nellore registry. No official road contract or measured pilot outcomes were supplied.',68,614,1144,18,9.5,C.gold,false,'center');
s.speakerNotes.text='Primary documentation links support the named integrations. The supplied project brief defines the proposed product flow. The evaluator checklist makes problem fit, novelty, feasibility, measurable impact and responsible AI explicit. No authoritative road contract data or pilot results were provided.';
}

await fs.mkdir(path.dirname(draft),{recursive:true});const pptx=await PresentationFile.exportPptx(p);await pptx.save(draft);
for(let i=0;i<p.slides.items.length;i++){const b=await p.export({slide:p.slides.getItem(i),format:'png',scale:1});await fs.writeFile(`.pptx_build/complete-${i+1}.png`,new Uint8Array(await b.arrayBuffer()));}
const montage=await p.export({format:'png',montage:true,scale:.35});await fs.writeFile('.pptx_build/complete-montage.png',new Uint8Array(await montage.arrayBuffer()));
console.log(JSON.stringify({draft,output,slideCount:p.slides.items.length}));
