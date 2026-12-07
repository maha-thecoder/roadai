import fs from 'node:fs/promises';
import {FileBlob,PresentationFile} from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';
const path='C:/Users/suraj/.codex/.chatgpt-projects/g-p-6b104be9d98881918ea2f9e8eb3455ea/roadguard_pptx/RoadGuard-AI-PromptWars.pptx';
const p=await PresentationFile.importPptx(await FileBlob.load(path));
if(p.slides.items.length!==6)throw new Error(`Expected 6 slides, found ${p.slides.items.length}`);
const pdf=await p.export({format:'pdf'});await fs.writeFile(path.replace('.pptx','.pdf'),new Uint8Array(await pdf.arrayBuffer()));
const info=await p.inspect({select:'$.slides[*]',include:['index','title','elements.kind','elements.text']});
console.log(JSON.stringify({slideCount:p.slides.items.length,titles:info.records.map(s=>s.title),pdfBytes:(await fs.stat(path.replace('.pptx','.pdf'))).size}));
