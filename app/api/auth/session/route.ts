import {NextResponse} from 'next/server';
import {officerSession} from '@/lib/auth';
export const runtime='nodejs';
export async function GET(request:Request){const session=await officerSession(request);return NextResponse.json({authenticated:!!session,email:session?.email||null},{headers:{'Cache-Control':'no-store'}});}
