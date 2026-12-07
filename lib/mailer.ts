import nodemailer from 'nodemailer';
export async function sendNotice(subject:string,html:string){
  const {SMTP_HOST,SMTP_PORT,SMTP_USER,SMTP_PASS,DEMO_CONTRACTOR_EMAIL}=process.env;
  if(!SMTP_HOST||!SMTP_PORT||!SMTP_USER||!SMTP_PASS||!DEMO_CONTRACTOR_EMAIL)throw new Error('Email is not configured. Set all SMTP values and DEMO_CONTRACTOR_EMAIL in .env.local.');
  const port=Number(SMTP_PORT);
  if(!Number.isInteger(port)||port<1||port>65535)throw new Error('SMTP_PORT must be a valid port number.');
  const transport=nodemailer.createTransport({host:SMTP_HOST,port,secure:port===465,auth:{user:SMTP_USER,pass:SMTP_PASS},connectionTimeout:10000,greetingTimeout:10000,socketTimeout:20000});
  try{await transport.sendMail({from:SMTP_USER,to:DEMO_CONTRACTOR_EMAIL,subject,html});}
  finally{transport.close();}
  return {sent:true,recipient:DEMO_CONTRACTOR_EMAIL};
}
