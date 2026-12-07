import type {NextConfig} from 'next';

const nextConfig:NextConfig={
  experimental:{turbopackPluginRuntimeStrategy:'workerThreads'},
  serverExternalPackages:['onnxruntime-web','sharp'],
  outputFileTracingIncludes:{
    '/api/analyze-pothole':['./models/pothole-detector.onnx'],
  },
};

export default nextConfig;
