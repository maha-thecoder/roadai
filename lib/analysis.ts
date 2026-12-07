import {z} from 'zod';

const Coordinate=z.number().finite().min(0).max(1000);
export const BoundingBoxSchema=z.tuple([Coordinate,Coordinate,Coordinate,Coordinate]).superRefine(([top,left,bottom,right],ctx)=>{
  if(top>=bottom||left>=right)ctx.addIssue({code:'custom',message:'Bounding box coordinates must be ordered.'});
});
export const DetectionSchema=z.object({confidence:z.number().finite().min(0).max(1),boundingBox:BoundingBoxSchema,imageCoveragePercent:z.number().finite().min(0).max(100)});
const Base=z.object({modelId:z.literal('roadguard-pothole-yolo26n'),modelRevision:z.literal('f45b4f7'),imageWidth:z.number().int().positive().max(10000),imageHeight:z.number().int().positive().max(10000),detections:z.array(DetectionSchema).max(25)});
const Rejected=Base.extend({isRoadPothole:z.literal(false),rejectionReason:z.string().min(1),confidence:z.null(),boundingBox:z.null(),imageCoveragePercent:z.literal(0)});
const Accepted=Base.extend({isRoadPothole:z.literal(true),rejectionReason:z.null(),confidence:z.number().finite().min(0.45).max(1),boundingBox:BoundingBoxSchema,imageCoveragePercent:z.number().finite().positive().max(100)});
export const AnalysisSchema=z.discriminatedUnion('isRoadPothole',[Rejected,Accepted]);
