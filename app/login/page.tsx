'use client';
import {FormEvent,useState} from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
import {ShieldCheck,LoaderCircle,LockKeyhole} from 'lucide-react';
import {signInWithEmailAndPassword,signOut} from 'firebase/auth';
import {firebaseClientAuth} from '@/lib/firebase-client';

export default function LoginPage(){
  const router=useRouter(),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
  async function submit(event:FormEvent){
    event.preventDefault();setBusy(true);setError('');
    try{
      const auth=firebaseClientAuth(),credential=await signInWithEmailAndPassword(auth,email.trim(),password),idToken=await credential.user.getIdToken();
      const response=await fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken})});
      const data=await response.json();if(!response.ok)throw new Error(data.error||'Could not sign in.');
      await signOut(auth);
      const requested=new URLSearchParams(window.location.search).get('next')||'/verify-repair';
      const next=requested.startsWith('/')&&!requested.startsWith('//')?requested:'/verify-repair';
      router.replace(next);
    }catch(error){try{await signOut(firebaseClientAuth())}catch{}setError(error instanceof Error?error.message:'Could not sign in.');}
    finally{setBusy(false);}
  }
  return <main className="mx-auto grid min-h-[78vh] max-w-6xl place-items-center px-5 py-12"><div className="glass w-full max-w-md rounded-3xl p-7 md:p-9"><div className="mb-7 grid h-12 w-12 place-items-center rounded-2xl bg-mint text-ink"><ShieldCheck size={24}/></div><div className="mb-6"><div className="mb-2 text-[10px] font-bold uppercase tracking-[.2em] text-mint">Restricted staff area</div><h1 className="text-2xl font-semibold">Official sign in</h1><p className="mt-2 text-sm leading-relaxed text-slate-400">Use your verified Firebase staff account to review reports and audit completed repairs.</p></div><form onSubmit={submit} className="space-y-4"><label className="block text-xs text-slate-300">Official email<input required type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#0b1722] px-3 py-3 text-sm outline-none focus:border-mint/50"/></label><label className="block text-xs text-slate-300">Password<input required type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#0b1722] px-3 py-3 text-sm outline-none focus:border-mint/50"/></label>{error&&<p role="alert" className="rounded-lg border border-red-400/20 bg-red-400/5 p-3 text-xs text-red-200">{error}</p>}<button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-mint py-3 text-sm font-bold text-ink disabled:opacity-50">{busy?<><LoaderCircle size={16} className="animate-spin"/>Signing in…</>:<><LockKeyhole size={16}/>Sign in securely</>}</button></form><p className="mt-5 text-center text-xs text-slate-500">Citizen report submission remains available without staff sign-in.</p><Link href="/" className="mt-4 block text-center text-xs text-mint hover:underline">Return to citizen reporting</Link></div></main>;
}
