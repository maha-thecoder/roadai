'use client';

import {LoaderCircle,Mail,Send,ShieldCheck,X} from 'lucide-react';

export type EmailNoticePreview={recipient:string|null;subject:string;body:string;available:boolean;reason:string};

export default function EmailNoticeModal({preview,open,sending,error,onClose,onSend}:{preview:EmailNoticePreview|null;open:boolean;sending:boolean;error:string;onClose:()=>void;onSend:()=>void}){
  if(!open||!preview)return null;
  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
    <section role="dialog" aria-modal="true" aria-labelledby="notice-review-title" className="glass max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-mint/20 bg-[#0d1b27] p-5 shadow-2xl md:p-6">
      <header className="flex items-start justify-between gap-4">
        <div className="flex gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-mint/10 text-mint"><Mail size={19}/></div><div><span className="text-[9px] font-bold uppercase tracking-[.2em] text-mint">Email confirmation</span><h2 id="notice-review-title" className="mt-1 text-lg font-semibold">Review before sending</h2><p className="mt-1 text-xs text-slate-400">Check the recipient and message. Nothing sends until you confirm.</p></div></div>
        <button onClick={onClose} aria-label="Close email preview" className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"><X size={17}/></button>
      </header>
      <div className="mt-5 space-y-3">
        <div className="rounded-xl border border-white/10 bg-white/[.03] p-3"><span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">To</span><p className="mt-1 break-all text-sm text-slate-100">{preview.recipient||'Recipient is not configured'}</p></div>
        <div className="rounded-xl border border-white/10 bg-white/[.03] p-3"><span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Subject</span><p className="mt-1 text-sm text-slate-100">{preview.subject}</p></div>
        <div className="rounded-xl border border-white/10 bg-white/[.03] p-3"><span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Message</span><pre className="mt-2 whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-slate-300">{preview.body}</pre></div>
      </div>
      <div className="mt-4 flex gap-2 rounded-lg border border-white/5 bg-white/[.025] p-3 text-[10px] leading-relaxed text-slate-400"><ShieldCheck size={14} className="mt-0.5 shrink-0 text-mint"/><span>The AI result is a pothole candidate only. This email requests field review and does not authorize repair.</span></div>
      {!preview.available&&preview.reason&&<p className="mt-3 rounded-lg border border-amber/20 bg-amber/5 p-3 text-xs text-amber-200">{preview.reason}</p>}
      {error&&<p role="alert" className="mt-3 rounded-lg border border-red-400/20 bg-red-400/5 p-3 text-xs text-red-200">{error}</p>}
      <footer className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button onClick={onClose} className="rounded-xl border border-white/10 px-4 py-3 text-xs font-semibold text-slate-300 hover:bg-white/5">{preview.available?'Not now':'Close'}</button>
        <button onClick={onSend} disabled={!preview.available||sending} className="flex items-center justify-center gap-2 rounded-xl bg-mint px-4 py-3 text-xs font-bold text-ink disabled:cursor-not-allowed disabled:opacity-40">{sending?<><LoaderCircle size={15} className="animate-spin"/>Sending…</>:<><Send size={14}/>Send email</>}</button>
      </footer>
    </section>
  </div>;
}
