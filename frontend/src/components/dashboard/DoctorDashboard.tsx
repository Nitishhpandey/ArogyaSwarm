import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Icons } from '../ui/Icons';
import { fetchBeds, fetchStaff, fetchCurrentAQI } from '../../lib/api';
import ChatbotOverlay from '../ChatbotOverlay';

// --- Types ---
interface PatientQueueItem {
  id: string; name: string; age: number; department: string;
  priority: 'Critical' | 'Urgent' | 'Routine'; waitTime: number;
  condition: string; arrivalTime: string; referredBy?: string;
}

interface ActivePatient {
  id: string; name: string; age: number; bed: string; department: string;
  heartRate: number; bp: string; spo2: number; temp: number;
  condition: string; riskScore: number; medications: string[];
}

// --- Mock Data ---
const MOCK_QUEUE: PatientQueueItem[] = [
  { id:'PQ001', name:'Ramesh Kumar', age:54, department:'Cardiology', priority:'Critical', waitTime:5, condition:'Chest Pain', arrivalTime:'10:15 AM' },
  { id:'PQ002', name:'Priya Sharma', age:32, department:'Respiratory', priority:'Urgent', waitTime:18, condition:'Severe Asthma', arrivalTime:'10:30 AM', referredBy:'ASHA-Sunita' },
  { id:'PQ003', name:'Amit Patel', age:45, department:'General', priority:'Routine', waitTime:35, condition:'Follow-up', arrivalTime:'10:45 AM' },
  { id:'PQ004', name:'Sunita Devi', age:67, department:'Respiratory', priority:'Urgent', waitTime:12, condition:'COPD Exacerbation', arrivalTime:'10:20 AM', referredBy:'ASHA-Meera' },
  { id:'PQ005', name:'Rajesh Singh', age:28, department:'Orthopedics', priority:'Routine', waitTime:40, condition:'Knee Pain', arrivalTime:'10:50 AM' },
  { id:'PQ006', name:'Kavita Joshi', age:38, department:'General', priority:'Routine', waitTime:25, condition:'Fever & Cough', arrivalTime:'10:40 AM' },
];

const MOCK_ACTIVE: ActivePatient[] = [
  { id:'AP001', name:'Mohan Lal', age:62, bed:'ICU-3', department:'Cardiology', heartRate:88, bp:'145/92', spo2:94, temp:37.2, condition:'Post-MI Monitoring', riskScore:78, medications:['Aspirin','Clopidogrel','Atorvastatin'] },
  { id:'AP002', name:'Geeta Rani', age:55, bed:'W4-12', department:'Respiratory', heartRate:92, bp:'130/85', spo2:91, temp:37.8, condition:'Pneumonia', riskScore:65, medications:['Azithromycin','Salbutamol'] },
  { id:'AP003', name:'Vikram Chauhan', age:41, bed:'W2-8', department:'General', heartRate:76, bp:'120/80', spo2:98, temp:36.8, condition:'Post-Op Recovery', riskScore:30, medications:['Paracetamol'] },
];

const genVitalsData = () => Array.from({length:20},(_,i)=>({time:`${i}m`,hr:72+Math.sin(i*0.5)*8+Math.random()*4,spo2:96+Math.sin(i*0.3)*2}));

const PRIORITY_CONFIG = {
  Critical: { color:'#EF4444', bg:'bg-red-500/10', border:'border-red-500/30', text:'text-red-400' },
  Urgent: { color:'#F59E0B', bg:'bg-amber-500/10', border:'border-amber-500/30', text:'text-amber-400' },
  Routine: { color:'#10B981', bg:'bg-emerald-500/10', border:'border-emerald-500/30', text:'text-emerald-400' },
};

const DoctorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [theme, setTheme] = useState<'dark'|'light'>('dark');
  const [activeTab, setActiveTab] = useState<'queue'|'patients'|'beds'>('queue');
  const [beds, setBeds] = useState<any>(null);
  const [staff, setStaff] = useState<any>(null);
  const [aqi, setAqi] = useState<number|null>(null);
  const [vitalsData] = useState(genVitalsData());
  const [selectedPatient, setSelectedPatient] = useState<ActivePatient|null>(MOCK_ACTIVE[0]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [queue, setQueue] = useState(MOCK_QUEUE);

  useEffect(() => { const t=setInterval(()=>setCurrentTime(new Date()),1000); return ()=>clearInterval(t); }, []);
  useEffect(() => {
    const load = async () => {
      try { const [b,s] = await Promise.all([fetchBeds(),fetchStaff()]); setBeds(b); setStaff(s); } catch(e) { console.error(e); }
      try { const d = await fetchCurrentAQI(); setAqi(d.aqi); } catch(e) { console.error(e); }
    };
    load();
    const interval = setInterval(load, 60000);
    return () => clearInterval(interval);
  }, []);

  const totalBeds = beds ? Object.values(beds as Record<string,any>).reduce((s:number,d:any)=>s+(d.total||0),0) : 200;
  const freeBeds = beds ? Object.values(beds as Record<string,any>).reduce((s:number,d:any)=>s+(d.available||0),0) : 45;
  const bedPct = Math.round((freeBeds/totalBeds)*100);
  const doctors = staff?.doctors || 32;
  const nurses = staff?.nurses || 45;
  const avgFatigue = staff?.avg_fatigue ? Math.round(staff.avg_fatigue) : 35;

  const bedChartData = beds ? Object.entries(beds as Record<string,any>).map(([name,d]:any)=>({name:name.replace(/_/g,' '),available:d.available||0,occupied:d.occupied||0})) : [{name:'ER',available:12,occupied:38},{name:'ICU',available:5,occupied:35},{name:'General',available:28,occupied:82}];

  const css = {
    '--bg-main': theme==='dark'?'#050505':'#F8FAFC',
    '--bg-surface': theme==='dark'?'#0F1115':'#FFFFFF',
    '--text-primary': theme==='dark'?'#ffffff':'#0F172A',
    '--text-secondary': theme==='dark'?'#9ca3af':'#64748B',
    '--border-main': theme==='dark'?'rgba(255,255,255,0.1)':'rgba(0,0,0,0.1)',
  } as React.CSSProperties;

  const handleAttend = (id:string) => { setQueue(q=>q.filter(p=>p.id!==id)); };

  return (
    <div className="min-h-screen flex" style={{...css, background:'var(--bg-main)', color:'var(--text-primary)'}}>
      {/* Sidebar */}
      <aside className="w-64 shrink-0 border-r flex flex-col" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
        <div className="p-5 border-b" style={{borderColor:'var(--border-main)'}}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center"><Icons.Stethoscope className="w-5 h-5 text-blue-400"/></div>
            <div><div className="font-bold text-sm">Doctor Portal</div><div className="text-xs" style={{color:'var(--text-secondary)'}}>Clinical Ops</div></div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {([['queue','Patient Queue',Icons.ClipboardList],['patients','Active Patients',Icons.HeartPulse],['beds','Bed Status',Icons.Building2]] as const).map(([id,label,Icon])=>(
            <button key={id} onClick={()=>setActiveTab(id)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab===id?'bg-blue-500/15 text-blue-400':'hover:bg-white/5'}`} style={{color:activeTab===id?undefined:'var(--text-secondary)'}}>
              <Icon className="w-4 h-4"/>{label}
              {id==='queue'&&<span className="ml-auto bg-blue-500/20 text-blue-400 text-xs px-2 py-0.5 rounded-full font-bold">{queue.length}</span>}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t space-y-2" style={{borderColor:'var(--border-main)'}}>
          <button onClick={()=>setTheme(t=>t==='dark'?'light':'dark')} className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-sm hover:bg-white/5 transition-all" style={{color:'var(--text-secondary)'}}>
            {theme==='dark'?<Icons.Sun className="w-4 h-4"/>:<Icons.Moon className="w-4 h-4"/>}{theme==='dark'?'Light Mode':'Dark Mode'}
          </button>
          <button onClick={()=>navigate('/dashboard')} className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-sm hover:bg-white/5 transition-all" style={{color:'var(--text-secondary)'}}>
            <Icons.ArrowLeft className="w-4 h-4"/>Back to Hub
          </button>
          <button onClick={async()=>{await logout();navigate('/login');}} className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-sm hover:bg-red-500/10 text-red-400 transition-all">
            <Icons.LogOut className="w-4 h-4"/>Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 border-b flex items-center justify-between px-6 shrink-0" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-bold">Good {currentTime.getHours()<12?'Morning':currentTime.getHours()<17?'Afternoon':'Evening'}, Dr. {user?.profile?.last_name||'Doctor'}</h1>
            <span className="text-xs px-2 py-1 rounded-full bg-blue-500/10 text-blue-400 font-medium">{user?.profile?.first_name?`${user.profile.first_name} ${user.profile.last_name}`:user?.email}</span>
          </div>
          <div className="flex items-center gap-4">
            {aqi !== null && (
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ${aqi>200?'bg-red-500/10 text-red-400 animate-pulse':aqi>100?'bg-amber-500/10 text-amber-400':'bg-emerald-500/10 text-emerald-400'}`}>
                <Icons.Wind className="w-3 h-3"/>AQI {aqi} {aqi>200?'— Respiratory Alert':''}
              </div>
            )}
            <div className="text-xs font-mono" style={{color:'var(--text-secondary)'}}>{currentTime.toLocaleTimeString()}</div>
          </div>
        </header>

        {/* Stats Bar */}
        <div className="grid grid-cols-5 gap-4 p-6 pb-0">
          {[
            {label:'Queue',value:queue.length,icon:Icons.Users,color:'#3B82F6',sub:`${queue.filter(q=>q.priority==='Critical').length} critical`},
            {label:'Beds Free',value:`${freeBeds}/${totalBeds}`,icon:Icons.Building2,color:'#10B981',sub:`${bedPct}% available`},
            {label:'Doctors',value:doctors,icon:Icons.Stethoscope,color:'#8B5CF6',sub:'On shift'},
            {label:'Nurses',value:nurses,icon:Icons.HeartPulse,color:'#F59E0B',sub:'On shift'},
            {label:'Fatigue Avg',value:`${avgFatigue}%`,icon:Icons.Activity,color:avgFatigue>60?'#EF4444':'#10B981',sub:avgFatigue>60?'High risk':'Normal'},
          ].map((s,i)=>(
            <div key={i} className="p-4 rounded-xl border backdrop-blur-md" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider" style={{color:'var(--text-secondary)'}}>{s.label}</span>
                <s.icon className="w-4 h-4" style={{color:s.color}}/>
              </div>
              <div className="text-2xl font-bold" style={{color:s.color}}>{s.value}</div>
              <div className="text-xs mt-1" style={{color:'var(--text-secondary)'}}>{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 p-6 overflow-auto">
          {activeTab === 'queue' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold flex items-center gap-2"><Icons.ClipboardList className="w-5 h-5 text-blue-400"/>Patient Queue</h2>
                <div className="flex gap-2 text-xs">
                  {(['Critical','Urgent','Routine'] as const).map(p=>(
                    <span key={p} className={`px-2 py-1 rounded-full ${PRIORITY_CONFIG[p].bg} ${PRIORITY_CONFIG[p].text} font-medium`}>
                      {queue.filter(q=>q.priority===p).length} {p}
                    </span>
                  ))}
                </div>
              </div>
              {queue.sort((a,b)=>{const o={Critical:0,Urgent:1,Routine:2};return o[a.priority]-o[b.priority];}).map(p=>(
                <div key={p.id} className={`flex items-center gap-4 p-4 rounded-xl border ${PRIORITY_CONFIG[p.priority].border} transition-all hover:scale-[1.01]`} style={{background:'var(--bg-surface)',borderColor:undefined}}>
                  <div className={`w-2 h-10 rounded-full`} style={{background:PRIORITY_CONFIG[p.priority].color}}/>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm">{p.name}</span>
                      <span className="text-xs" style={{color:'var(--text-secondary)'}}>({p.age}y)</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${PRIORITY_CONFIG[p.priority].bg} ${PRIORITY_CONFIG[p.priority].text}`}>{p.priority}</span>
                      {p.referredBy && <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 font-medium">Ref: {p.referredBy}</span>}
                    </div>
                    <div className="text-xs mt-1" style={{color:'var(--text-secondary)'}}>{p.condition} • {p.department} • Arrived {p.arrivalTime}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs" style={{color:'var(--text-secondary)'}}>Wait</div>
                    <div className={`font-bold text-sm ${p.waitTime>30?'text-red-400':p.waitTime>15?'text-amber-400':'text-emerald-400'}`}>{p.waitTime}m</div>
                  </div>
                  <button onClick={()=>handleAttend(p.id)} className="px-4 py-2 rounded-lg bg-blue-500/20 text-blue-400 text-xs font-bold hover:bg-blue-500/30 transition-all">Attend</button>
                </div>
              ))}
              {queue.length===0&&<div className="text-center py-12 text-sm" style={{color:'var(--text-secondary)'}}>✅ All patients have been attended</div>}
            </div>
          )}

          {activeTab === 'patients' && (
            <div className="grid grid-cols-3 gap-6">
              <div className="col-span-1 space-y-3">
                <h2 className="text-lg font-bold flex items-center gap-2 mb-4"><Icons.HeartPulse className="w-5 h-5 text-blue-400"/>Active Patients</h2>
                {MOCK_ACTIVE.map(p=>(
                  <button key={p.id} onClick={()=>setSelectedPatient(p)} className={`w-full text-left p-4 rounded-xl border transition-all ${selectedPatient?.id===p.id?'border-blue-500/50 bg-blue-500/5':'hover:bg-white/5'}`} style={{borderColor:selectedPatient?.id===p.id?undefined:'var(--border-main)'}}>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm">{p.name}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${p.riskScore>60?'bg-red-500/10 text-red-400':p.riskScore>40?'bg-amber-500/10 text-amber-400':'bg-emerald-500/10 text-emerald-400'}`}>Risk {p.riskScore}</span>
                    </div>
                    <div className="text-xs mt-1" style={{color:'var(--text-secondary)'}}>{p.bed} • {p.condition}</div>
                  </button>
                ))}
              </div>
              {selectedPatient && (
                <div className="col-span-2 space-y-4">
                  <div className="p-5 rounded-xl border" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold">{selectedPatient.name}</h3>
                        <p className="text-xs" style={{color:'var(--text-secondary)'}}>{selectedPatient.age}y • Bed {selectedPatient.bed} • {selectedPatient.department}</p>
                      </div>
                      <span className={`text-sm px-3 py-1 rounded-full font-bold ${selectedPatient.riskScore>60?'bg-red-500/10 text-red-400':'bg-emerald-500/10 text-emerald-400'}`}>Risk Score: {selectedPatient.riskScore}/100</span>
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                      {[
                        {label:'Heart Rate',value:`${selectedPatient.heartRate} bpm`,icon:Icons.Heart,color:selectedPatient.heartRate>100?'#EF4444':'#10B981'},
                        {label:'Blood Pressure',value:selectedPatient.bp,icon:Icons.Activity,color:'#3B82F6'},
                        {label:'SpO2',value:`${selectedPatient.spo2}%`,icon:Icons.Droplets,color:selectedPatient.spo2<95?'#EF4444':'#10B981'},
                        {label:'Temperature',value:`${selectedPatient.temp}°C`,icon:Icons.Thermometer,color:selectedPatient.temp>37.5?'#F59E0B':'#10B981'},
                      ].map((v,i)=>(
                        <div key={i} className="p-3 rounded-lg border text-center" style={{borderColor:'var(--border-main)'}}>
                          <v.icon className="w-5 h-5 mx-auto mb-1" style={{color:v.color}}/><div className="text-lg font-bold" style={{color:v.color}}>{v.value}</div>
                          <div className="text-xs" style={{color:'var(--text-secondary)'}}>{v.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="p-5 rounded-xl border" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
                    <h4 className="text-sm font-bold mb-3">Heart Rate Trend</h4>
                    <ResponsiveContainer width="100%" height={150}>
                      <AreaChart data={vitalsData}><defs><linearGradient id="hrGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3B82F6" stopOpacity={0.3}/><stop offset="100%" stopColor="#3B82F6" stopOpacity={0}/></linearGradient></defs>
                        <XAxis dataKey="time" tick={{fontSize:10,fill:'#6b7280'}} axisLine={false} tickLine={false}/>
                        <YAxis domain={[60,100]} tick={{fontSize:10,fill:'#6b7280'}} axisLine={false} tickLine={false} width={30}/>
                        <Tooltip contentStyle={{background:'#1A1D24',border:'1px solid rgba(255,255,255,0.1)',borderRadius:'8px',fontSize:'11px'}}/>
                        <Area type="monotone" dataKey="hr" stroke="#3B82F6" fill="url(#hrGrad)" strokeWidth={2}/>
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="p-5 rounded-xl border" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
                    <h4 className="text-sm font-bold mb-2">Current Medications</h4>
                    <div className="flex flex-wrap gap-2">{selectedPatient.medications.map((m,i)=>(<span key={i} className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-medium">{m}</span>))}</div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'beds' && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold flex items-center gap-2"><Icons.Building2 className="w-5 h-5 text-blue-400"/>Bed Availability by Department</h2>
              <div className="p-5 rounded-xl border" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={bedChartData} barGap={8}>
                    <XAxis dataKey="name" tick={{fontSize:11,fill:'#9ca3af'}} axisLine={false} tickLine={false}/>
                    <YAxis tick={{fontSize:11,fill:'#9ca3af'}} axisLine={false} tickLine={false}/>
                    <Tooltip contentStyle={{background:'#1A1D24',border:'1px solid rgba(255,255,255,0.1)',borderRadius:'8px',fontSize:'12px'}}/>
                    <Bar dataKey="available" fill="#10B981" radius={[6,6,0,0]} name="Available"/>
                    <Bar dataKey="occupied" fill="#EF4444" radius={[6,6,0,0]} name="Occupied"/>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {bedChartData.map((d,i)=>{
                  const total=(d.available||0)+(d.occupied||0); const pct=total>0?Math.round(((d.available||0)/total)*100):0;
                  return(
                    <div key={i} className="p-4 rounded-xl border" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
                      <div className="text-sm font-bold mb-2 capitalize">{d.name}</div>
                      <div className="flex items-end gap-2"><span className="text-3xl font-bold" style={{color:pct<20?'#EF4444':pct<40?'#F59E0B':'#10B981'}}>{d.available}</span><span className="text-sm mb-1" style={{color:'var(--text-secondary)'}}>/ {total} free</span></div>
                      <div className="w-full h-2 rounded-full bg-white/5 mt-3"><div className="h-full rounded-full transition-all" style={{width:`${pct}%`,background:pct<20?'#EF4444':pct<40?'#F59E0B':'#10B981'}}/></div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </main>
      <ChatbotOverlay/>
    </div>
  );
};

export default DoctorDashboard;
