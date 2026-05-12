import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { useStore } from '../lib/store';
import { Complaint, TrafficSegment } from '../types';
import { cn, formatDate } from '../lib/utils';
import { AlertCircle, CheckCircle2, Clock, MapPin, Navigation, Zap, Activity } from 'lucide-react';

// Simulated Traffic Data for Bangalore Corridors
const MOCK_TRAFFIC: TrafficSegment[] = [
  {
    id: 'tr-1',
    path: [[12.9716, 77.5946], [12.9786, 77.5986], [12.9856, 77.6026]],
    congestion: 'Heavy',
    speed: 12
  },
  {
    id: 'tr-2',
    path: [[12.9716, 77.5946], [12.9646, 77.5846], [12.9576, 77.5746]],
    congestion: 'Moderate',
    speed: 35
  },
  {
    id: 'tr-3',
    path: [[12.9916, 77.5846], [12.9986, 77.5746], [13.0056, 77.5646]],
    congestion: 'Standstill',
    speed: 4
  },
  {
    id: 'tr-4',
    path: [[12.9516, 77.6146], [12.9416, 77.6246], [12.9316, 77.6346]],
    congestion: 'Low',
    speed: 55
  }
];

// Fix for default marker icons in React-Leaflet
import 'leaflet/dist/leaflet.css';

// Custom Markers
const createIcon = (color: string) => L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: ${color}; width: 12px; height: 12px; border: 2px solid white; border-radius: 50%; box-shadow: 0 0 10px rgba(0,0,0,0.3);"></div>`,
  iconSize: [12, 12],
  iconAnchor: [6, 6]
});

const statusColors = {
  'Pending': '#FB923C',
  'Verified': '#6366F1',
  'Assigned': '#818CF8',
  'In-progress': '#A855F7',
  'Completed': '#10B981'
};

function SetViewOnClick({ coords }: { coords: [number, number] }) {
  const map = useMap();
  map.setView(coords, map.getZoom());
  return null;
}

