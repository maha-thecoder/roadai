import {NextResponse} from 'next/server';
import {getComplaints,getRoads} from '@/lib/store';
import {haversine,nearestRoad} from '@/lib/geo';

export const runtime='nodejs';
export async function POST(request:Request){
  try{
    const {lat,lng}=await request.json();
    if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)return NextResponse.json({error:'Valid latitude and longitude are required.'},{status:400});
    const [roads,complaints]=await Promise.all([getRoads(),getComplaints()]),closest=nearestRoad({lat,lng},roads);
    let streetName='Nellore road (name unavailable)';
    try{
      const response=await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`,{headers:{'User-Agent':'RoadGuardAI-Hackathon/1.0'},signal:AbortSignal.timeout(4500)});
      if(response.ok){const data=await response.json();streetName=data.name||Object.values(data.address||{}).find((value):value is string=>typeof value==='string')||streetName;}
    }catch{}
    const roadRecord=closest&&closest.distanceMeters<150?closest.road:null,expiry=roadRecord?new Date(roadRecord.warrantyExpiryDate):null,underWarranty=!!expiry&&expiry>=new Date();
    const nearby=complaints.filter(item=>item.status!=='VERIFIED_CLOSED'&&haversine({lat,lng},{lat:item.lat,lng:item.lng})<=150).sort((a,b)=>haversine({lat,lng},{lat:a.lat,lng:a.lng})-haversine({lat,lng},{lat:b.lat,lng:b.lng}))[0]||null;
    return NextResponse.json({streetName,roadRecord,distanceMeters:closest?Math.round(closest.distanceMeters):null,underWarranty,daysRemaining:underWarranty?Math.ceil((expiry!.getTime()-Date.now())/86400000):0,nearbyDuplicate:nearby?{id:nearby.id,roadName:nearby.roadName,status:nearby.status}:null},{headers:{'Cache-Control':'no-store'}});
  }catch(error){
    console.error('[api/lookup-warranty] Failed:',error);
    return NextResponse.json({error:'Warranty lookup failed. Check the Firebase connection and try again.'},{status:500});
  }
}
