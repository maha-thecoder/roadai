import {cert,getApps,initializeApp} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore} from 'firebase-admin/firestore';
import type {ServiceAccount} from 'firebase-admin/app';

function getFirebaseApp(){
  const existing=getApps()[0];if(existing)return existing;
  const raw=process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if(!raw)throw new Error('Firebase server credentials are not configured.');
  let source:{project_id?:string;client_email?:string;private_key?:string};
  try{source=JSON.parse(raw) as typeof source;}catch{throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON must contain the service account JSON.');}
  const account:ServiceAccount={projectId:source.project_id,clientEmail:source.client_email,privateKey:source.private_key};
  if(!account.projectId||!account.clientEmail||!account.privateKey)throw new Error('Firebase service account JSON is missing project_id, client_email, or private_key.');
  return initializeApp({credential:cert(account),projectId:account.projectId});
}

export function firebaseAuth(){return getAuth(getFirebaseApp());}
export function firestore(){return getFirestore(getFirebaseApp());}
