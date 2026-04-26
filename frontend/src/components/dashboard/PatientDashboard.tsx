import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Icons } from '../ui/Icons';
import { fetchCurrentAQI } from '../../lib/api';
import ChatbotOverlay from '../ChatbotOverlay';

const VITALS = [
  {label:'Heart Rate',value:'78 bpm',icon:Icons.HeartPulse,color:'#EF4444',status:'Normal'},
  {label:'Blood Pressure',value:'120/80',icon:Icons.Activity,color:'#3B82F6',status:'Normal'},
  {label:'SpO2',value:'98%',icon:Icons.Droplets,color:'#10B981',status:'Normal'},
  {label:'Temperature',value:'36.6°C',icon:Icons.Thermometer,color:'#F59E0B',status:'Normal'},
];

const MEDICATIONS = [
  {name:'Metformin 500mg',schedule:'Morning & Evening',remaining:18,total:30},
  {name:'Amlodipine 5mg',schedule:'Morning',remaining:12,total:30},
  {name:'Vitamin D3',schedule:'After Lunch',remaining:25,total:30},
];

const APPOINTMENTS = [
  {doctor:'Dr. Sharma',specialization:'Cardiology',date:'Apr 28, 2026',time:'10:30 AM',type:'Follow-up'},
  {doctor:'Dr. Patel',specialization:'General Medicine',date:'May 5, 2026',time:'2:00 PM',type:'Routine Checkup'},
];

const LAB_RESULTS = [
  {test:'HbA1c',value:'6.2%',range:'4.0-5.6%',status:'Slightly High',date:'Apr 20'},
  {test:'Cholesterol',value:'185 mg/dL',range:'<200 mg/dL',status:'Normal',date:'Apr 20'},
  {test:'CBC',value:'Normal',range:'-',status:'Normal',date:'Apr 15'},
];

const genHrData = () => Array.from({length:24},(_,i)=>({time:`${i}:00`,hr:68+Math.sin(i*0.4)*10+Math.random()*5}));

const PatientDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [theme] = useState<'dark'|'light'>('dark');
  const [activeTab, setActiveTab] = useState<'overview'|'medications'|'appointments'|'reports'>('overview');
  const [aqi, setAqi] = useState<number|null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [hrData] = useState(genHrData());

  useEffect(()=>{const t=setInterval(()=>setCurrentTime(new Date()),1000);return()=>clearInterval(t);},[]);
  useEffect(()=>{fetchCurrentAQI().then(d=>setAqi(d.aqi)).catch(()=>{});},[]);

  const css = {
    '--bg-main':theme==='dark'?'#050505':'#F8FAFC','--bg-surface':theme==='dark'?'#0F1115':'#FFF',
    '--text-primary':theme==='dark'?'#fff':'#0F172A','--text-secondary':theme==='dark'?'#9ca3af':'#64748B',
    '--border-main':theme==='dark'?'rgba(255,255,255,0.1)':'rgba(0,0,0,0.1)',
  } as React.CSSProperties;

  return (
    <div className="min-h-screen flex" style={{...css,background:'var(--bg-main)',color:'var(--text-primary)'}}>
      {/* Sidebar */}
      <aside className="w-64 shrink-0 border-r flex flex-col" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
        <div className="p-5 border-b" style={{borderColor:'var(--border-main)'}}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center"><Icons.Heart className="w-5 h-5 text-emerald-400"/></div>
            <div><div className="font-bold text-sm">My Health</div><div className="text-xs" style={{color:'var(--text-secondary)'}}>Patient Portal</div></div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {([['overview','Health Overview',Icons.Activity],['medications','Medications',Icons.Pill],['appointments','Appointments',Icons.Calendar],['reports','Lab Reports',Icons.FileText]] as const).map(([id,label,Icon])=>(
            <button key={id} onClick={()=>setActiveTab(id as any)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab===id?'bg-emerald-500/15 text-emerald-400':'hover:bg-white/5'}`} style={{color:activeTab===id?undefined:'var(--text-secondary)'}}>
              <Icon className="w-4 h-4"/>{label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t space-y-2" style={{borderColor:'var(--border-main)'}}>
          <button onClick={()=>navigate('/dashboard')} className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-sm hover:bg-white/5" style={{color:'var(--text-secondary)'}}><Icons.ArrowLeft className="w-4 h-4"/>Back to Hub</button>
          <button onClick={async()=>{await logout();navigate('/login');}} className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-sm hover:bg-red-500/10 text-red-400"><Icons.LogOut className="w-4 h-4"/>Sign Out</button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b flex items-center justify-between px-6 shrink-0" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-bold">Hello, {user?.profile?.first_name||'Patient'} 👋</h1>
            <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-medium">Blood: B+</span>
          </div>
          <div className="flex items-center gap-3">
            {aqi!==null&&aqi>100&&(
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400">
                <Icons.Wind className="w-3 h-3"/>AQI {aqi} — Limit outdoor activity
              </div>
            )}
            <span className="text-xs font-mono" style={{color:'var(--text-secondary)'}}>{currentTime.toLocaleTimeString()}</span>
          </div>
        </header>

        {/* Emergency Banner */}
        <div className="mx-6 mt-4">
          <button className="w-full py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 font-bold text-sm hover:bg-red-500/20 transition-all flex items-center justify-center gap-2">
            <Icons.Phone className="w-4 h-4"/>🚨 Emergency — Call Hospital Helpline
          </button>
        </div>

        <div className="flex-1 p-6 overflow-auto">
          {/* OVERVIEW */}
          {activeTab==='overview'&&(
            <div className="space-y-6">
              <div className="grid grid-cols-4 gap-4">
                {VITALS.map((v,i)=>(
                  <div key={i} className="p-4 rounded-xl border text-center" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
                    <v.icon className="w-6 h-6 mx-auto mb-2" style={{color:v.color}}/>
                    <div className="text-xl font-bold" style={{color:v.color}}>{v.value}</div>
                    <div className="text-xs mt-1" style={{color:'var(--text-secondary)'}}>{v.label}</div>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-medium mt-2 inline-block">{v.status}</span>
                  </div>
                ))}
              </div>

              <div className="p-5 rounded-xl border" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
                <h3 className="text-sm font-bold mb-3">Heart Rate — 24h Trend</h3>
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={hrData}><defs><linearGradient id="patHr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10B981" stopOpacity={0.3}/><stop offset="100%" stopColor="#10B981" stopOpacity={0}/></linearGradient></defs>
                    <XAxis dataKey="time" tick={{fontSize:10,fill:'#6b7280'}} axisLine={false} tickLine={false} interval={3}/>
                    <YAxis domain={[55,95]} tick={{fontSize:10,fill:'#6b7280'}} axisLine={false} tickLine={false} width={30}/>
                    <Tooltip contentStyle={{background:'#1A1D24',border:'1px solid rgba(255,255,255,0.1)',borderRadius:'8px',fontSize:'11px'}}/>
                    <Area type="monotone" dataKey="hr" stroke="#10B981" fill="url(#patHr)" strokeWidth={2}/>
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-5 rounded-xl border" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
                  <h3 className="text-sm font-bold mb-3 flex items-center gap-2"><Icons.Stethoscope className="w-4 h-4 text-blue-400"/>Assigned Doctor</h3>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center"><Icons.CircleUser className="w-5 h-5 text-blue-400"/></div>
                    <div><div className="font-bold text-sm">Dr. Rajesh Sharma</div><div className="text-xs" style={{color:'var(--text-secondary)'}}>Cardiology • ⭐ 4.8</div></div>
                  </div>
                </div>
                <div className="p-5 rounded-xl border" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
                  <h3 className="text-sm font-bold mb-3 flex items-center gap-2"><Icons.Heart className="w-4 h-4 text-amber-400"/>ASHA Worker</h3>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center"><Icons.CircleUser className="w-5 h-5 text-amber-400"/></div>
                    <div><div className="font-bold text-sm">Sunita Devi</div><div className="text-xs" style={{color:'var(--text-secondary)'}}>Rampur Block • ASHA-003</div></div>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-xl border" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
                <h3 className="text-sm font-bold mb-3">Health Profile</h3>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  {[['Blood Group','B+'],['Allergies','Penicillin, Dust'],['Chronic Conditions','Type 2 Diabetes'],['Insurance','Star Health #SH12345'],['Last Checkup','Apr 15, 2026'],['Risk Score','32/100 — Low']].map(([k,v],i)=>(
                    <div key={i}><div className="text-xs font-medium mb-1" style={{color:'var(--text-secondary)'}}>{k}</div><div className="font-medium">{v}</div></div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MEDICATIONS */}
          {activeTab==='medications'&&(
            <div className="space-y-3">
              <h2 className="text-lg font-bold flex items-center gap-2 mb-4"><Icons.Pill className="w-5 h-5 text-emerald-400"/>Current Medications</h2>
              {MEDICATIONS.map((m,i)=>(
                <div key={i} className="p-4 rounded-xl border" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
                  <div className="flex items-center justify-between mb-2">
                    <div><div className="font-bold text-sm">{m.name}</div><div className="text-xs" style={{color:'var(--text-secondary)'}}>{m.schedule}</div></div>
                    <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-medium">{m.remaining} left</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/5"><div className="h-full rounded-full bg-emerald-400" style={{width:`${(m.remaining/m.total)*100}%`}}/></div>
                </div>
              ))}
            </div>
          )}

          {/* APPOINTMENTS */}
          {activeTab==='appointments'&&(
            <div className="space-y-3">
              <h2 className="text-lg font-bold flex items-center gap-2 mb-4"><Icons.Calendar className="w-5 h-5 text-blue-400"/>Upcoming Appointments</h2>
              {APPOINTMENTS.map((a,i)=>(
                <div key={i} className="p-4 rounded-xl border flex items-center gap-4" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
                  <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center"><Icons.Stethoscope className="w-5 h-5 text-blue-400"/></div>
                  <div className="flex-1">
                    <div className="font-bold text-sm">{a.doctor}</div>
                    <div className="text-xs" style={{color:'var(--text-secondary)'}}>{a.specialization} • {a.type}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-sm text-blue-400">{a.date}</div>
                    <div className="text-xs" style={{color:'var(--text-secondary)'}}>{a.time}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* LAB REPORTS */}
          {activeTab==='reports'&&(
            <div className="space-y-3">
              <h2 className="text-lg font-bold flex items-center gap-2 mb-4"><Icons.FileText className="w-5 h-5 text-purple-400"/>Lab Reports</h2>
              {LAB_RESULTS.map((r,i)=>(
                <div key={i} className="p-4 rounded-xl border flex items-center gap-4" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
                  <div className="flex-1">
                    <div className="font-bold text-sm">{r.test}</div>
                    <div className="text-xs" style={{color:'var(--text-secondary)'}}>Range: {r.range} • {r.date}</div>
                  </div>
                  <div className="text-lg font-bold">{r.value}</div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${r.status==='Normal'?'bg-emerald-500/10 text-emerald-400':'bg-amber-500/10 text-amber-400'}`}>{r.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <ChatbotOverlay/>
    </div>
  );
};

export default PatientDashboard;
