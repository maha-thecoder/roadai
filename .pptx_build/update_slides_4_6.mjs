import fs from 'node:fs/promises';
import {FileBlob,PresentationFile} from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';

const source='roadguard_pptx/RoadGuard-AI-PromptWars-Final.pptx';
const candidate='.pptx_build/RoadGuard-AI-PromptWars-Updated-Draft.pptx';
const p=await PresentationFile.importPptx(await FileBlob.load(source));
const white='#FFFFFF',blue='#0879C9',green='#55D6B0',panel1='#1B1E25',panel2='#242831';
function setCell(table,row,column,value,{fill=panel1,fontSize='9pt',bold=false,color=white}={}){
  const cell=table.getCell(row,column);cell.value=value;cell.fill=fill;
  cell.text.style={fontSize,typeface:'Arial',color,bold};
}
function addShape(slide,name,x,y,w,h,fill,stroke,radius=9){return slide.shapes.add({name,geometry:'roundRect',position:{left:x,top:y,width:w,height:h},fill,line:{style:'solid',fill:stroke,width:1},borderRadius:radius});}
function addText(slide,name,text,x,y,w,h,size,color,bold=false,align='left'){
  const box=slide.shapes.add({name,geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:{style:'solid',fill:'none',width:0}});
  box.text=text;box.text.style={fontSize:`${size}pt`,typeface:'Arial',color,bold,alignment:align};box.text.insets={left:2,right:2,top:1,bottom:1};return box;
}

// Slide 4: retain the existing table and add two concise feasibility rows.
const feasibility=p.resolve('tb/etsvmp0j');
feasibility.insertRows({index:8,count:2});
const feasibilityRows=[
  ['Scalability and roadmap','Ward pilot, then city, then state. Move local JSON records to hosted storage.','Replace the synthetic registry with authority-approved data before expanding across wards, cities or the state.'],
  ['Privacy and responsible AI','Request consent for location, photo and voice. Allow reports without voice.','Set retention limits, blur visible faces and number plates, and require human approval before every notice.'],
];
feasibilityRows.forEach((row,i)=>row.forEach((value,col)=>setCell(feasibility,8+i,col,value,{fill:(8+i)%2?panel1:panel2,fontSize:'9pt'})));
for(let row=0;row<feasibility.rowCount;row++){feasibility.rows[row].height=row===0?34:38.4;feasibility.rows[row].margins={left:7.2,right:7.2,top:1.2,bottom:1.2};}
for(let col=0;col<3;col++)setCell(feasibility,0,col,['Area','Feasible in the current demo','Viability, dependency and control'][col],{fill:blue,fontSize:'10.5pt',bold:true});
setCell(feasibility,3,1,'Puter vision checks for potholes and returns a box, scale-based size estimates and severity.',{fill:panel1,fontSize:'9pt'});
setCell(feasibility,3,2,'Requires internet access and Puter model availability. Field staff confirm every size estimate before repair scope is set.',{fill:panel1,fontSize:'9pt'});
for(let row=1;row<feasibility.rowCount;row++)for(let col=0;col<3;col++){
  const cell=feasibility.getCell(row,col);cell.text.style={fontSize:'7.5pt',typeface:'Arial',color:white,bold:false};
}
const feasibilityLead=p.resolve('sh/kbm987y5');
feasibilityLead.text='The demo fits one Next.js app. City and state rollout depends on approved data, privacy safeguards and field review.';
const feasibilityValues=feasibilityRows.flat();
if(feasibilityValues.some(value=>value.trim().split(/\s+/).length>=25))throw new Error('A new slide 4 table cell exceeds the 24-word limit.');

