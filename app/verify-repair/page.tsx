'use client';
import {useEffect,useMemo,useState,type ChangeEvent} from 'react';
import Link from 'next/link';
import {CheckCircle2,Upload,ShieldCheck,LoaderCircle,TriangleAlert,ArrowLeft,Image as ImageIcon} from 'lucide-react';
import type {Complaint} from '@/lib/types';
import {makeComparisonImage,parsePuterJson,puterChat} from '@/lib/puter-client';
import OfficerGate from '@/components/OfficerGate';
import OfficerSignOut from '@/components/OfficerSignOut';

export default function VerifyRepair(){return <OfficerGate><RepairAudit/></OfficerGate>}
function RepairAudit(){
  const [items,setItems]=useState<Complaint[]>([]),[selected,setSelected]=useState(''),[file,setFile]=useState<File|null>(null),[preview,setPreview]=useState(''),[busy,setBusy]=useState(false),[decisionBusy,setDecisionBusy]=useState(false),[result,setResult]=useState<any>(null),[fieldNote,setFieldNote]=useState(''),[error,setError]=useState('');
  const ticket=items.find(item=>item.id===selected);
  const eligible=useMemo(()=>items.filter(item=>item.status!=='VERIFIED_CLOSED'&&item.status!=='REJECTED_FRAUDULENT_OR_INCOMPLETE'),[items]);
  async function refresh(){const response=await fetch('/api/complaints',{cache:'no-store'}),data=await response.json();if(!response.ok)throw new Error(data.error||'Could not load reports.');setItems(data.complaints)}
  useEffect(()=>{void refresh().catch(e=>setError(e.message||'Could not load reports.'))},[]);
  function chooseFile(event:ChangeEvent<HTMLInputElement>){const next=event.target.files?.[0]||null;setFile(next);setResult(null);setError('');if(preview)URL.revokeObjectURL(preview);setPreview(next?URL.createObjectURL(next):'')}
  useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview)},[preview]);
  async function submitProof(){
    if(!ticket||!file)return;
    setBusy(true);setError('');setResult(null);
    try{
      if(!ticket.photoDataUrl)throw new Error('This report has no original photo to compare.');
      if(file.size>8*1024*1024)throw new Error('Choose an after photo under 8 MB.');
      const comparison=await makeComparisonImage(ticket.photoDataUrl,file);
      const raw=await puterChat('Compare the before and after road photos. Decide whether they show the same road location and whether the reported pothole appears fully repaired. Be conservative. Return only JSON {"approved":boolean,"reason":"short explanation"}. This is an advisory recommendation for an officer, not a final decision.',comparison);
      const verdict=parsePuterJson<{approved:boolean;reason:string}>(raw);
      if(typeof verdict.approved!=='boolean'||typeof verdict.reason!=='string')throw new Error('Could not read the image review recommendation.');
      const afterPhotoDataUrl=await toDataUrl(file);
      const response=await fetch('/api/verify-repair',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({complaintId:selected,approved:verdict.approved,reason:verdict.reason,afterPhotoDataUrl})}),data=await response.json();
      if(!response.ok)throw new Error(data.error||'Could not save the repair photo.');
      setResult({recommendation:data.recommendation,reason:data.reason,submitted:true});await refresh();
    }catch(e){setError(e instanceof Error?e.message:'Repair photo review failed.')}finally{setBusy(false)}
  }
  async function decide(resolved:boolean){
    if(!ticket)return;
    const note=fieldNote.trim();if(!note){setError('Add a short field-review note before saving the final decision.');return}
    setDecisionBusy(true);setError('');
    try{const response=await fetch('/api/repair-decision',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({complaintId:ticket.id,resolved,reason:note})}),data=await response.json();if(!response.ok)throw new Error(data.error||'Could not save the decision.');setResult({resolved:data.complaint.status==='VERIFIED_CLOSED',final:true});setFieldNote('');await refresh()}catch(e){setError(e instanceof Error?e.message:'Could not save the decision.')}finally{setDecisionBusy(false)}
  }
  return <main className="mx-auto max-w-[1220px] px-5 py-8"><div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><Link href="/dashboard" className="mb-4 inline-flex items-center gap-2 text-xs text-slate-400 hover:text-mint"><ArrowLeft size={14}/>Dashboard</Link><div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.2em] text-mint"><ShieldCheck size={14}/>Authorized road officer</div><h1 className="text-3xl font-semibold">Repair <span className="text-mint">audit</span></h1><p className="mt-2 max-w-2xl text-sm text-slate-400">Upload completion evidence. The image review is advisory; an authorized official records the final resolved or unresolved decision.</p></div><OfficerSignOut/></div>
    {error&&<div role="alert" className="mb-4 rounded-lg border border-red-400/20 bg-red-400/5 p-3 text-xs text-red-200">{error}</div>}
    <div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]"><section className="glass rounded-2xl p-5"><label className="mb-2 block text-xs font-semibold">Select an unresolved road report</label><select value={selected} onChange={e=>{setSelected(e.target.value);setResult(null);setError('')}} className="w-full rounded-lg border border-white/10 bg-[#0b1722] p-3 text-xs outline-none focus:border-mint/40"><option value="">Choose a report…</option>{eligible.map(item=><option value={item.id} key={item.id}>{item.id} · {item.roadName} · {item.status.replaceAll('_',' ')}</option>)}</select>
      {ticket&&<div className="mt-4 rounded-xl border border-white/5 bg-white/[.025] p-4"><div className="mb-3 flex items-center gap-2 text-xs font-semibold"><MapPinIcon/>{ticket.roadName}</div><div className="grid grid-cols-2 gap-3 text-[10px] text-slate-500"><span>Report<b className="mt-1 block text-slate-200">{ticket.id}</b></span><span>Current status<b className="mt-1 block text-slate-200">{ticket.status.replaceAll('_',' ')}</b></span><span>Warranty<b className="mt-1 block text-slate-200">{ticket.warrantyActive?'Active match':'Needs verification'}</b></span><span>Reported<b className="mt-1 block text-slate-200">{new Date(ticket.createdAt).toLocaleDateString()}</b></span></div></div>}
      <label className="mb-2 mt-5 block text-xs font-semibold">Official after-repair photo</label><label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-600 bg-[#0b1722] p-8 text-xs text-slate-400 hover:border-mint/50"><Upload size={16} className="text-mint"/>{file?file.name:'Upload proof photo'}<input className="hidden" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={chooseFile}/></label><p className="mt-2 text-[10px] leading-relaxed text-slate-500">Use a photo of the completed road work. The image is saved with this report for the dashboard audit record.</p>
      <button onClick={()=>void submitProof()} disabled={!ticket||!file||busy||ticket.status==='REPAIR_PROOF_SUBMITTED'} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-mint py-3 text-sm font-bold text-ink disabled:opacity-40">{busy?<><LoaderCircle size={16} className="animate-spin"/>Reviewing images…</>:<>{ticket?.status==='REPAIR_PROOF_SUBMITTED'?'Proof submitted':'Upload proof & request image review'} <CheckCircle2 size={16}/></>}</button>
      {ticket?.status==='REPAIR_PROOF_SUBMITTED'&&<div className="mt-5 rounded-xl border border-mint/15 bg-mint/5 p-4"><div className="flex items-center gap-2 text-xs font-semibold text-mint"><ImageIcon size={15}/>Proof submitted · officer decision required</div><p className="mt-2 text-xs text-slate-300">Image review: {ticket.repairRecommendation?'repair appears complete':'repair needs a closer field check'}</p><p className="mt-1 text-[11px] leading-relaxed text-slate-400">{ticket.repairReason}</p><label className="mb-2 mt-4 block text-xs font-medium">Field review note</label><textarea value={fieldNote} onChange={e=>setFieldNote(e.target.value)} rows={3} placeholder="Record what you verified at the site…" className="w-full rounded-lg border border-white/10 bg-[#0b1722] p-3 text-xs outline-none focus:border-mint/40"/><div className="mt-3 grid gap-2 sm:grid-cols-2"><button disabled={decisionBusy} onClick={()=>void decide(true)} className="rounded-lg bg-mint px-3 py-3 text-xs font-bold text-ink disabled:opacity-50">{decisionBusy?'Saving…':'Confirm resolved'}</button><button disabled={decisionBusy} onClick={()=>void decide(false)} className="rounded-lg border border-amber/20 px-3 py-3 text-xs font-semibold text-amber disabled:opacity-50">Keep unresolved</button></div></div>}
      {result?.final&&<div role="status" className="mt-4 flex items-center gap-2 rounded-lg border border-mint/20 bg-mint/5 p-3 text-xs text-mint"><CheckCircle2 size={15}/>{result.resolved?'Report marked resolved.':'Report remains unresolved.'}</div>}
      {result?.submitted&&<div role="status" className="mt-4 rounded-lg border border-white/10 bg-white/5 p-3 text-xs text-slate-300">Proof saved. The image review is a recommendation; record your field decision below.</div>}
    </section>
    <section className="glass rounded-2xl p-5"><div className="mb-3 flex items-center justify-between"><div><h2 className="font-semibold">Before and after evidence</h2><p className="mt-1 text-xs text-slate-500">Citizen report beside official repair proof</p></div><span className="text-[9px] uppercase tracking-wider text-slate-600">Staff audit record</span></div><div className="grid min-h-[380px] gap-3 sm:grid-cols-2"><Evidence title="Original report" src={ticket?.photoDataUrl}/><Evidence title="Official repair proof" src={preview||ticket?.afterPhotoDataUrl}/></div>{ticket?.repairReason&&<p className="mt-3 rounded-lg bg-white/[.025] p-3 text-xs leading-relaxed text-slate-400">Image review note: {ticket.repairReason}</p>}<div className="mt-4 flex gap-2 rounded-lg border border-amber/10 bg-amber/5 p-3 text-[10px] leading-relaxed text-amber/80"><TriangleAlert size={14} className="shrink-0"/>The image review supports the audit. The authorized official makes and records the final status decision.</div></section></div></main>;
}
function Evidence({title,src}:{title:string;src?:string}){return <div className="flex min-h-[300px] flex-col rounded-xl border border-white/5 bg-[#0b1722] p-3"><span className="mb-2 text-[9px] font-bold uppercase tracking-widest text-slate-500">{title}</span>{src?<img className="min-h-0 flex-1 rounded-lg object-contain" src={src} alt={title}/>:<div className="grid flex-1 place-items-center text-xs text-slate-600">Select a report and upload the official photo</div>}</div>}
function MapPinIcon(){return <ShieldCheck size={15} className="text-mint"/>}
async function toDataUrl(file:File){return new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=reject;reader.readAsDataURL(file)})}
