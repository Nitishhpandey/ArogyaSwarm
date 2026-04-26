import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Icons } from '../ui/Icons';
import { fetchCurrentAQI } from '../../lib/api';
import ChatbotOverlay from '../ChatbotOverlay';

interface QueueReferral {
  id: string; name: string; age: number; gender: string; village: string;
  symptoms: string; priority: 'Critical'|'Urgent'|'Routine'; department: string;
  status: 'pending'|'sent'|'accepted'; sentAt?: string; doctor?: string;
}

interface Visit {
  id: string; name: string; age: number; village: string; type: string;
  time: string; status: 'completed'|'pending'|'missed';
}

interface MaternalCase {
  id: string; name: string; age: number; village: string;
  trimester: number; weeksPregnant: number; nextCheckup: string; riskLevel: string;
}

const MOCK_VISITS: Visit[] = [
  {id:'V1',name:'Sita Devi',age:28,village:'Rampur',type:'Maternal Checkup',time:'9:00 AM',status:'completed'},
  {id:'V2',name:'Lakshmi Bai',age:45,village:'Khandala',type:'BP Monitoring',time:'10:30 AM',status:'completed'},
  {id:'V3',name:'Baby Rani (2y)',age:2,village:'Rampur',type:'Immunization',time:'11:30 AM',status:'pending'},
  {id:'V4',name:'Geeta Kumari',age:35,village:'Shivpur',type:'Follow-up',time:'2:00 PM',status:'pending'},
  {id:'V5',name:'Kamla Devi',age:60,village:'Khandala',type:'Diabetes Check',time:'3:30 PM',status:'missed'},
];

const MOCK_MATERNAL: MaternalCase[] = [
  {id:'M1',name:'Sita Devi',age:28,village:'Rampur',trimester:3,weeksPregnant:34,nextCheckup:'Apr 28',riskLevel:'Low'},
  {id:'M2',name:'Anita Singh',age:22,village:'Shivpur',trimester:2,weeksPregnant:20,nextCheckup:'May 2',riskLevel:'Medium'},
  {id:'M3',name:'Pooja Yadav',age:30,village:'Rampur',trimester:1,weeksPregnant:8,nextCheckup:'May 5',riskLevel:'Low'},
];

const DEPARTMENTS = ['General','Respiratory','Cardiology','Pediatrics','Orthopedics','Gynecology'];
const PRIORITY_COLORS = {
  Critical:{bg:'bg-red-500/10',text:'text-red-400',border:'border-red-500/30'},
  Urgent:{bg:'bg-amber-500/10',text:'text-amber-400',border:'border-amber-500/30'},
  Routine:{bg:'bg-emerald-500/10',text:'text-emerald-400',border:'border-emerald-500/30'},
};

const AshaDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [theme] = useState<'dark'|'light'>('dark');
  const [activeTab, setActiveTab] = useState<'visits'|'referral'|'maternal'|'messages'>('visits');
  const [aqi, setAqi] = useState<number|null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [referrals, setReferrals] = useState<QueueReferral[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({name:'',age:'',gender:'Male',village:'',symptoms:'',priority:'Routine' as 'Critical'|'Urgent'|'Routine',department:'General'});
  const [msgText, setMsgText] = useState('');
  const [msgLog, setMsgLog] = useState<{text:string;time:string;to:string}[]>([]);

  useEffect(()=>{const t=setInterval(()=>setCurrentTime(new Date()),1000);return()=>clearInterval(t);},[]);
  useEffect(()=>{
    fetchCurrentAQI().then(d=>setAqi(d.aqi)).catch(()=>{});
  },[]);

  const handleAddReferral = () => {
    if(!formData.name||!formData.age||!formData.symptoms) return;
    const newRef: QueueReferral = {
      id:`REF-${Date.now()}`, name:formData.name, age:parseInt(formData.age),
      gender:formData.gender, village:formData.village, symptoms:formData.symptoms,
      priority:formData.priority, department:formData.department, status:'pending',
    };
    setReferrals(r=>[newRef,...r]);
    setFormData({name:'',age:'',gender:'Male',village:'',symptoms:'',priority:'Routine',department:'General'});
    setShowForm(false);
  };

  const handleSendToDoctor = (id:string) => {
    setReferrals(r=>r.map(ref=>ref.id===id?{...ref,status:'sent' as const,sentAt:new Date().toLocaleTimeString(),doctor:'Dr. Sharma'}:ref));
  };

  const handleSendMsg = () => {
    if(!msgText.trim()) return;
    setMsgLog(l=>[{text:msgText,time:new Date().toLocaleTimeString(),to:'Community'},...l]);
    setMsgText('');
  };

  const css = {
    '--bg-main':theme==='dark'?'#050505':'#F8FAFC','--bg-surface':theme==='dark'?'#0F1115':'#FFF',
    '--text-primary':theme==='dark'?'#fff':'#0F172A','--text-secondary':theme==='dark'?'#9ca3af':'#64748B',
    '--border-main':theme==='dark'?'rgba(255,255,255,0.1)':'rgba(0,0,0,0.1)',
  } as React.CSSProperties;

  const completedVisits = MOCK_VISITS.filter(v=>v.status==='completed').length;

  return (
    <div className="min-h-screen flex" style={{...css,background:'var(--bg-main)',color:'var(--text-primary)'}}>
      {/* Sidebar */}
      <aside className="w-64 shrink-0 border-r flex flex-col" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
        <div className="p-5 border-b" style={{borderColor:'var(--border-main)'}}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center"><Icons.Heart className="w-5 h-5 text-amber-400"/></div>
            <div><div className="font-bold text-sm">ASHA Portal</div><div className="text-xs" style={{color:'var(--text-secondary)'}}>Community Health</div></div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {([['visits','Today\'s Visits',Icons.ClipboardList],['referral','Refer to Doctor',Icons.UserPlus],['maternal','Maternal Health',Icons.Baby],['messages','Messages',Icons.MessageSquare]] as const).map(([id,label,Icon])=>(
            <button key={id} onClick={()=>setActiveTab(id as any)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab===id?'bg-amber-500/15 text-amber-400':'hover:bg-white/5'}`} style={{color:activeTab===id?undefined:'var(--text-secondary)'}}>
              <Icon className="w-4 h-4"/>{label}
              {id==='referral'&&referrals.length>0&&<span className="ml-auto bg-amber-500/20 text-amber-400 text-xs px-2 py-0.5 rounded-full font-bold">{referrals.length}</span>}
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
            <h1 className="text-lg font-bold">Namaste, {user?.profile?.first_name||'ASHA Worker'} 🙏</h1>
            <span className="text-xs px-2 py-1 rounded-full bg-amber-500/10 text-amber-400 font-medium">Rampur Block</span>
          </div>
          <div className="flex items-center gap-3">
            {aqi!==null&&(
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ${aqi>200?'bg-red-500/10 text-red-400 animate-pulse':aqi>100?'bg-amber-500/10 text-amber-400':'bg-emerald-500/10 text-emerald-400'}`}>
                <Icons.Wind className="w-3 h-3"/>AQI {aqi}
              </div>
            )}
            <span className="text-xs font-mono" style={{color:'var(--text-secondary)'}}>{currentTime.toLocaleTimeString()}</span>
          </div>
        </header>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 p-6 pb-0">
          {[
            {label:'Visits Today',value:`${completedVisits}/${MOCK_VISITS.length}`,icon:Icons.ClipboardList,color:'#F59E0B'},
            {label:'Referrals Sent',value:referrals.filter(r=>r.status==='sent').length,icon:Icons.UserPlus,color:'#3B82F6'},
            {label:'Active Cases',value:12,icon:Icons.Users,color:'#8B5CF6'},
            {label:'Maternal Cases',value:MOCK_MATERNAL.length,icon:Icons.Baby,color:'#EC4899'},
          ].map((s,i)=>(
            <div key={i} className="p-4 rounded-xl border" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
              <div className="flex items-center justify-between mb-2"><span className="text-xs font-bold uppercase tracking-wider" style={{color:'var(--text-secondary)'}}>{s.label}</span><s.icon className="w-4 h-4" style={{color:s.color}}/></div>
              <div className="text-2xl font-bold" style={{color:s.color}}>{s.value}</div>
            </div>
          ))}
        </div>

        <div className="flex-1 p-6 overflow-auto">
          {/* VISITS TAB */}
          {activeTab==='visits'&&(
            <div className="space-y-3">
              <h2 className="text-lg font-bold flex items-center gap-2 mb-4"><Icons.ClipboardList className="w-5 h-5 text-amber-400"/>Today's Home Visits</h2>
              {MOCK_VISITS.map(v=>(
                <div key={v.id} className="flex items-center gap-4 p-4 rounded-xl border" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
                  <div className={`w-3 h-3 rounded-full ${v.status==='completed'?'bg-emerald-400':v.status==='pending'?'bg-amber-400':'bg-red-400'}`}/>
                  <div className="flex-1">
                    <div className="font-bold text-sm">{v.name} <span className="font-normal text-xs" style={{color:'var(--text-secondary)'}}>({v.age}y, {v.village})</span></div>
                    <div className="text-xs" style={{color:'var(--text-secondary)'}}>{v.type} • {v.time}</div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${v.status==='completed'?'bg-emerald-500/10 text-emerald-400':v.status==='pending'?'bg-amber-500/10 text-amber-400':'bg-red-500/10 text-red-400'}`}>{v.status}</span>
                  {v.status==='pending'&&<button onClick={()=>setActiveTab('referral')} className="text-xs px-3 py-1.5 rounded-lg bg-blue-500/20 text-blue-400 font-bold hover:bg-blue-500/30">Refer →</button>}
                </div>
              ))}
            </div>
          )}

          {/* REFERRAL TAB - Add Patient to Doctor Queue */}
          {activeTab==='referral'&&(
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-bold flex items-center gap-2"><Icons.UserPlus className="w-5 h-5 text-blue-400"/>Refer Patient to Doctor</h2>
                <button onClick={()=>setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/20 text-blue-400 text-sm font-bold hover:bg-blue-500/30 transition-all">
                  <Icons.Plus className="w-4 h-4"/>{showForm?'Cancel':'New Referral'}
                </button>
              </div>

              {/* Referral Form */}
              {showForm&&(
                <div className="p-5 rounded-xl border space-y-4" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
                  <h3 className="font-bold text-sm text-blue-400">Patient Details</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text-secondary)'}}>Patient Name *</label>
                      <input value={formData.name} onChange={e=>setFormData({...formData,name:e.target.value})} className="w-full px-3 py-2 rounded-lg border text-sm bg-transparent" style={{borderColor:'var(--border-main)'}} placeholder="Full name"/></div>
                    <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text-secondary)'}}>Age *</label>
                      <input type="number" value={formData.age} onChange={e=>setFormData({...formData,age:e.target.value})} className="w-full px-3 py-2 rounded-lg border text-sm bg-transparent" style={{borderColor:'var(--border-main)'}} placeholder="Age"/></div>
                    <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text-secondary)'}}>Gender</label>
                      <select value={formData.gender} onChange={e=>setFormData({...formData,gender:e.target.value})} className="w-full px-3 py-2 rounded-lg border text-sm bg-transparent" style={{borderColor:'var(--border-main)'}}><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></div>
                    <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text-secondary)'}}>Village</label>
                      <input value={formData.village} onChange={e=>setFormData({...formData,village:e.target.value})} className="w-full px-3 py-2 rounded-lg border text-sm bg-transparent" style={{borderColor:'var(--border-main)'}} placeholder="Village name"/></div>
                  </div>
                  <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text-secondary)'}}>Symptoms / Reason *</label>
                    <textarea value={formData.symptoms} onChange={e=>setFormData({...formData,symptoms:e.target.value})} className="w-full px-3 py-2 rounded-lg border text-sm bg-transparent" style={{borderColor:'var(--border-main)'}} rows={2} placeholder="Describe symptoms..."/></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text-secondary)'}}>Priority</label>
                      <select value={formData.priority} onChange={e=>setFormData({...formData,priority:e.target.value as any})} className="w-full px-3 py-2 rounded-lg border text-sm bg-transparent" style={{borderColor:'var(--border-main)'}}><option>Routine</option><option>Urgent</option><option>Critical</option></select></div>
                    <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text-secondary)'}}>Department</label>
                      <select value={formData.department} onChange={e=>setFormData({...formData,department:e.target.value})} className="w-full px-3 py-2 rounded-lg border text-sm bg-transparent" style={{borderColor:'var(--border-main)'}}>{DEPARTMENTS.map(d=><option key={d}>{d}</option>)}</select></div>
                  </div>
                  <button onClick={handleAddReferral} className="w-full py-3 rounded-xl bg-blue-500 text-white font-bold text-sm hover:bg-blue-600 transition-all flex items-center justify-center gap-2">
                    <Icons.Plus className="w-4 h-4"/>Add to Referral Queue
                  </button>
                </div>
              )}

              {/* Referral List */}
              {referrals.length>0?(
                <div className="space-y-3">
                  {referrals.map(r=>(
                    <div key={r.id} className={`p-4 rounded-xl border ${PRIORITY_COLORS[r.priority].border}`} style={{background:'var(--bg-surface)'}}>
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-10 rounded-full ${r.priority==='Critical'?'bg-red-500':r.priority==='Urgent'?'bg-amber-500':'bg-emerald-500'}`}/>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm">{r.name}</span>
                            <span className="text-xs" style={{color:'var(--text-secondary)'}}>({r.age}y, {r.gender})</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${PRIORITY_COLORS[r.priority].bg} ${PRIORITY_COLORS[r.priority].text}`}>{r.priority}</span>
                          </div>
                          <div className="text-xs mt-1" style={{color:'var(--text-secondary)'}}>{r.symptoms} • {r.department} • {r.village}</div>
                        </div>
                        {r.status==='pending'&&(
                          <button onClick={()=>handleSendToDoctor(r.id)} className="px-4 py-2 rounded-lg bg-blue-500 text-white text-xs font-bold hover:bg-blue-600 transition-all flex items-center gap-2">
                            <Icons.Send className="w-3 h-3"/>Send to Doctor
                          </button>
                        )}
                        {r.status==='sent'&&(
                          <div className="text-right">
                            <div className="text-xs text-emerald-400 font-bold flex items-center gap-1"><Icons.CheckCircle2 className="w-3 h-3"/>Sent</div>
                            <div className="text-xs" style={{color:'var(--text-secondary)'}}>to {r.doctor} at {r.sentAt}</div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ):(
                <div className="text-center py-16 rounded-xl border" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
                  <Icons.UserPlus className="w-12 h-12 mx-auto mb-3 text-blue-400/30"/>
                  <p className="text-sm font-medium" style={{color:'var(--text-secondary)'}}>No referrals yet</p>
                  <p className="text-xs mt-1" style={{color:'var(--text-secondary)'}}>Click "New Referral" to add a patient to the doctor's queue</p>
                </div>
              )}
            </div>
          )}

          {/* MATERNAL TAB */}
          {activeTab==='maternal'&&(
            <div className="space-y-3">
              <h2 className="text-lg font-bold flex items-center gap-2 mb-4"><Icons.Baby className="w-5 h-5 text-pink-400"/>Maternal Health Tracker</h2>
              {MOCK_MATERNAL.map(m=>(
                <div key={m.id} className="p-4 rounded-xl border" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
                  <div className="flex items-center justify-between mb-3">
                    <div><span className="font-bold text-sm">{m.name}</span><span className="text-xs ml-2" style={{color:'var(--text-secondary)'}}>({m.age}y, {m.village})</span></div>
                    <span className={`text-xs px-2 py-1 rounded-full font-bold ${m.riskLevel==='Low'?'bg-emerald-500/10 text-emerald-400':'bg-amber-500/10 text-amber-400'}`}>{m.riskLevel} Risk</span>
                  </div>
                  <div className="flex items-center gap-4 text-xs" style={{color:'var(--text-secondary)'}}>
                    <span>Trimester {m.trimester}</span><span>Week {m.weeksPregnant}/40</span><span>Next: {m.nextCheckup}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/5 mt-3"><div className="h-full rounded-full bg-pink-400 transition-all" style={{width:`${(m.weeksPregnant/40)*100}%`}}/></div>
                </div>
              ))}
            </div>
          )}

          {/* MESSAGES TAB */}
          {activeTab==='messages'&&(
            <div className="space-y-4">
              <h2 className="text-lg font-bold flex items-center gap-2 mb-4"><Icons.MessageSquare className="w-5 h-5 text-amber-400"/>Community Messages</h2>
              <div className="flex gap-2">
                <input value={msgText} onChange={e=>setMsgText(e.target.value)} onKeyDown={e=>e.key==='Enter'&&handleSendMsg()} className="flex-1 px-4 py-3 rounded-xl border text-sm bg-transparent" style={{borderColor:'var(--border-main)'}} placeholder="Type health advisory message..."/>
                <button onClick={handleSendMsg} className="px-5 py-3 rounded-xl bg-amber-500 text-white font-bold text-sm hover:bg-amber-600 transition-all"><Icons.Send className="w-4 h-4"/></button>
              </div>
              <div className="space-y-2">
                {msgLog.map((m,i)=>(
                  <div key={i} className="p-3 rounded-xl border" style={{background:'var(--bg-surface)',borderColor:'var(--border-main)'}}>
                    <div className="flex justify-between text-xs mb-1"><span className="text-amber-400 font-bold">To: {m.to}</span><span style={{color:'var(--text-secondary)'}}>{m.time}</span></div>
                    <p className="text-sm">{m.text}</p>
                  </div>
                ))}
                {msgLog.length===0&&<p className="text-center text-sm py-8" style={{color:'var(--text-secondary)'}}>No messages sent yet</p>}
              </div>
            </div>
          )}
        </div>
      </main>
      <ChatbotOverlay/>
    </div>
  );
};

export default AshaDashboard;
