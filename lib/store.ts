import {createHash,timingSafeEqual} from 'node:crypto';
import {firestore} from '@/lib/firebase-admin';
import type {Complaint,PublicRoad,Road} from './types';
import roadSeed from '../data/govt_roads_dlp.json';

const ROAD_COLLECTION='roads';
const COMPLAINT_COLLECTION='complaints';
let seedPromise:Promise<void>|null=null;

async function ensureRoadSeed(){
  if(!seedPromise){
    seedPromise=(async()=>{
      const collection=firestore().collection(ROAD_COLLECTION),existing=await collection.limit(1).get();
      if(!existing.empty)return;
      const batch=firestore().batch();
      for(const road of roadSeed as Road[])batch.set(collection.doc(road.id),road);
      await batch.commit();
    })().catch(error=>{
      seedPromise=null;
      throw error;
    });
  }
  return seedPromise;
}

export async function getRoads():Promise<PublicRoad[]>{
  await ensureRoadSeed();
  const snapshot=await firestore().collection(ROAD_COLLECTION).get();
  return snapshot.docs.map(doc=>{
    const {contractorEmail:_,annualMaintenanceCost:__,...road}=doc.data() as Road;
    return road;
  }).sort((a,b)=>a.roadName.localeCompare(b.roadName));
}

export async function getComplaints():Promise<Complaint[]>{
  const snapshot=await firestore().collection(COMPLAINT_COLLECTION).get();
  return snapshot.docs.map(doc=>doc.data() as Complaint).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
}

export async function addComplaint(complaint:Complaint){
  await firestore().collection(COMPLAINT_COLLECTION).doc(complaint.id).create(complaint);
  return complaint;
}

export async function updateComplaint(id:string,update:Partial<Complaint>){
  const ref=firestore().collection(COMPLAINT_COLLECTION).doc(id),snapshot=await ref.get();
  if(!snapshot.exists)return null;
  await ref.set(update,{merge:true});
  return {...snapshot.data(),...update} as Complaint;
}

export async function claimNoticeSend(id:string,token:string):Promise<{ok:true;complaint:Complaint}|{ok:false;status:number;error:string}>{
  const database=firestore(),reference=database.collection(COMPLAINT_COLLECTION).doc(id),provided=createHash('sha256').update(token).digest();
  return database.runTransaction(async transaction=>{
    const snapshot=await transaction.get(reference);
    if(!snapshot.exists)return {ok:false,status:404,error:'Report not found.'};
    const complaint=snapshot.data() as Complaint;
    if(!complaint.warrantyActive||!complaint.tenderId)return {ok:false,status:409,error:'No active warranty match was confirmed for this report.'};
    if(complaint.status!=='PENDING_REVIEW'||complaint.emailSentAt)return {ok:false,status:409,error:'This notice has already been sent or is not awaiting confirmation.'};
    if(!complaint.noticeSendExpiresAt||Date.parse(complaint.noticeSendExpiresAt)<=Date.now())return {ok:false,status:410,error:'The email confirmation expired. Submit the report again to create a fresh confirmation.'};
    const stored=Buffer.from(complaint.noticeSendTokenHash||'','hex');
    if(stored.length!==provided.length||!timingSafeEqual(stored,provided))return {ok:false,status:403,error:'Email confirmation is invalid. Reopen the report confirmation and try again.'};
    transaction.update(reference,{status:'NOTICE_SENDING',statusReason:'The resident confirmed the email notice.'});
    return {ok:true,complaint};
  });
}