export default function LiveMap({ complaints, alerts }: { complaints: Complaint[], alerts?: any[] }) {
  const { userLocation } = useStore();
  const [center] = React.useState<[number, number]>([12.9716, 77.5946]);
  const [showHeatmap, setShowHeatmap] = React.useState(true);
  const [showTraffic, setShowTraffic] = React.useState(false);
  const [showDecay, setShowDecay] = React.useState(false);
  const [showWaste, setShowWaste] = React.useState(false);
  const [showAccidents, setShowAccidents] = React.useState(false);

  const getTrafficColor = (congestion: TrafficSegment['congestion']) => {
    switch (congestion) {
      case 'Low': return '#22C55E';
      case 'Moderate': return '#EAB308';
      case 'Heavy': return '#F97316';
      case 'Standstill': return '#EF4444';
      default: return '#94A3B8';
    }
  };

  return (
    <div className="relative w-full h-[600px] rounded-2xl overflow-hidden shadow-2xl border border-slate-200">
      <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
        <button 
          onClick={() => setShowHeatmap(!showHeatmap)}
          className={cn(
            "px-4 py-2 rounded-full font-bold text-[10px] uppercase shadow-lg transition-all flex items-center gap-2",
            showHeatmap ? "bg-rose-500 text-white" : "bg-white text-slate-900"
          )}
        >
          <Activity size={14} />
          {showHeatmap ? 'Hide Risk Heatmap' : 'Show Risk Heatmap'}
        </button>
        <button 
          onClick={() => setShowTraffic(!showTraffic)}
          className={cn(
            "px-4 py-2 rounded-full font-bold text-[10px] uppercase shadow-lg transition-all flex items-center gap-2",
            showTraffic ? "bg-civic-blue text-white" : "bg-white text-slate-900"
          )}
        >
          <Zap size={14} className={showTraffic ? "animate-pulse" : ""} />
          {showTraffic ? 'Live Traffic On' : 'Show Live Traffic'}
        </button>
        <button 
          onClick={() => setShowDecay(!showDecay)}
          className={cn(
            "px-4 py-2 rounded-full font-bold text-[10px] uppercase shadow-lg transition-all flex items-center gap-2",
            showDecay ? "bg-amber-600 text-white" : "bg-white text-slate-900"
          )}
        >
          <AlertCircle size={14} />
          {showDecay ? 'Decay Alerts On' : 'Infra Decay'}
        </button>
        <button 
          onClick={() => setShowWaste(!showWaste)}
          className={cn(
            "px-4 py-2 rounded-full font-bold text-[10px] uppercase shadow-lg transition-all flex items-center gap-2",
            showWaste ? "bg-emerald-600 text-white" : "bg-white text-slate-900"
          )}
        >
          <Navigation size={14} />
          {showWaste ? 'Waste Forecast On' : 'Waste Overflow'}
        </button>
        <button 
          onClick={() => setShowAccidents(!showAccidents)}
          className={cn(
            "px-4 py-2 rounded-full font-bold text-[10px] uppercase shadow-lg transition-all flex items-center gap-2",
            showAccidents ? "bg-purple-600 text-white" : "bg-white text-slate-900"
          )}
        >
          <MapPin size={14} />
          {showAccidents ? 'Accident Risks On' : 'Accident Spots'}
        </button>
      </div>

      <div className="absolute bottom-6 left-6 z-[1000] glass-card p-5 rounded-[1.5rem] max-w-xs pointer-events-none">
        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-3">Live Status Legend</h4>
        <div className="grid grid-cols-2 gap-x-6 gap-y-2">
          {Object.entries(statusColors).map(([status, color]) => (
            <div key={status} className="flex items-center gap-2.5">
              <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: color }} />
              <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300">{status}</span>
            </div>
          ))}
        </div>
      </div>

      <MapContainer center={center} zoom={13} scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* User Live Location */}
        {userLocation && (
          <>
            <Circle 
              center={[userLocation.lat, userLocation.lng]} 
              radius={userLocation.accuracy || 20} 
              pathOptions={{ fillColor: '#3b82f6', color: '#3b82f6', fillOpacity: 0.15, weight: 1 }} 
            />
            <Marker 
              position={[userLocation.lat, userLocation.lng]}
              icon={L.divIcon({
                className: 'user-location-marker',
                html: `<div class="relative w-4 h-4">
                  <div class="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-40"></div>
                  <div class="relative w-4 h-4 bg-blue-600 border-2 border-white rounded-full shadow-lg"></div>
                </div>`,
                iconSize: [16, 16],
                iconAnchor: [8, 8]
              })}
            >
              <Popup>
                <div className="text-[10px] font-bold">You are here</div>
              </Popup>
            </Marker>
          </>
        )}
        
        {/* Risk Heatmap Simulation */}
        {showHeatmap && (
          <>
            <Circle 
              center={[12.9716, 77.5946]} 
              radius={1000} 
              pathOptions={{ fillColor: 'red', color: 'transparent', fillOpacity: 0.1 }} 
            />
            <Circle 
              center={[12.9856, 77.5816]} 
              radius={800} 
              pathOptions={{ fillColor: 'orange', color: 'transparent', fillOpacity: 0.15 }} 
            />
          </>
        )}

        {/* Infrastructure Decay Predictions */}
        {showDecay && (
          <>
            <Circle 
              center={[12.9616, 77.5846]} 
              radius={300} 
              pathOptions={{ fillColor: '#B45309', color: '#B45309', fillOpacity: 0.3, weight: 1 }} 
            >
              <Popup>
                <div className="p-2">
                  <p className="text-[10px] font-black uppercase text-amber-700 mb-1">Decay Prediction</p>
                  <p className="text-xs font-bold">Structural Weakness: Central Bridge Pillar</p>
                  <p className="text-[9px] text-slate-500 mt-2 italic">Confidence: 84% based on sensor telemetry</p>
                </div>
              </Popup>
            </Circle>
            <Circle 
              center={[12.9816, 77.6146]} 
              radius={250} 
              pathOptions={{ fillColor: '#B45309', color: '#B45309', fillOpacity: 0.3, weight: 1 }} 
            >
              <Popup>
                <div className="p-2">
                  <p className="text-[10px] font-black uppercase text-amber-700 mb-1">Decay Prediction</p>
                  <p className="text-xs font-bold">Surface Erosion: MG Road Sector 4</p>
                  <p className="text-[9px] text-slate-500 mt-2 italic">Scheduled Repair: Next 48 hrs</p>
                </div>
              </Popup>
            </Circle>
          </>
        )}

        {/* Waste Bin Overflow Predictions */}
        {showWaste && (
          <>
            <Marker 
              position={[12.9756, 77.6046]}
              icon={L.divIcon({
                className: 'waste-prediction-marker',
                html: `<div class="relative w-6 h-6 flex items-center justify-center">
                  <div class="absolute inset-0 bg-emerald-500 rounded-full animate-ping opacity-20"></div>
                  <div class="relative w-5 h-5 bg-emerald-600 border-2 border-white rounded-lg shadow-lg flex items-center justify-center text-white font-black text-[8px]">92%</div>
                </div>`,
                iconSize: [24, 24],
                iconAnchor: [12, 12]
              })}
            >
              <Popup>
                <div className="p-2">
                  <p className="text-[10px] font-black uppercase text-emerald-600 mb-1">Fill Forecast</p>
                  <p className="text-xs font-bold">Bin Overflow Imminent: Cubbon Park North</p>
                  <p className="text-[9px] text-slate-500 mt-2">Current Fill: 92% | Expected Overflow: 45 mins</p>
                </div>
              </Popup>
            </Marker>
          </>
        )}

        {/* Accident Hotspots */}
        {showAccidents && (
          <>
            <Circle 
              center={[12.9816, 77.5946]} 
              radius={400} 
              pathOptions={{ fillColor: '#7C3AED', color: '#7C3AED', fillOpacity: 0.25, weight: 2 }} 
            >
              <Popup>
                <div className="p-2">
                  <p className="text-[10px] font-black uppercase text-purple-600 mb-1">Risk Hotspot</p>
                  <p className="text-xs font-bold">Historical Accident Zone: Richmond Circle</p>
                  <p className="text-[9px] text-slate-500 mt-2">Preventative suggestion: Extra lighting recommended</p>
                </div>
              </Popup>
            </Circle>
          </>
        )}
        
        {/* Real-time Traffic Simulation */}
        {showTraffic && MOCK_TRAFFIC.map((traffic) => (
          <Polyline 
            key={traffic.id}
            positions={traffic.path}
            pathOptions={{ 
              color: getTrafficColor(traffic.congestion), 
              weight: 5, 
              opacity: 0.8,
              lineCap: 'round',
              lineJoin: 'round'
            }}
          >
            <Popup>
              <div className="p-2 min-w-[120px]">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Flow Status</span>
                  <Activity size={12} className="text-slate-400" />
                </div>
                <div className="text-sm font-bold flex items-center gap-2" style={{ color: getTrafficColor(traffic.congestion) }}>
                  <Zap size={14} className="animate-pulse" />
                  {traffic.congestion}
                </div>
                <div className="mt-2 text-[10px] font-medium text-slate-500">
                  Avg Speed: <span className="font-black text-slate-900">{traffic.speed} km/h</span>
                </div>
              </div>
            </Popup>
          </Polyline>
        ))}

        {/* Complaints Markers */}
        {complaints.map((c) => (
          <Marker 
            key={c.id} 
            position={[c.location.lat, c.location.lng]}
            icon={createIcon(statusColors[c.status])}
          >
            <Popup className="rounded-xl overflow-hidden">
              <div className="w-48 p-1">
                <div className="flex items-center justify-between mb-2">
                  <span className={cn(
                    "text-[8px] px-2 py-0.5 rounded-full font-bold uppercase text-white shadow-sm",
                    c.severity === 'High' ? 'bg-rose-500' : 'bg-orange-400'
                  )}>
                    {c.severity} Severity
                  </span>
                  <span className="text-[9px] font-mono text-slate-400">#{c.id}</span>
                </div>
                {c.imageUrl && (
                  <img src={c.imageUrl} className="w-full h-24 object-cover rounded-lg mb-2" referrerPolicy="no-referrer" />
                )}
                <h4 className="font-bold text-sm mb-1">{c.type}</h4>
                <p className="text-[10px] text-slate-500 mb-2 truncate">{c.location.address}</p>
                <div className="flex items-center justify-between border-t pt-2 mt-2">
                  <div className="flex items-center gap-1 text-[10px] font-bold text-civic-blue">
                    <Clock size={12} />
                    {c.status}
                  </div>
                  <button className="text-[10px] font-bold text-blue-600 hover:underline">Details &rarr;</button>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Alerts Markers */}
        {alerts?.map((a) => (
          <Marker 
            key={a.id} 
            position={[a.location.lat, a.location.lng]}
            icon={createIcon('#10b981')}
          >
            <Popup>
              <div className="p-2">
                <p className="font-bold text-xs uppercase text-emerald-600 mb-1">Prediction</p>
                <p className="text-xs font-bold">{a.message}</p>
                <p className="text-[10px] text-slate-500 mt-1">Expected: {a.eta}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
