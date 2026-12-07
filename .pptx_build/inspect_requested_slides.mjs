import fs from 'node:fs/promises';
import {FileBlob,PresentationFile} from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';
const file='.pptx_build/RoadGuard-AI-PromptWars-Updated-Draft.pptx';
const p=await PresentationFile.importPptx(await FileBlob.load(file));
const inspection=await p.inspect({select:'$.slides[3,4,5]',include:['id','index','title','layout','elements.id','elements.kind','elements.name','elements.text','elements.position','elements.style','elements.cells','elements.rows','elements.columns']});
await fs.writeFile('.pptx_build/requested-slides-inspect.json',JSON.stringify(inspection.records,null,2));
for(const i of [3,4,5]){const blob=await p.export({slide:p.slides.getItem(i),format:'png',scale:1});await fs.writeFile(`.pptx_build/source-${i+1}.png`,new Uint8Array(await blob.arrayBuffer()));}
for(const id of ['tb/etsvmp0j','tb/ra94bud0','tb/fa103ulc']){const t=p.resolve(id);console.log('TABLE_META',id,'frame',t.frame,'columnWidths',t.columnWidths,'colProto',Object.getOwnPropertyNames(Object.getPrototypeOf(t.columns)),'firstCol',t.columns.get(0)?.width,'rowHeights',t.rowHeights,'rowMargins',t.rows[0].margins);}
