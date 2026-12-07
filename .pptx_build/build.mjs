import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { FileBlob, PresentationFile } from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';

const root=process.cwd();
const SKILL_DIR='C:/Users/suraj/.codex/plugins/cache/openai-primary-runtime/presentations/26.1201.11735/skills/presentations';
const source='C:/Users/suraj/AppData/Local/Packages/5319275A.WhatsAppDesktop_cv1g1gvanyjgm/LocalState/sessions/11C7339E8FCE3C9A90E9B4068D1ED74B0FD8089E/transfers/2026-48/Promptwars-X-Narayana.pptx';
const draft=path.join(root,'.pptx_build','roadguard-draft.pptx');
const output=path.join(root,'roadguard_pptx','RoadGuard-AI-PromptWars.pptx');
const p=await PresentationFile.importPptx(await FileBlob.load(source));
const slides=p.slides.items;
const titleIds=['sh/dkvmpszm','sh/n6ls3alk','sh/sna103ap','sh/dgbulwnm','sh/pc76hkr2'];
const titles=['PROPOSED SOLUTION','TECHNICAL APPROACH','FEASIBILITY AND VIABILITY','IMPACT AND BENEFITS','RESEARCH AND REFERENCES'];
for(let i=0;i<5;i++)p.resolve(titleIds[i]).text=titles[i];
p.resolve('sh/547294r6').text='ROADGUARD AI';
p.resolve('sh/wn6dc7eh').text='Name: RoadGuard AI Team\nProblem: Pothole repair accountability\nTheme: Civic Tech';
p.resolve('sh/wn6dc7eh').text.style={fontSize:'19pt',typeface:'Arial',color:'#FFFFFF',bold:true,alignment:'left'};
p.resolve('sh/3qxwn2x8').text='RoadGuard AI';
for(const id of ['sh/qx4nud0b','sh/n2l4fq98','sh/3ihk3et8','sh/l4bupwny','sh/h4bupgn6'])p.resolve(id).delete();
p.slides.delete([6]);
for(const id of ['sh/w3i1sfa9','sh/943mhgre','sh/ih8ju9sn','sh/m5kbi1oj','sh/7m98ru9g'])p.resolve(id).text='@PromptWars × NARAYANA! 2026 Idea submission';

const C={blue:'#0879C9',blue2:'#1194E8',pink:'#F06C9B',gold:'#FFD03F',white:'#FFFFFF',muted:'#CFD7E2',panel:'#202126',stroke:'#40434D',green:'#55D6B0'};
function rect(slide,name,x,y,w,h,fill=C.panel,stroke=C.stroke,r=16){return slide.shapes.add({name,geometry:'roundRect',position:{left:x,top:y,width:w,height:h},fill,line:{style:'solid',fill:stroke,width:1},borderRadius:r});}
function text(slide,name,copy,x,y,w,h,size=20,color=C.white,bold=false,align='left',font='Arial'){
 const s=slide.shapes.add({name,geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:{style:'solid',fill:'none',width:0}});s.text=copy;s.text.style={fontSize:`${size}pt`,typeface:font,color,bold,alignment:align};s.text.insets={left:3,right:3,top:2,bottom:2};return s;
}
function card(slide,{x,y,w,h,kicker,heading,body,accent=C.blue}){
 rect(slide,`card-${heading}`,x,y,w,h,C.panel,accent,14);
 slide.shapes.add({name:`card-accent-${heading}`,geometry:'rect',position:{left:x+1,top:y+1,width:8,height:h-2},fill:accent,line:{style:'solid',fill:accent,width:0}});
 text(slide,`card-kicker-${heading}`,kicker.toUpperCase(),x+24,y+17,w-42,20,10,accent,true);
 text(slide,`card-heading-${heading}`,heading,x+24,y+43,w-42,32,19,C.white,true);
 text(slide,`card-copy-${heading}`,body,x+24,y+82,w-42,h-95,14,C.muted,false);
}
function addTable(slide,name,values,x,y,w,h,widths){
 const t=slide.tables.add({rows:values.length,columns:values[0].length,left:x,top:y,width:w,height:h,columnWidths:widths,values});
 t.borders.assign({style:'solid',fill:'#555B66',width:1});
 for(let r=0;r<values.length;r++)for(let c=0;c<values[0].length;c++){
  const cell=t.getCell(r,c);cell.fill=r===0?C.blue:(r%2===0?'#242831':'#1B1E25');
  cell.text.style={fontSize:r===0?'12pt':'11pt',typeface:'Arial',color:C.white,bold:r===0};
 }
 return t;
}
function arrow(slide,name,x,y,w=46,color=C.gold){return slide.shapes.add({name,geometry:'rightArrow',position:{left:x,top:y,width:w,height:22},fill:color,line:{style:'solid',fill:color,width:0}});}

