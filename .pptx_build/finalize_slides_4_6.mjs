import path from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';

const workspaceDir=process.cwd();
const sourcePresentationPath=path.join(workspaceDir,'roadguard_pptx','RoadGuard-AI-PromptWars-Updated.pptx');
const candidatePath=path.join(workspaceDir,'.pptx_build','RoadGuard-AI-PromptWars-ShortSlides-Draft.pptx');
const finalPath=path.join(workspaceDir,'roadguard_pptx','RoadGuard-AI-PromptWars-Updated-ShortSlides.pptx');
const skillDir='C:/Users/suraj/.codex/plugins/cache/openai-primary-runtime/presentations/26.1204.11421/skills/presentations';
const runtimePython='C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/python/python.exe';
const runtimeNodeModules='C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules';
process.env.RUNTIME_NODE_MODULES=runtimeNodeModules;
const sourceSha256=createHash('sha256').update(await (await import('node:fs/promises')).readFile(sourcePresentationPath)).digest('hex');
const {finalizePresentation}=await import(pathToFileURL(path.join(skillDir,'container_tools/artifact_tool_utils.mjs')).href);
const result=await finalizePresentation({
  workspaceDir,candidatePath,finalPath,sourcePresentationPath,
  requestedSlideCount:6,
  requiredNativeTableOwnerSlides:[5,6],
  layoutArgs:['--cover-role','preserve','--expected-slide-size-emu','12192000,6858000','--validate-bullet-geometry','--require-native-table-slide','5','--require-native-table-slide','6'],
  fontPolicy:{basis:'reference',families:['Times New Roman','Arial','Calibri'],referencePath:sourcePresentationPath,referenceSha256:sourceSha256},
  pythonExecutable:runtimePython,
  integrityValidatorPath:path.join(skillDir,'container_tools/inspect_presentation_package_integrity.py'),
  layoutValidatorPath:path.join(skillDir,'container_tools/inspect_presentation_layout_geometry.py'),
  verifyArtifactToolImport:true,
  receiptPath:path.join(workspaceDir,'.pptx_build','RoadGuard-AI-PromptWars-Updated-ShortSlides-validation.json'),
  expectedSlideSizeEmu:'12192000,6858000',
});
console.log(JSON.stringify({finalPath,result}));
