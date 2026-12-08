'use client';
import {MapContainer,TileLayer,Polyline,Popup,CircleMarker} from 'react-leaflet';
import type {PublicComplaint,PublicRoad} from '@/lib/types';

export default function CityMap({roads,complaints}:{roads:PublicRoad[];complaints:PublicComplaint[]}){
  return <MapContainer center={[14.4426,79.9865]} zoom={13} scrollWheelZoom className="min-h-[460px]">
    <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
    {roads.map(road=><Polyline key={road.id} positions={[[road.start.lat,road.start.lng],[road.end.lat,road.end.lng]]} pathOptions={{color:new Date(road.warrantyExpiryDate)>=new Date()?'#62d6b1':'#64748b',weight:5,opacity:.8}}><Popup><b>{road.roadName}</b><br/>{road.contractor}<br/>DLP expiry: {road.warrantyExpiryDate}</Popup></Polyline>)}
    {complaints.map(complaint=>{
      const radius=complaint.status==='SOLVED'?8:10;
      const color=complaint.status==='SOLVED'?'#62d6b1':'#ffca72';
      return <CircleMarker key={complaint.id} center={[complaint.lat,complaint.lng]} radius={radius} pathOptions={{color,fillOpacity:.85}}>
        <Popup><b>{complaint.id}</b><br/>{complaint.roadName}<br/>{complaint.status==='SOLVED'?'Resolved with official evidence':'Unresolved report'}</Popup>
      </CircleMarker>;
    })}
  </MapContainer>;
}
