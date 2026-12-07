import fs from 'node:fs/promises';
const verify='app/verify-repair/page.tsx';let verifySource=await fs.readFile(verify,'utf8');
verifySource=verifySource.replace('{ticket.estLengthCm} × {ticket.estWidthCm} cm',"{ticket.estLengthCm!==null&&ticket.estWidthCm!==null?\u0060${ticket.estLengthCm} × ${ticket.estWidthCm} cm\u0060:'Field measurement required'}");
verifySource=verifySource.replace('Reported size','Model candidate · physical size');
await fs.writeFile(verify,verifySource,'utf8');
