import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { Complaint, Road } from './types';
const root = process.cwd();
async function read<T>(name:string):Promise<T>{ try { return JSON.parse(await fs.readFile(path.join(root,'data',name),'utf8')) as T; } catch { return [] as T; } }
async function atomicWrite(name:string,value:unknown){ const file=path.join(root,'data',name), temp=`${file}.${process.pid}.${Date.now()}.tmp`; await fs.mkdir(path.dirname(file),{recursive:true}); await fs.writeFile(temp,JSON.stringify(value,null,2),'utf8'); await fs.rename(temp,file); }
export const getRoads=()=>read<Road[]>('govt_roads_dlp.json');
export const getComplaints=()=>read<Complaint[]>('complaints.json');
export async function saveComplaints(rows:Complaint[]){await atomicWrite('complaints.json',rows);}
export async function updateComplaint(id:string,update:Partial<Complaint>){const rows=await getComplaints(), index=rows.findIndex(r=>r.id===id); if(index<0)return null; rows[index]={...rows[index],...update}; await saveComplaints(rows); return rows[index];}
