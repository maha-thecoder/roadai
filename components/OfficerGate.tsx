'use client';
import {useEffect,useState,type ReactNode} from 'react';
import {usePathname} from 'next/navigation';

export default function OfficerGate({children}:{children:ReactNode}){
  const path=usePathname(),[ready,setReady]=useState(false);
  useEffect(()=>{
    let live=true;
    fetch('/api/auth/session',{cache:'no-store'}).then(response=>response.json()).then(data=>{
      if(!live)return;
      if(data.authenticated)setReady(true);
      else window.location.replace(`/login?next=${encodeURIComponent(path||'/dashboard')}`);
    }).catch(()=>{if(live)window.location.replace(`/login?next=${encodeURIComponent(path||'/dashboard')}`)});
    return()=>{live=false};
  },[path]);
  if(!ready)return <main className="mx-auto grid min-h-[55vh] max-w-5xl place-items-center px-5 text-sm text-slate-400">Checking official access…</main>;
  return children;
}