// Slide 2: solution overview in the template's open content field.
{
 const s=slides[1];
 text(s,'solution-lead','RoadGuard links each citizen photo to a road contract, a repair notice and a visual close-out check.',72,140,1136,52,19,C.white,true);
 card(s,{x:58,y:220,w:356,h:235,kicker:'01 · Report',heading:'Citizen evidence',body:'Photo upload with EXIF GPS fallback, a map pin and optional Telugu or English voice context.',accent:C.pink});
 card(s,{x:462,y:220,w:356,h:235,kicker:'02 · Assess',heading:'AI road triage',body:'Pothole validation, bounding box, scale-anchored size estimate, severity and failure cues.',accent:C.gold});
 card(s,{x:866,y:220,w:356,h:235,kicker:'03 · Act',heading:'Accountable repair',body:'Warranty and duplicate match, rain-aware priority, demo-safe notice, then before/after review.',accent:C.blue2});
 text(s,'solution-note','One report carries its location, estimated repair scope and status through the full workflow.',75,500,1125,48,16,C.muted,false);
 s.speakerNotes.text='Opening: RoadGuard AI addresses the handoff gap between a citizen photo and a verified repair. The app uses scale-anchored estimates for triage; field measurement determines actual repair scope. The included registry and complaint examples are synthetic.';
}

// Slide 3: editable architecture diagram plus implementation stack.
{
 const s=slides[2];
 text(s,'architecture-subtitle','A single report moves through three agents and persists to local JSON.',70,146,1140,32,17,C.muted,false);
 const boxes=[
  {x:38,w:250,accent:C.pink,title:'CITIZEN WEB APP',body:'Photo + voice\nEXIF GPS / map pin\nNext.js App Router'},
  {x:350,w:250,accent:C.gold,title:'AGENT 1 · VISION',body:'Gemini multimodal\nPothole + size estimate\nZod schema validation'},
  {x:662,w:250,accent:C.blue2,title:'AGENT 2 · GEO',body:'Nominatim reverse lookup\nDLP segment + 150 m duplicate\nHaversine distance'},
  {x:974,w:270,accent:C.green,title:'AGENT 3 · ACTION',body:'Open-Meteo rain risk\nBilingual notice + demo SMTP\nMunicipal work order path'},
 ];
 const nodes=[];
 for(const b of boxes){const n=rect(s,`architecture-${b.title}`,b.x,222,b.w,156,'#202126',b.accent,12);nodes.push(n);text(s,`architecture-title-${b.title}`,b.title,b.x+14,236,b.w-28,24,12,b.accent,true,'center');text(s,`architecture-body-${b.title}`,b.body,b.x+12,272,b.w-24,90,13,C.white,false,'center');}
 for(const x of [294,606,918])arrow(s,`architecture-flow-${x}`,x,290,48,C.gold);
 rect(s,'json-storage',168,420,400,104,'#202126',C.blue,12);text(s,'json-storage-head','LOCAL JSON REGISTRY',186,433,364,22,12,C.blue2,true);text(s,'json-storage-body','govt_roads_dlp.json  ·  complaints.json\nAtomic file writes; no external database',186,461,364,45,13,C.white,false);
 rect(s,'officer-views',700,420,420,104,'#202126',C.pink,12);text(s,'officer-views-head','OFFICER WORKFLOWS',718,433,384,22,12,C.pink,true);text(s,'officer-views-body','Governance map + contractor log\nCopilot grounded in registry · repair audit',718,461,384,45,13,C.white,false);
 arrow(s,'store-to-views',590,459,82,C.green);
 text(s,'architecture-stack','Stack: Next.js · TypeScript · Tailwind · Leaflet / OpenStreetMap · Gemini · Nodemailer',70,555,1140,32,14,C.muted,false,'center');
 s.speakerNotes.text='The diagram is an editable architecture illustration. The application writes to local JSON files with atomic replacement. External integrations are optional or require internet access. Nominatim and Open-Meteo are called live. Email is restricted to the configured demo inbox.';
}

// Slide 4: feasibility matrix and risks.
{
 const s=slides[3];
 text(s,'feasibility-lead','The demo runs without a database server; live AI and email need configured services.',70,151,1140,34,17,C.muted,false);
 addTable(s,'feasibility-matrix',[
  ['Workstream','Demo-ready path','Dependency / safeguard'],
  ['Citizen intake','Browser upload, EXIF, geolocation, map pin','Location permission; show source and let users repin'],
  ['AI assessment','Gemini Vision with validated JSON','API key; label estimates as scale-anchored'],
  ['Warranty + weather','Synthetic DLP registry, Nominatim, Open-Meteo','Registry is illustrative; verify contracts before use'],
  ['Notices + records','JSON persistence and simulated outbox','SMTP optional; send only to configured demo inbox'],
 ],64,203,1152,256,[210,430,512]);
 card(s,{x:64,y:480,w:548,h:148,kicker:'Main risk',heading:'Photo estimates can be imprecise',body:'Use for triage only. Confirm dimensions and depth in the field.',accent:C.gold});
 card(s,{x:668,y:480,w:548,h:148,kicker:'Scale-up path',heading:'Replace synthetic records',body:'Connect verified road contracts and durable storage before deployment.',accent:C.blue2});
 s.speakerNotes.text='Feasibility statements describe the supplied demo implementation. The seed registry and complaint records are synthetic. A production deployment would need authoritative road contract records, operational privacy and retention policies, and service credentials.';
}

