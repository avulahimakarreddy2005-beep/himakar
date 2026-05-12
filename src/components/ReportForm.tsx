import React from 'react';
import { Camera, Mic, MicOff, Upload, MapPin, Loader2, X, CheckCircle, ShieldAlert, Cpu, Navigation, LocateFixed, Clock, Hash, Activity, ShieldCheck as ShieldIcon, Trash2, Droplets, Waves, Construction, HelpCircle, Trash } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import { APIProvider, useMapsLibrary, useApiIsLoaded } from '@vis.gl/react-google-maps';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useStore } from '../lib/store';
import { simulateAiDetection } from '../lib/mockAi';
import { classifyComplaint } from '../lib/aiService';
import { cn } from '../lib/utils';
import { ComplaintType, Complaint } from '../types';

// Custom Marker for Precise Pinpointing
const pickerIcon = L.divIcon({
  className: 'custom-picker-icon',
  html: `<div class="w-8 h-8 flex items-center justify-center">
    <div class="w-3 h-3 bg-bright-coral rounded-full border-2 border-white shadow-lg animate-pulse"></div>
    <div class="absolute inset-0 bg-bright-coral/20 rounded-full animate-ping"></div>
  </div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16]
});

function MapEvents({ onLocationSelect }: { onLocationSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function PanToLocation({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  React.useEffect(() => {
    map.panTo([lat, lng]);
  }, [lat, lng, map]);
  return null;
}

function StreetView({ lat, lng }: { lat: number; lng: number }) {
  const streetViewLib = useMapsLibrary('streetView');
  const containerRef = React.useRef<HTMLDivElement>(null);
  const panoramaRef = React.useRef<google.maps.StreetViewPanorama | null>(null);

  React.useEffect(() => {
    if (!streetViewLib || !containerRef.current) return;

    if (!panoramaRef.current) {
      panoramaRef.current = new streetViewLib.StreetViewPanorama(containerRef.current, {
        position: { lat, lng },
        pov: { heading: 0, pitch: 0 },
        zoom: 1,
        disableDefaultUI: true
      });
    } else {
      panoramaRef.current.setPosition({ lat, lng });
    }
  }, [streetViewLib, lat, lng]);

  return <div ref={containerRef} className="w-full h-full" />;
}

export default function ReportForm({ onComplete }: { onComplete: (id: string) => void }) {
  const { addComplaint, currentUser, isAuthenticated, userLocation, complaints } = useStore();
  const [step, setStep] = React.useState<'category' | 'initial' | 'camera' | 'analyzing' | 'details' | 'success'>('category');
  const [selectedType, setSelectedType] = React.useState<ComplaintType>('Other');
  const [selectedSeverity, setSelectedSeverity] = React.useState<'Low' | 'Medium' | 'High'>('Medium');
  const [submittedId, setSubmittedId] = React.useState<string | null>(null);
  const [image, setImage] = React.useState<string | null>(null);
  const [isRecording, setIsRecording] = React.useState(false);
  const [aiData, setAiData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(false);
  const [description, setDescription] = React.useState('');
  const [classifiedCategory, setClassifiedCategory] = React.useState<string | null>(null);
  const [location, setLocation] = React.useState<{ lat: number; lng: number; address: string; accuracy: number | null }>({
    lat: 12.9716,
    lng: 77.5946,
    address: 'Residency Road, Bangalore',
    accuracy: null
  });
  const [isAdjustingLocation, setIsAdjustingLocation] = React.useState(false);
  const [isLiveMapping, setIsLiveMapping] = React.useState(true);
  const [showStreetView, setShowStreetView] = React.useState(false);

  const [isDragging, setIsDragging] = React.useState(false);

  const API_KEY = process.env.GOOGLE_MAPS_PLATFORM_KEY || '';
  const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

  // Find the submitted complaint to show blockchain logs
  const submittedComplaint = React.useMemo(() => 
    complaints.find(c => c.id === submittedId), 
    [complaints, submittedId]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const data = reader.result as string;
        setImage(data);
        await triggerAnalysis(data);
      };
      reader.readAsDataURL(file);
    }
  };

  const isCitizen = currentUser?.role === 'Citizen' || !currentUser;

  const issueCategories: { type: ComplaintType, label: string, icon: any }[] = [
    { type: 'Pothole', label: 'Pothole', icon: Construction },
    { type: 'Damaged Road', label: 'Road Damage', icon: Activity },
    { type: 'Drainage', label: 'Drainage', icon: Droplets },
    { type: 'Overflow Drain', label: 'Clogged Drain', icon: Waves },
    { type: 'Dustbins', label: 'Missing Bin', icon: Trash2 },
    { type: 'Overflowing Dustbin', label: 'Waste Overflow', icon: Trash },
    { type: 'Other', label: 'Other Issue', icon: HelpCircle },
  ];

  // Sync with Live GPS Tracking
  React.useEffect(() => {
    if (isLiveMapping && userLocation) {
      setLocation(prev => ({
        ...prev,
        lat: userLocation.lat,
        lng: userLocation.lng,
        accuracy: userLocation.accuracy
      }));
      
      // Occasionally simulate address refresh if location moved significantly
      // (Simplified simulation here)
    }
  }, [userLocation, isLiveMapping]);

  // Initial location fetch
  React.useEffect(() => {
    if (!userLocation && "geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          address: 'Fetching address...',
          accuracy: position.coords.accuracy
        });
        
        // Reverse geocoding simulation
        setTimeout(() => {
          setLocation(prev => ({ ...prev, address: 'Residency Road, Bangalore' }));
        }, 1500);
      }, (error) => {
        console.error("Error getting location:", error);
      }, {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0
      });
    }
  }, []);

  // Debounced auto-classification
  React.useEffect(() => {
    const text = description;
    if (text.length > 20) {
      const timer = setTimeout(() => {
        classifyComplaint(text).then(setClassifiedCategory);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [description]);

  if (!isAuthenticated) {
    return (
      <div className="max-w-xl mx-auto bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[2.5rem] p-12 text-center text-white">
        <ShieldAlert size={64} className="mx-auto mb-6 text-bright-coral" />
        <h2 className="text-3xl font-black mb-4">Authentication Required</h2>
        <p className="text-white/60 mb-8 font-medium">Please log in to submit civic reports and earn contribution points.</p>
        <div className="bg-white/5 border border-white/10 p-6 rounded-3xl text-sm italic opacity-60">
           "Your identity ensures the integrity of the civic ledger."
        </div>
      </div>
    );
  }

  const triggerAnalysis = async (data: string) => {
    setStep('analyzing');
    const result = await simulateAiDetection(data);
    setAiData({
      ...result,
      type: selectedType,
      severity: selectedSeverity
    });
    setStep('details');
  };

  const handleCapture = async () => {
    const defaultImg = 'https://picsum.photos/seed/pothole/800/600';
    setImage(defaultImg);
    await triggerAnalysis(defaultImg);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const data = reader.result as string;
        setImage(data);
        await triggerAnalysis(data);
      };
      reader.readAsDataURL(file);
    }
  };

  const recognitionRef = React.useRef<any>(null);

  React.useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        if (finalTranscript) {
          setDescription(prev => (prev ? `${prev} ${finalTranscript}` : finalTranscript));
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    if (!isRecording) {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.error('Failed to start recognition:', err);
      }
    } else {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    const finalDescription = description;
    const category = await classifyComplaint(finalDescription);
    
    try {
      const complaintId = await addComplaint({
        type: selectedType,
        description: finalDescription,
        imageUrl: image || undefined,
        severity: selectedSeverity,
        aiMetadata: { 
          ...aiData, 
          classifiedCategory: category || selectedType,
          userSelectedType: selectedType,
          userSelectedSeverity: selectedSeverity
        },
        location: { lat: location.lat, lng: location.lng, address: location.address }
      });
      setSubmittedId(complaintId);
      setStep('success');
    } catch (error) {
      console.error("Submission failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={cn(
      "max-w-xl mx-auto rounded-[2.5rem] shadow-premium overflow-hidden border",
      isCitizen 
        ? "bg-white/10 backdrop-blur-2xl border-white/20" 
        : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
    )}>
      <AnimatePresence mode="wait">
        {step === 'category' && (
          <motion.div 
            key="category"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="p-8"
          >
            <div className="mb-8">
              <h2 className={cn("text-3xl font-display font-bold tracking-tight mb-2", isCitizen ? "text-white" : "text-slate-900 dark:text-white")}>
                Identify Issue
              </h2>
              <p className={cn("text-sm font-medium", isCitizen ? "text-white/60" : "text-slate-500")}>
                Select the category that best describes the anomaly.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-8">
              {issueCategories.map((cat) => (
                <button
                  key={cat.type}
                  onClick={() => setSelectedType(cat.type)}
                  className={cn(
                    "flex items-center gap-3 p-4 rounded-3xl border-2 transition-all active:scale-95",
                    selectedType === cat.type
                      ? (isCitizen ? "bg-white text-vibrant-teal border-white shadow-lg" : "bg-civic-blue text-white border-civic-blue shadow-lg")
                      : (isCitizen ? "bg-white/5 border-white/10 text-white/60" : "bg-slate-50 dark:bg-white/5 border-transparent text-slate-500")
                  )}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                    selectedType === cat.type ? "bg-bright-coral/10 text-bright-coral" : "bg-black/10"
                  )}>
                    <cat.icon size={20} />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-left leading-tight">{cat.label}</span>
                </button>
              ))}
            </div>

            <div className="mb-10">
              <h3 className={cn("text-[10px] font-black uppercase tracking-[0.2em] mb-4 opacity-60", isCitizen ? "text-white" : "text-slate-500")}>
                Observed Severity
              </h3>
              <div className="grid grid-cols-3 gap-3">
                {(['Low', 'Medium', 'High'] as const).map((sev) => (
                  <button
                    key={sev}
                    onClick={() => setSelectedSeverity(sev)}
                    className={cn(
                      "py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] border-2 transition-all",
                      selectedSeverity === sev
                        ? (sev === 'High' ? "bg-rose-500 text-white border-rose-500" : (isCitizen ? "bg-white text-vibrant-teal border-white shadow-lg" : "bg-civic-blue text-white border-civic-blue shadow-lg"))
                        : (isCitizen ? "bg-white/5 border-white/10 text-white/60" : "bg-slate-50 dark:bg-white/5 border-transparent text-slate-500")
                    )}
                  >
                    {sev}
                  </button>
                ))}
              </div>
            </div>

            <button 
              onClick={() => setStep('initial')}
              className={cn(
                "w-full py-5 rounded-[1.5rem] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 transition-all active:scale-95 shadow-xl",
                isCitizen ? "bg-bright-coral text-white shadow-bright-coral/30" : "bg-civic-blue text-white"
              )}
            >
              Continue to Capture
              <Navigation size={18} />
            </button>
          </motion.div>
        )}

        {step === 'initial' && (
          <motion.div 
            key="initial"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="p-8"
          >
            <div className="flex items-center justify-between mb-8">
              <button 
                onClick={() => setStep('category')}
                className={cn(
                  "flex items-center gap-2 text-[10px] font-black uppercase tracking-widest opacity-60 hover:opacity-100 transition-opacity",
                  isCitizen ? "text-white" : "text-slate-900 dark:text-white"
                )}
              >
                <X size={14} /> 
                Change Category
              </button>
            </div>
            
            <div 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={cn(
                "group relative border-2 border-dashed rounded-[3rem] p-10 transition-all duration-300 overflow-hidden text-center",
                isDragging 
                  ? (isCitizen ? "border-electric-yellow bg-white/10" : "border-civic-blue bg-civic-blue/5") 
                  : (isCitizen ? "border-white/20 hover:border-white/40 hover:bg-white/5" : "border-slate-200 dark:border-white/10 hover:border-civic-blue/30 hover:bg-slate-50 dark:hover:bg-white/5")
              )}
            >
              <label className="flex flex-col items-center cursor-pointer w-full">
                <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                
                <div className={cn(
                  "w-20 h-20 rounded-[2rem] flex items-center justify-center mb-6 shadow-2xl transition-transform group-hover:scale-110 duration-500",
                  isCitizen ? "bg-electric-yellow text-vibrant-teal" : "bg-civic-blue text-white"
                )}>
                  <Camera size={32} />
                </div>

                <h2 className={cn(
                  "text-2xl font-display font-bold mb-2 tracking-tight",
                  isCitizen ? "text-white" : "text-slate-900 dark:text-white"
                )}>
                  {isCitizen ? "Found a road issue?" : "Field Investigation"}
                </h2>
                
                <p className={cn(
                  "text-sm font-medium mb-8 max-w-[200px] leading-relaxed mx-auto",
                  isCitizen ? "text-white/60" : "text-slate-500"
                )}>
                  Drag & Drop a photo here, or click to browse files
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <div className={cn(
                    "px-6 py-3 rounded-2xl flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-colors",
                    isCitizen ? "bg-white/10 text-white" : "bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-white"
                  )}>
                    <Upload size={14} />
                    Browse Files
                  </div>
                  <button 
                    onClick={(e) => { e.preventDefault(); setStep('camera'); }}
                    className={cn(
                      "px-6 py-3 rounded-2xl flex items-center gap-2 text-[10px] font-black uppercase tracking-widest shadow-lg transition-transform active:scale-95",
                      isCitizen ? "bg-bright-coral text-white" : "bg-civic-blue text-white"
                    )}
                  >
                    <Camera size={14} />
                    Open Camera
                  </button>
                </div>
              </label>

              {isDragging && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute inset-0 flex flex-col items-center justify-center bg-black/10 backdrop-blur-[2px] z-20 pointer-events-none"
                >
                  <div className={cn(
                    "p-6 rounded-full",
                    isCitizen ? "bg-electric-yellow/20" : "bg-civic-blue/20"
                  )}>
                    <Upload size={48} className={isCitizen ? "text-electric-yellow" : "text-civic-blue"} />
                  </div>
                  <p className={cn(
                    "mt-4 font-black uppercase tracking-[0.4em] text-sm",
                    isCitizen ? "text-electric-yellow" : "text-civic-blue"
                  )}>Drop to start</p>
                </motion.div>
              )}
            </div>
            
            <p className={cn(
              "mt-8 text-center text-[10px] font-black uppercase tracking-[0.2em] opacity-40",
              isCitizen ? "text-white" : "text-slate-500"
            )}>
              AI-Powered Municipal Diagnostics
            </p>
          </motion.div>
        )}

        {step === 'camera' && (
          <motion.div 
            key="camera"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative bg-black aspect-[3/4] flex flex-col items-center justify-center"
          >
            <button onClick={() => setStep('initial')} className="absolute top-4 left-4 p-2 bg-white/20 rounded-full text-white backdrop-blur-md">
              <X size={24} />
            </button>
            <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
               <img src="https://picsum.photos/seed/pothole/800/1200" className="w-full h-full object-cover opacity-60" referrerPolicy="no-referrer" />
               {/* Scanning line animation */}
               <motion.div 
                animate={{ top: ['0%', '100%', '0%'] }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                className="absolute left-0 right-0 h-1 bg-civic-blue shadow-[0_0_15px_rgba(15,59,95,1)] z-10"
               />
            </div>
            <div className="absolute bottom-10 flex items-center justify-center w-full px-8 gap-12">
               <div className="w-12 h-12 rounded-full border-2 border-white/50 flex items-center justify-center">
                 <div className="w-8 h-8 rounded bg-white/20" />
               </div>
               <button 
                 onClick={handleCapture}
                 className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center p-1"
               >
                 <div className="w-full h-full rounded-full bg-white active:scale-90 transition-transform" />
               </button>
               <div className="w-12 h-12 rounded-full border-2 border-white/50 flex items-center justify-center">
                 <Navigation size={24} className="text-white" />
               </div>
            </div>
          </motion.div>
        )}

        {step === 'analyzing' && (
          <motion.div 
            key="analyzing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-16 text-center flex flex-col items-center flex-1 justify-center"
          >
            <div className="relative mb-12">
              <div className={cn(
                "absolute inset-0 blur-3xl rounded-full scale-150 animate-pulse",
                isCitizen ? "bg-electric-yellow/30" : "bg-civic-blue/20"
              )} />
              <Cpu size={80} className={cn("relative z-10", isCitizen ? "text-electric-yellow" : "text-civic-blue")} />
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                className={cn(
                  "absolute inset-0 border-2 border-dashed rounded-[2rem] scale-150",
                  isCitizen ? "border-electric-yellow/40" : "border-civic-blue/40"
                )}
              />
            </div>
            <h3 className={cn("text-3xl font-display font-bold mb-3 tracking-tight", isCitizen ? "text-white" : "text-slate-900 dark:text-white")}>
              Verifying {selectedType}
            </h3>
            <p className={cn("font-mono text-[10px] uppercase tracking-[0.3em] opacity-60 max-w-[200px]", isCitizen ? "text-white" : "text-slate-500")}>
              NEURAL MAPPING / SPATIAL TRIANGULATION / {selectedSeverity} SEVERITY VERIFICATION
            </p>
          </motion.div>
        )}

        {step === 'details' && (
          <motion.div key="details" className="p-10">
            <h2 className={cn(
              "text-xl font-display font-bold mb-6 flex items-center gap-2",
              isCitizen ? "text-white" : "text-slate-900 dark:text-white"
            )}>
              <CheckCircle className={isCitizen ? "text-electric-yellow" : "text-success-emerald"} size={24} />
              Protocol Validated
            </h2>

            <div className={cn(
              "rounded-3xl p-6 mb-8 flex flex-col md:flex-row gap-6 border",
              isCitizen 
                ? "bg-white/10 border-white/20 backdrop-blur-md" 
                : "bg-slate-50 dark:bg-white/5 border-slate-100 dark:border-white/5"
            )}>
              <div className="relative group/img aspect-square w-32 shrink-0">
                <img src={image!} className="w-full h-full object-cover rounded-2xl border border-white/10 shadow-lg" referrerPolicy="no-referrer" />
                <label className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center rounded-2xl cursor-pointer">
                  <Upload size={20} className="text-white" />
                  <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                </label>
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <span className={cn(
                    "text-[10px] uppercase font-black tracking-widest",
                    isCitizen ? "text-white/60" : "text-slate-400"
                  )}>Neural Log</span>
                  <span className={cn(
                    "text-[10px] px-2.5 py-1 rounded-full font-black uppercase border",
                    aiData.severity === 'High' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' : 
                    aiData.severity === 'Medium' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
                    'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                  )}>
                    {aiData.severity} Severity
                  </span>
                </div>
                <h3 className={cn(
                  "font-bold text-xl mb-2",
                  isCitizen ? "text-white" : "text-slate-900 dark:text-white"
                )}>{aiData.type}</h3>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(aiData.metrics).map(([k, v]) => (
                    <span key={k} className={cn(
                      "text-[10px] px-2.5 py-1 rounded-lg border font-bold shadow-sm",
                      isCitizen 
                        ? "bg-white/10 border-white/10 text-white" 
                        : "bg-white dark:bg-slate-800 border-slate-200 dark:border-white/5 text-slate-700 dark:text-white"
                    )}>
                      {k}: {v}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6 mb-10">
              <div className="flex flex-col gap-2">
                <label className={cn(
                  "text-[10px] font-black uppercase tracking-[0.2em] mb-2 block",
                  isCitizen ? "text-white/60" : "text-slate-500"
                )}>Voice Input / Context</label>
                {classifiedCategory && (
                  <div className="flex items-center gap-2 mb-3">
                    <span className={cn(
                      "text-[10px] font-bold uppercase",
                      isCitizen ? "text-white/50" : "text-slate-400"
                    )}>Neural Class:</span>
                    <span className={cn(
                      "text-[10px] px-2.5 py-1 rounded-full font-black uppercase tracking-wider",
                      isCitizen ? "bg-electric-yellow text-vibrant-teal" : "bg-civic-blue/10 text-civic-blue"
                    )}>
                      {classifiedCategory}
                    </span>
                  </div>
                )}
                <div className="relative group">
                  <textarea 
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the infrastructure anomaly..."
                    className={cn(
                      "w-full border rounded-3xl p-6 text-sm focus:ring-0 min-h-[140px] transition-all resize-none font-medium",
                      isCitizen 
                        ? "bg-soft-white text-vibrant-teal border-mint-green placeholder:text-vibrant-teal/40" 
                        : "bg-slate-50 dark:bg-white/5 border-transparent focus:border-civic-blue/50"
                    )}
                  />
                  <div className="absolute bottom-4 right-4 flex items-center gap-2">
                    {isRecording && (
                      <div className="flex gap-1 mb-1 mr-1">
                        {[1, 2, 3].map((i) => (
                          <motion.div
                            key={i}
                            animate={{ height: [4, 12, 4] }}
                            transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.1 }}
                            className={cn(
                              "w-1 rounded-full",
                              isCitizen ? "bg-bright-coral" : "bg-civic-blue"
                            )}
                          />
                        ))}
                      </div>
                    )}
                    <button 
                      onClick={(e) => { e.preventDefault(); toggleRecording(); }}
                      className={cn(
                        "p-4 rounded-2xl transition-all shadow-lg relative",
                        isRecording 
                          ? "bg-rose-500 text-white shadow-rose-500/20" 
                          : (isCitizen ? "bg-bright-coral text-white" : "bg-civic-blue/10 text-civic-blue group-hover:bg-civic-blue group-hover:text-white")
                      )}
                    >
                      {isRecording ? <MicOff size={22} /> : <Mic size={22} />}
                      {isRecording && (
                         <motion.div 
                          layoutId="recording-pulse"
                          className="absolute inset-0 rounded-2xl bg-rose-500 animate-ping opacity-20"
                         />
                      )}
                    </button>
                  </div>
                </div>
              </div>

                <div className="space-y-4 mb-10">
                  <div className="flex items-center justify-between px-1">
                    <label className={cn(
                      "text-[10px] font-black uppercase tracking-[0.2em]",
                      isCitizen ? "text-white/60" : "text-slate-500"
                    )}>Spatial Telemetry</label>
                    <button
                      onClick={() => setIsLiveMapping(!isLiveMapping)}
                      className={cn(
                        "px-3 py-1.5 rounded-full text-[8px] font-black uppercase tracking-tighter transition-all flex items-center gap-1.5 shadow-sm",
                        isLiveMapping 
                          ? "bg-emerald-500 text-white" 
                          : isCitizen ? "bg-white/10 text-white/40" : "bg-slate-100 dark:bg-white/5 text-slate-400"
                      )}
                    >
                      <div className={cn("w-1.5 h-1.5 rounded-full shadow-sm", isLiveMapping ? "bg-white animate-pulse" : "bg-slate-400")} />
                      {isLiveMapping ? 'Sync Active' : 'Sync Paused'}
                    </button>
                  </div>

                  <div className={cn(
                    "rounded-3xl p-6 border transition-all",
                    isCitizen ? "bg-white/5 border-white/10" : "bg-slate-50 dark:bg-white/5 border-slate-100 dark:border-white/5"
                  )}>
                    <div className="flex items-start justify-between mb-6">
                      <div className="space-y-4">
                        <div className="flex items-start gap-4">
                          <div className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                            isCitizen ? "bg-white/10 text-electric-yellow" : "bg-civic-blue/10 text-civic-blue"
                          )}>
                            <MapPin size={20} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <p className="text-[9px] font-black uppercase opacity-40">Signal Origin</p>
                              <span className={cn(
                                "text-[8px] font-black uppercase px-2 py-0.5 rounded-full",
                                isLiveMapping ? "bg-emerald-500/10 text-emerald-500" : "bg-bright-coral/10 text-bright-coral"
                              )}>
                                {isLiveMapping ? 'Live Signal' : 'Manual Lock'}
                              </span>
                            </div>
                            <p className={cn("text-xs font-bold leading-relaxed", isCitizen ? "text-white" : "text-slate-900 dark:text-white")}>
                              {location.address}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-8 pl-14">
                          <div>
                            <p className="text-[8px] font-black uppercase opacity-40 mb-0.5">Latitude</p>
                            <p className={cn("text-[10px] font-mono font-bold", isCitizen ? "text-white" : "text-slate-900 dark:text-white")}>
                              {location.lat.toFixed(6)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[8px] font-black uppercase opacity-40 mb-0.5">Longitude</p>
                            <p className={cn("text-[10px] font-mono font-bold", isCitizen ? "text-white" : "text-slate-900 dark:text-white")}>
                              {location.lng.toFixed(6)}
                            </p>
                          </div>
                          {location.accuracy !== null && (
                            <div>
                               <p className="text-[8px] font-black uppercase opacity-40 mb-0.5">GPS Accuracy</p>
                               <div className="flex items-center gap-2">
                                 <p className={cn(
                                   "text-[10px] font-mono font-bold",
                                   location.accuracy < 30 ? "text-emerald-500" :
                                   location.accuracy <= 100 ? "text-amber-500" :
                                   "text-bright-coral"
                                 )}>
                                   ±{Math.round(location.accuracy)}m
                                 </p>
                                 <div className={cn(
                                   "flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[8px] font-black uppercase tracking-widest",
                                   location.accuracy < 30 ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" :
                                   location.accuracy <= 100 ? "bg-amber-500/10 border-amber-500/20 text-amber-500" :
                                   "bg-bright-coral/10 border-bright-coral/20 text-bright-coral"
                                 )}>
                                   <div className={cn(
                                     "w-1.5 h-1.5 rounded-full",
                                     location.accuracy < 30 ? "bg-emerald-500 animate-pulse" :
                                     location.accuracy <= 100 ? "bg-amber-500" :
                                     "bg-bright-coral"
                                   )} />
                                   {location.accuracy < 30 ? 'Good' : location.accuracy <= 100 ? 'Fair' : 'Poor'}
                                 </div>
                               </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <button 
                        onClick={() => {
                          setIsAdjustingLocation(!isAdjustingLocation);
                          if (!isAdjustingLocation) setIsLiveMapping(false);
                        }}
                        className={cn(
                          "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all active:scale-95",
                          isAdjustingLocation 
                            ? "bg-bright-coral text-white shadow-lg" 
                            : (isCitizen ? "bg-white/10 text-white hover:bg-white/20" : "bg-civic-blue/10 text-civic-blue hover:bg-civic-blue hover:text-white")
                        )}
                      >
                        {isAdjustingLocation ? <X size={14} /> : <LocateFixed size={14} />}
                        {isAdjustingLocation ? 'Cancel' : 'Pinpoint'}
                      </button>
                    </div>

                    <AnimatePresence>
                      {isAdjustingLocation && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="pt-4 border-t border-white/10 mt-4 space-y-4"
                        >
                          <div className="rounded-2xl overflow-hidden shadow-inner h-64 relative border border-white/10 flex flex-col">
                            <div className="flex-1 relative">
                              {!showStreetView ? (
                                <MapContainer 
                                  center={[location.lat, location.lng]} 
                                  zoom={16} 
                                  style={{ height: '100%', width: '100%' }}
                                  zoomControl={false}
                                >
                                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                  <Marker position={[location.lat, location.lng]} icon={pickerIcon} />
                                  <MapEvents onLocationSelect={(lat, lng) => {
                                    setLocation(prev => ({ ...prev, lat, lng }));
                                    setIsLiveMapping(false);
                                  }} />
                                  <PanToLocation lat={location.lat} lng={location.lng} />
                                </MapContainer>
                              ) : (
                                <div className="h-full w-full bg-slate-900 flex items-center justify-center relative">
                                  {hasValidKey ? (
                                    <APIProvider apiKey={API_KEY}>
                                      <StreetView lat={location.lat} lng={location.lng} />
                                    </APIProvider>
                                  ) : (
                                    <div className="p-6 text-center">
                                      <p className="text-white text-[10px] font-bold uppercase mb-4 opacity-80">Google Maps API Key Required</p>
                                      <div className="text-[9px] text-white/60 space-y-2 text-left bg-black/40 p-4 rounded-xl border border-white/10">
                                        <p>1. Get a key from Google Cloud Console</p>
                                        <p>2. Add as <code className="text-bright-coral">GOOGLE_MAPS_PLATFORM_KEY</code> in Secrets</p>
                                      </div>
                                    </div>
                                  )}
                                  <div className="absolute inset-0 pointer-events-none border-t-2 border-bright-coral shadow-[inset_0_4px_12px_rgba(255,107,107,0.2)]" />
                                </div>
                              )}
                              
                              <div className="absolute top-3 right-3 flex flex-col gap-2 z-[1000]">
                                <div className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest text-white flex items-center gap-2 shadow-lg">
                                  <Navigation size={10} className="text-bright-coral" />
                                  {showStreetView ? 'Street View Preview' : 'Tap Map to recalibrate'}
                                </div>
                                
                                <button 
                                  onClick={() => setShowStreetView(!showStreetView)}
                                  className={cn(
                                    "px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2 transition-all shadow-lg backdrop-blur-md",
                                    showStreetView ? "bg-white text-slate-900" : "bg-black/80 text-white hover:bg-black"
                                  )}
                                >
                                  <Camera size={12} />
                                  {showStreetView ? 'Back to Map' : 'Enable Street View'}
                                </button>
                              </div>
                            </div>
                          </div>
                          
                          <div className={cn(
                            "flex items-center justify-between p-4 rounded-xl text-[10px]",
                            isCitizen ? "bg-white/5" : "bg-slate-100"
                          )}>
                            <div className="flex gap-4">
                               <div className="space-y-1">
                                 <p className="opacity-40">Lat Offset</p>
                                 <p className="font-mono font-bold">{(location.lat - (userLocation?.lat || location.lat)).toFixed(6)}</p>
                               </div>
                               <div className="space-y-1">
                                 <p className="opacity-40">Lng Offset</p>
                                 <p className="font-mono font-bold">{(location.lng - (userLocation?.lng || location.lng)).toFixed(6)}</p>
                               </div>
                            </div>
                            <button 
                              onClick={() => {
                                if (userLocation) {
                                  setLocation(prev => ({ ...prev, lat: userLocation.lat, lng: userLocation.lng }));
                                  setIsLiveMapping(true);
                                }
                              }}
                              className="text-bright-coral font-black uppercase tracking-widest px-3 py-1 hover:bg-bright-coral/10 rounded-lg transition-colors"
                            >
                              Reset to GPS
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
            </div>

            <button 
              onClick={handleSubmit}
              disabled={loading}
              className={cn(
                "w-full py-5 rounded-[2rem] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-4 disabled:opacity-50",
                isCitizen 
                  ? "bg-bright-coral text-white shadow-lg shadow-bright-coral/30 hover:scale-[1.02] active:scale-95" 
                  : "bg-civic-blue text-white shadow-glow hover:scale-[1.02] active:scale-95"
              )}
            >
              {loading ? <Loader2 size={24} className="animate-spin" /> : 'Commit to Ledger'}
            </button>
          </motion.div>
        )}

        {step === 'success' && (
          <motion.div 
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-12 text-center"
          >
            <div className="w-24 h-24 bg-emerald-500 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-emerald-500/30">
              <CheckCircle size={48} className="text-white" />
            </div>

            <h2 className={cn(
              "text-3xl font-display font-bold mb-4 tracking-tight",
              isCitizen ? "text-white" : "text-slate-900 dark:text-white"
            )}>
              Report Transmitted
            </h2>
            
            <p className={cn(
              "text-sm font-medium mb-10 max-w-sm mx-auto leading-relaxed",
              isCitizen ? "text-white/60" : "text-slate-500"
            )}>
              The municipal ledger has been updated. AI diagnostic nodes are now verifying your signal.
            </p>

            <div className="grid md:grid-cols-2 gap-6 mb-10">
              <div className={cn(
                "rounded-[2.5rem] p-8 border text-left",
                isCitizen ? "bg-white/5 border-white/10" : "bg-slate-50 dark:bg-white/5 border-slate-100 dark:border-white/5"
              )}>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Signal Digest</span>
                  <span className={cn(
                    "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-emerald-500/10 text-emerald-500"
                  )}>
                    Ticket: {submittedId?.slice(-6).toUpperCase()}
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-400">
                      <MapPin size={18} />
                    </div>
                    <div>
                      <p className="text-[9px] font-black uppercase text-slate-400 tracking-tighter">Location</p>
                      <p className={cn("text-xs font-bold truncate max-w-[120px]", isCitizen ? "text-white" : "text-slate-900 dark:text-white")}>
                        {location.address}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-400">
                      <Cpu size={18} />
                    </div>
                    <div>
                      <p className="text-[9px] font-black uppercase text-slate-400 tracking-tighter">Diagnostic</p>
                      <p className={cn("text-xs font-bold", isCitizen ? "text-white" : "text-slate-900 dark:text-white")}>
                        {aiData?.type} • {aiData?.severity}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-400">
                      <Clock size={18} />
                    </div>
                    <div>
                      <p className="text-[9px] font-black uppercase text-slate-400 tracking-tighter">Resolution</p>
                      <p className={cn("text-xs font-bold", isCitizen ? "text-white" : "text-slate-900 dark:text-white")}>
                        {aiData?.severity === 'High' ? '2-4 Hours' : '24-48 Hours'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className={cn(
                "rounded-[2.5rem] p-8 border text-left relative overflow-hidden",
                isCitizen ? "bg-white/5 border-white/10" : "bg-slate-50 dark:bg-white/5 border-slate-100 dark:border-white/5"
              )}>
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <ShieldIcon size={120} strokeWidth={1} />
                </div>
                
                <div className="flex items-center gap-2 mb-6">
                   <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                   <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Immutable Audit</span>
                </div>

                <div className="space-y-4 relative z-10">
                  {submittedComplaint?.blockchainLogs && submittedComplaint.blockchainLogs.length > 0 && (
                    <>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Activity size={10} className="text-emerald-500" />
                          <p className="text-[9px] font-black uppercase text-slate-400 tracking-tighter">Genesis Event</p>
                        </div>
                        <p className={cn("text-[10px] font-bold truncate mb-0.5", isCitizen ? "text-white" : "text-slate-900 dark:text-white")}>
                          {submittedComplaint.blockchainLogs[0].action}
                        </p>
                        <div className="flex items-center gap-1 opacity-40">
                          <Hash size={8} className={isCitizen ? "text-white" : "text-slate-900"} />
                          <p className={cn("text-[8px] font-mono", isCitizen ? "text-white" : "text-slate-900")}>
                            {submittedComplaint.blockchainLogs[0].hash.slice(0, 16)}...
                          </p>
                        </div>
                      </div>

                      {submittedComplaint.blockchainLogs.length > 1 && (
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <Hash size={10} className="text-blue-500" />
                            <p className="text-[9px] font-black uppercase text-slate-400 tracking-tighter">Latest Commit</p>
                          </div>
                          <p className={cn("text-[10px] font-bold truncate mb-0.5", isCitizen ? "text-white" : "text-slate-900 dark:text-white")}>
                            {submittedComplaint.blockchainLogs[submittedComplaint.blockchainLogs.length - 1].action}
                          </p>
                          <div className="flex items-center gap-1 opacity-40">
                            <Hash size={8} className={isCitizen ? "text-white" : "text-slate-900"} />
                            <p className={cn("text-[8px] font-mono", isCitizen ? "text-white" : "text-slate-900")}>
                              {submittedComplaint.blockchainLogs[submittedComplaint.blockchainLogs.length - 1].hash.slice(0, 16)}...
                            </p>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                  {!submittedComplaint?.blockchainLogs && (
                    <div className="flex items-center justify-center h-20">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={() => onComplete(submittedId || '')}
                className={cn(
                  "flex-1 py-5 rounded-[1.5rem] font-black uppercase tracking-widest transition-all",
                  isCitizen ? "bg-white/10 text-white hover:bg-white/20" : "bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-white hover:bg-slate-200 dark:hover:bg-white/20"
                )}
              >
                Track Status
              </button>
              <button 
                onClick={() => onComplete(submittedId || '')}
                className={cn(
                  "flex-1 py-5 rounded-[1.5rem] font-black uppercase tracking-widest transition-all",
                  isCitizen ? "bg-bright-coral text-white shadow-lg" : "bg-civic-blue text-white shadow-lg"
                )}
              >
                Dismiss
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
