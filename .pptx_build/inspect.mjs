import fs from 'node:fs/promises';
import { FileBlob, PresentationFile } from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';
const input='C:/Users/suraj/AppData/Local/Packages/5319275A.WhatsAppDesktop_cv1g1gvanyjgm/LocalState/sessions/11C7339E8FCE3C9A90E9B4068D1ED74B0FD8089E/transfers/2026-48/Promptwars-X-Narayana.pptx';
const p=await PresentationFile.importPptx(await FileBlob.load(input));
const info=await p.inspect({select:'$.slides[*]',include:['id','index','layout','title','elements.id','elements.kind','elements.name','elements.text','elements.position','elements.style','elements.alt','notes.text']});
await fs.writeFile('.pptx_build/reference-inspect.json',JSON.stringify(info.records,null,2));
for(let i=0;i<p.slides.items.length;i++){
 const slide=p.slides.getItem(i); const png=await p.export({slide,format:'png',scale:1});
 await fs.writeFile(`.pptx_build/reference-${String(i+1).padStart(2,'0')}.png`,new Uint8Array(await png.arrayBuffer()));
 const layout=await slide.export({format:'layout',detail:'full'}); await fs.writeFile(`.pptx_build/reference-${String(i+1).padStart(2,'0')}.layout.json`,await layout.text());
}
const montage=await p.export({format:'png',montage:true,scale:.3});await fs.writeFile('.pptx_build/reference-montage.png',new Uint8Array(await montage.arrayBuffer()));
console.log(JSON.stringify({slides:p.slides.items.length,size:p.slideSize,inspect:info.records.map(s=>({index:s.index,title:s.title,layout:s.layout?.name,text:(s.elements||[]).map(e=>e.text).filter(Boolean)}))}));