// Slide 5: outcome cards and measurable pilot indicators.
{
 const s=slides[4];
 text(s,'impact-lead','RoadGuard creates a traceable repair record; a pilot can measure whether response improves.',68,148,1144,38,17,C.muted,false);
 card(s,{x:58,y:208,w:356,h:166,kicker:'For residents',heading:'Clear report status',body:'Location source, ticket ID and repair progress in one place.',accent:C.pink});
 card(s,{x:462,y:208,w:356,h:166,kicker:'For road officers',heading:'Prioritized workload',body:'Severity, warranty window, duplicate and rain context support review.',accent:C.gold});
 card(s,{x:866,y:208,w:356,h:166,kicker:'For public finance',heading:'Warranty visibility',body:'Route active DLP failures to the responsible demo contractor notice flow.',accent:C.blue2});
 text(s,'pilot-measures-head','PILOT MEASURES',68,405,1144,25,13,C.green,true);
 addTable(s,'pilot-measures',[
  ['Measure','What to track'],
  ['Time to notice','Report created to contractor notice / municipal work order'],
  ['Warranty match rate','Share of reports linked to a verified road record'],
  ['Duplicate rate','Reports merged within the 150 m matching radius'],
  ['Repair verification','Share of proposed repairs passing before/after review'],
 ],68,437,1144,176,[270,874]);
 text(s,'impact-disclosure','Potential benefits are hypotheses for pilot evaluation; no field outcomes are claimed.',70,621,1135,24,11,C.muted,false,'center');
 s.speakerNotes.text='No measured impact is claimed. These measures let a pilot compare operational performance before and after using the workflow. Duplicate tender spend prevention in the app is an estimate, not a verified savings result.';
}

// Slide 6: concise, clickable source references.
{
 const s=slides[5];
 text(s,'research-lead','Product brief and primary service documentation used to define the prototype.',74,157,1132,34,17,C.muted,false);
 addTable(s,'research-reference-table',[
  ['Reference','Used for','Link'],
  ['RoadGuard AI project brief','Product flow, features and synthetic seed schema','Provided project brief'],
  ['Gemini API documentation','Vision analysis, structured responses and copilot','ai.google.dev/gemini-api/docs'],
  ['OpenStreetMap Nominatim policy','Reverse-geocoding service requirements','operations.osmfoundation.org/policies/nominatim'],
  ['Open-Meteo API docs','48-hour precipitation probability lookup','open-meteo.com/en/docs'],
  ['ExifR documentation','Image GPS metadata extraction','github.com/MikeKovarik/exifr'],
 ],54,211,1172,328,[260,430,482]);
 text(s,'registry-caveat','Road and ticket examples in the deck are synthetic. No official Nellore road contract data was supplied.',68,573,1144,40,13,C.gold,false,'center');
 s.speakerNotes.text='Service names and URLs are supplied for traceability. The project brief was provided by the user. All road and complaint seed records are synthetic; the registry is not presented as official government data.';
}

await fs.mkdir(path.dirname(draft),{recursive:true});await fs.mkdir(path.dirname(output),{recursive:true});
const pptx=await PresentationFile.exportPptx(p);await pptx.save(draft);
for(let i=0;i<p.slides.items.length;i++){const blob=await p.export({slide:p.slides.getItem(i),format:'png',scale:1});await fs.writeFile(`.pptx_build/roadguard-${i+1}.png`,new Uint8Array(await blob.arrayBuffer()));const layout=await p.slides.getItem(i).export({format:'layout',detail:'full'});await fs.writeFile(`.pptx_build/roadguard-${i+1}.layout.json`,await layout.text());}
const montage=await p.export({format:'png',montage:true,scale:.35});await fs.writeFile('.pptx_build/roadguard-montage.png',new Uint8Array(await montage.arrayBuffer()));
const {finalizePresentation}=await import(pathToFileURL(path.join(SKILL_DIR,'container_tools/artifact_tool_utils.mjs')).href);
const hash=await (await import('node:crypto')).createHash('sha256').update(await fs.readFile(source)).digest('hex');
process.env.RUNTIME_NODE_MODULES='C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules';
const result=await finalizePresentation({workspaceDir:root,candidatePath:draft,finalPath:output,pythonExecutable:'C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/python/python.exe',integrityValidatorPath:path.join(SKILL_DIR,'container_tools/inspect_presentation_package_integrity.py'),layoutValidatorPath:path.join(SKILL_DIR,'container_tools/inspect_presentation_layout_geometry.py'),layoutArgs:['--expected-slide-size-emu','12192000,6858000','--validate-bullet-geometry','--cover-role','cover','--require-native-table-slide','4','--require-native-table-slide','5','--require-native-table-slide','6'],requestedContentSlideCount:5,requiredNativeTableOwnerSlides:[4,5,6],fontPolicy:{basis:'reference',families:['Times New Roman','Arial','Calibri'],referencePath:source,referenceSha256:hash},verifyArtifactToolImport:true,receiptPath:path.join(root,'.pptx_build','RoadGuard-AI-PromptWars.validation.json')});
console.log(JSON.stringify({output,result,slides:p.slides.items.length,templateSha256:hash}));
