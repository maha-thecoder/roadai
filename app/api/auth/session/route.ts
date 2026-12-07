import {NextResponse} from 'next/server';
import {hasOfficerSession} from '@/lib/auth';
export async function GET(request:Request){return NextResponse.json({authenticated:hasOfficerSession(request)},{headers:{'Cache-Control':'no-store'}});}