// Slide 5: keep the stakeholder cards and expand the existing native outcomes table.
p.resolve('sh/w32dkbuh').text='Core value: faster triage plus provable accountability for road repairs.';
p.resolve('sh/xwn2dszi').text='Pilot targets are hypotheses to validate. No outcomes, cost savings or percentages have been measured.';
p.resolve('sh/xwn2dszi').position={left:58,top:627,width:1164,height:24};
const impact=p.resolve('tb/ra94bud0');
impact.insertColumns({index:3});
impact.setColumnWidths([200,300,300,364]);
const targets=[
  'Pilot target: reduce report-to-notice time from days to minutes.',
  'Pilot target: match each report to approved road records or flag gaps.',
  'Pilot target: flag nearby duplicates for officer review before dispatch.',
  'Pilot target: require field review of size estimates and before/after evidence.',
  'Pilot target: confirm active warranty before a separate work order.',
];
setCell(impact,0,3,'Target to validate',{fill:blue,fontSize:'10.5pt',bold:true});
targets.forEach((value,i)=>setCell(impact,i+1,3,value,{fill:(i+1)%2?panel1:panel2,fontSize:'8.5pt'}));
for(let row=0;row<impact.rowCount;row++){impact.rows[row].height=42;impact.rows[row].margins={left:7.2,right:7.2,top:2.4,bottom:2.4};}
for(let row=0;row<impact.rowCount;row++)for(let col=0;col<3;col++){
  const cell=impact.getCell(row,col);
  if(row===0)cell.text.style={fontSize:'10.5pt',typeface:'Arial',color:white,bold:true};
  else cell.text.style={fontSize:'8.5pt',typeface:'Arial',color:white,bold:false};
}

// Slide 6: extend references and add the three requested screenshot placeholders.
const references=p.resolve('tb/fa103ulc');
references.insertRows({index:6,count:3});
const referencesRows=[
  ['GitHub repository','Source code and implementation details','[REPO LINK]'],
  ['Live demo','Current application flow','[DEMO LINK]'],
  ['Road damage statistics source','Evidence context for road-damage need','[VERIFY: e.g. MoRTH road accident report + year]'],
];
referencesRows.forEach((row,i)=>row.forEach((value,col)=>setCell(references,6+i,col,value,{fill:(6+i)%2?panel1:panel2,fontSize:'9pt'})));
for(let col=0;col<3;col++)setCell(references,0,col,['Source','Deck use','Reference'][col],{fill:blue,fontSize:'10.5pt',bold:true});
for(let row=1;row<references.rowCount;row++)for(let col=0;col<3;col++){
  const cell=references.getCell(row,col);cell.text.style={fontSize:'9pt',typeface:'Arial',color:white,bold:false};
}
for(let row=0;row<references.rowCount;row++)references.rows[row].height=33.33;
const slide6=p.slides.getItem(5);
addText(slide6,'product-screenshots-heading','PRODUCT SCREENSHOTS',58,478,1164,22,12,green,true);
const screenshotLabels=[
  '[SCREENSHOT 1: scanner result with bounding box]',
  '[SCREENSHOT 2: dashboard map]',
  '[SCREENSHOT 3: verify-repair verdict]',
];
screenshotLabels.forEach((label,i)=>{
  const x=58+i*392;
  addShape(slide6,`screenshot-placeholder-${i+1}`,x,506,380,111,'#202126','#626B78',9);
  addText(slide6,`screenshot-placeholder-copy-${i+1}`,label,x+16,521,348,80,10,white,false,'center');
});
const disclosure=p.resolve('sh/47mt0b6x');
disclosure.text='Nellore road and complaint records are synthetic. No approved registry or measured pilot outcome is claimed.';
disclosure.position={left:60,top:632,width:1160,height:20};
disclosure.text.style={fontSize:'9.5pt',typeface:'Arial',color:'#FFD03F',alignment:'center'};

const out=await PresentationFile.exportPptx(p);await out.save(candidate);
for(let i=0;i<p.slides.items.length;i++){
  const png=await p.export({slide:p.slides.getItem(i),format:'png',scale:1});
  await fs.writeFile(`.pptx_build/revised-${i+1}.png`,new Uint8Array(await png.arrayBuffer()));
}
const after=await p.inspect({select:'$.slides[3,4,5]',include:['id','index','title','elements.id','elements.kind','elements.name','elements.text','elements.position','elements.rows','elements.cells']});
await fs.writeFile('.pptx_build/revised-slides-inspect.json',JSON.stringify(after.records,null,2));
console.log(JSON.stringify({candidate,slideCount:p.slides.items.length,tableRows:[feasibility.rowCount,impact.rowCount,references.rowCount],tableColumns:[feasibility.columnCount,impact.columnCount,references.columnCount]}));
