import {FileBlob,PresentationFile} from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';
const f='roadguard_pptx/RoadGuard-AI-PromptWars-Complete.pptx'; const p=await PresentationFile.importPptx(await FileBlob.load(f));
const rec=await p.inspect({select:'$.slides[2]',include:['elements.id','elements.kind','elements.position']});
for(const e of rec.records[0].elements.filter(e=>e.kind==='image')) { const o=p.resolve(e.id); console.log('BEFORE',e.id,e.position,typeof o.delete,typeof o.remove,Object.keys(o)); if(e.position?.left>0&&e.position?.top>100){o.delete();console.log('DELETED');}}
const after=await p.inspect({select:'$.slides[2]',include:['elements.id','elements.kind','elements.position']}); console.log('AFTER',JSON.stringify(after.records[0].elements.filter(e=>e.kind==='image')));
