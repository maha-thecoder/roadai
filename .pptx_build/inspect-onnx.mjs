import * as ort from 'onnxruntime-web';
const session=await ort.InferenceSession.create('public/models/pothole-detector.onnx',{executionProviders:['wasm']});
console.log(JSON.stringify({inputNames:session.inputNames,outputNames:session.outputNames,inputMetadata:session.inputMetadata,outputMetadata:session.outputMetadata},null,2));
