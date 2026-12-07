'use client';
import {MapContainer,TileLayer,Polyline,Popup,CircleMarker} from 'react-leaflet';
import type {Complaint,Road} from '@/lib/types';

export default function CityMap({roads,complaints}:{roads:Road[];complaints:Complaint[]}){
  return <MapContainer center={[14.4426,79.9865]} zoom={13} scrollWheelZoom className="min-h-[460px]">
    <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
    {roads.map(road=><Polyline key={road.id} positions={[[road.start.lat,road.start.lng],[road.end.lat,road.end.lng]]} pathOptions={{color:new Date(road.warrantyExpiryDate)>=new Date()?'#62d6b1':'#64748b',weight:5,opacity:.8}}><Popup><b>{road.roadName}</b><br/>{road.contractor}<br/>DLP expiry: {road.warrantyExpiryDate}</Popup></Polyline>)}
    {complaints.map(complaint=>{
      const confidence=complaint.detectionConfidence;
      const visualScore=complaint.severityScore??4;
      const radius=confidence!==undefined&&confidence!==null?Math.max(7,Math.round(7+confidence*5)):Math.max(7,visualScore);
      const color=confidence!==undefined&&confidence!==null?'#7be0bd':visualScore>=8?'#ff7777':visualScore>=5?'#ffca72':'#7be0bd';
      return <CircleMarker key={complaint.id} center={[complaint.lat,complaint.lng]} radius={radius} pathOptions={{color,fillOpacity:.85}}>
        <Popup><b>{complaint.id}</b><br/>{confidence!==undefined&&confidence!==null?`Model confidence: ${(confidence*100).toFixed(1)}%`:`Synthetic demo severity: ${visualScore}/10`}<br/>{complaint.roadName}<br/>{complaint.estLengthCm!==null&&complaint.estWidthCm!==null?`${complaint.estLengthCm} × ${complaint.estWidthCm} cm`:'Physical size: field measurement required'}<br/>{complaint.status}</Popup>
      </CircleMarker>;
    })}
  </MapContainer>;
}
