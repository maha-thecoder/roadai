'use client';
import {useState} from 'react';
import {LogOut} from 'lucide-react';
import {signOut} from 'firebase/auth';
import {firebaseClientAuth} from '@/lib/firebase-client';
export default function OfficerSignOut(){
  const [busy,setBusy]=useState(false);
  async function logout(){setBusy(true);await fetch('/api/auth/logout',{method:'POST'});try{await signOut(firebaseClientAuth())}catch{}window.location.assign('/login');}
  return <button onClick={logout} disabled={busy} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:border-mint/40"><LogOut size={14}/>{busy?'Signing out…':'Sign out'}</button>;
}
