// ╔══════════════════════════════════════════════════════════════════════╗
// ║   SMART CAMPUS NOTICE BOARD — ADMIN PANEL                           ║
// ║   Completely separate from Display Screens                          ║
// ╚══════════════════════════════════════════════════════════════════════╝

import { useState, useEffect, useRef } from "react";

// ── Shared Data Store (localStorage-based, syncs to display screens) ──────────
const STORE_KEY = "campus_notices_v2";
const POSTERS_KEY = "campus_posters_v2";

const DEFAULT_NOTICES = [
  { id:1, title:"Annual Symposium 2025", description:"National Level Technical Symposium – Register before March 20. All departments welcome. Prizes worth ₹1 Lakh.", department:"CSE", priority:"high", date:"2025-03-20", image:"https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80", active:true, createdAt: Date.now()-86400000 },
  { id:2, title:"Campus Placement Drive – TCS & Wipro", description:"TCS & Wipro visiting campus on March 25. Eligible: 2025 batch. Report to auditorium at 9 AM sharp with updated resume.", department:"Main Display", priority:"urgent", date:"2025-03-25", image:"https://images.unsplash.com/photo-1573164713988-8665fc963095?w=800&q=80", active:true, createdAt: Date.now()-3600000 },
  { id:3, title:"NAAC Peer Team Inspection", description:"NAAC peer team visiting on April 5. All departments must submit compliance reports by March 30.", department:"Academic Block", priority:"urgent", date:"2025-04-05", image:"", active:true, createdAt: Date.now()-7200000 },
  { id:4, title:"Final Year Project Expo – Registration Open", description:"Register your final year project for the expo. Submit abstracts at department office. Last date: March 28.", department:"AIDS", priority:"medium", date:"2025-03-28", image:"https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&q=80", active:true, createdAt: Date.now()-10800000 },
  { id:5, title:"Bridge Building Contest", description:"Inter-college civil engineering bridge building contest. Teams of 4 allowed. Register at civil dept office by March 22.", department:"Civil", priority:"medium", date:"2025-03-22", image:"", active:true, createdAt: Date.now()-14400000 },
  { id:6, title:"Robotics & Automation Workshop", description:"Two-day workshop on advanced robotics. Expert faculty from IIT Chennai. Limited seats – Fee: ₹500. Register now.", department:"Mechanical", priority:"high", date:"2025-03-18", image:"https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&q=80", active:true, createdAt: Date.now()-18000000 },
  { id:7, title:"IoT Hackathon 2025", description:"24-hour hackathon on Internet of Things. Cash prizes for top 3 teams. Open to all ECE & EEE students.", department:"ECE", priority:"high", date:"2025-03-30", image:"https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80", active:true, createdAt: Date.now()-21600000 },
  { id:8, title:"Power Systems & Renewable Energy Seminar", description:"Guest lecture on renewable energy. Resource person: Dr. K. Rajan, NIT Trichy. Venue: EEE Seminar Hall, 10 AM.", department:"EEE", priority:"medium", date:"2025-03-19", image:"", active:true, createdAt: Date.now()-25200000 },
  { id:9, title:"College Holiday – Holi Festival", description:"College holiday on March 14 on account of Holi. All classes and lab sessions rescheduled. Check notice board for updates.", department:"Main Display", priority:"low", date:"2025-03-14", image:"", active:true, createdAt: Date.now()-28800000 },
  { id:10, title:"Library 24×7 During Exam Season", description:"Library will remain open 24 hours during exam season starting April 1. Carry your ID card at all times.", department:"Academic Block", priority:"low", date:"2025-04-01", image:"", active:true, createdAt: Date.now()-32400000 },
];

const DEFAULT_POSTERS = [
  { id:1, title:"National Symposium 2025", url:"https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80", active:true, order:1 },
  { id:2, title:"Campus Life", url:"https://images.unsplash.com/photo-1562774053-701939374585?w=1200&q=80", active:true, order:2 },
  { id:3, title:"Innovation Hub", url:"https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1200&q=80", active:true, order:3 },
  { id:4, title:"Placement Drive", url:"https://images.unsplash.com/photo-1573164713988-8665fc963095?w=1200&q=80", active:true, order:4 },
  { id:5, title:"Tech Expo 2025", url:"https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80", active:true, order:5 },
];

const DEPARTMENTS = ["Main Display","CSE","AIDS","Civil","Mechanical","ECE","EEE","Academic Block"];

const DEPT_THEME = {
  "Main Display":  { c1:"#00d4ff", c2:"#0066ff", icon:"🏛️", label:"MAIN" },
  "CSE":           { c1:"#a855f7", c2:"#6366f1", icon:"💻", label:"CSE" },
  "AIDS":          { c1:"#ec4899", c2:"#f43f5e", icon:"🤖", label:"AIDS" },
  "Civil":         { c1:"#f59e0b", c2:"#ef4444", icon:"🏗️", label:"CIVIL" },
  "Mechanical":    { c1:"#10b981", c2:"#059669", icon:"⚙️", label:"MECH" },
  "ECE":           { c1:"#3b82f6", c2:"#06b6d4", icon:"📡", label:"ECE" },
  "EEE":           { c1:"#f97316", c2:"#eab308", icon:"⚡", label:"EEE" },
  "Academic Block":{ c1:"#8b5cf6", c2:"#a78bfa", icon:"📚", label:"ACAD" },
};

// ── Persistence helpers ────────────────────────────────────────────────────────
function loadNotices() {
  try { const d = localStorage.getItem(STORE_KEY); return d ? JSON.parse(d) : DEFAULT_NOTICES; } catch { return DEFAULT_NOTICES; }
}
function saveNotices(n) { try { localStorage.setItem(STORE_KEY, JSON.stringify(n)); } catch {} }
function loadPosters() {
  try { const d = localStorage.getItem(POSTERS_KEY); return d ? JSON.parse(d) : DEFAULT_POSTERS; } catch { return DEFAULT_POSTERS; }
}
function savePosters(p) { try { localStorage.setItem(POSTERS_KEY, JSON.stringify(p)); } catch {} }

// ── Utility ────────────────────────────────────────────────────────────────────
function useTime() {
  const [t, setT] = useState(new Date());
  useEffect(() => { const i = setInterval(() => setT(new Date()), 1000); return () => clearInterval(i); }, []);
  return t;
}
const pc = p => p === "urgent" ? "#ff2d55" : p === "high" ? "#ff9f0a" : p === "medium" ? "#30d158" : "#6b7280";
const pb = p => p === "urgent" ? "rgba(255,45,85,0.15)" : p === "high" ? "rgba(255,159,10,0.15)" : p === "medium" ? "rgba(48,209,88,0.12)" : "rgba(107,114,128,0.15)";

// ── CSS Injection ──────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;800;900&family=Rajdhani:wght@300;400;500;600;700&family=Exo+2:wght@300;400;500;600;700&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{background:#020817;color:#e2e8f0;font-family:'Rajdhani',sans-serif;}
  ::-webkit-scrollbar{width:4px;} ::-webkit-scrollbar-track{background:transparent;} ::-webkit-scrollbar-thumb{background:rgba(0,212,255,0.3);border-radius:2px;}
  input,select,textarea{font-family:'Rajdhani',sans-serif;}
  option{background:#0a0f2e;color:#fff;}
  @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
  @keyframes fadeIn{from{opacity:0}to{opacity:1}}
  @keyframes slideL{from{opacity:0;transform:translateX(-24px)}to{opacity:1;transform:translateX(0)}}
  @keyframes slideR{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:translateX(0)}}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
  @keyframes glow{0%,100%{box-shadow:0 0 20px rgba(0,212,255,0.3)}50%{box-shadow:0 0 40px rgba(0,212,255,0.7),0 0 80px rgba(0,212,255,0.3)}}
  @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
  @keyframes orb1{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(40px,30px) scale(1.2)}}
  @keyframes orb2{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(-30px,-40px) scale(1.3)}}
  @keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
  .nav-item:hover{background:rgba(255,255,255,0.06)!important;color:#fff!important;}
  .stat-card:hover{transform:translateY(-6px)!important;}
  .action-btn:hover{filter:brightness(1.15);}
  .table-row:hover{background:rgba(255,255,255,0.04)!important;}
  .poster-card:hover{transform:scale(1.03)!important;}
  .dept-btn:hover{transform:translateY(-4px)!important;filter:brightness(1.2)!important;}
`;

// ── Animated Background ────────────────────────────────────────────────────────
function BG() {
  return (
    <>
      <style>{CSS}</style>
      <div style={{position:"fixed",inset:0,zIndex:0,pointerEvents:"none",overflow:"hidden"}}>
        <div style={{position:"absolute",width:"70vw",height:"70vw",borderRadius:"50%",background:"radial-gradient(circle,rgba(0,212,255,0.06) 0%,transparent 65%)",top:"-20%",left:"-20%",animation:"orb1 12s ease-in-out infinite"}}/>
        <div style={{position:"absolute",width:"60vw",height:"60vw",borderRadius:"50%",background:"radial-gradient(circle,rgba(168,85,247,0.06) 0%,transparent 65%)",bottom:"-20%",right:"-20%",animation:"orb2 15s ease-in-out infinite"}}/>
        <div style={{position:"absolute",inset:0,backgroundImage:"linear-gradient(rgba(0,212,255,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,0.025) 1px,transparent 1px)",backgroundSize:"60px 60px"}}/>
      </div>
    </>
  );
}

// ── Login ──────────────────────────────────────────────────────────────────────
function Login({ onLogin }) {
  const [u,setU]=useState(""); const [p,setP]=useState(""); const [err,setErr]=useState(""); const [loading,setLoading]=useState(false);
  const go = () => {
    setLoading(true); setErr("");
    setTimeout(()=>{
      if(u==="admin"&&p==="admin123") onLogin();
      else { setErr("Invalid credentials"); setLoading(false); }
    },1000);
  };
  const inp = {width:"100%",background:"rgba(255,255,255,0.06)",border:"1px solid rgba(0,212,255,0.2)",borderRadius:10,padding:"13px 16px",color:"#fff",fontSize:15,outline:"none",transition:"all 0.3s"};
  return (
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",position:"relative"}}>
      <BG/>
      <div style={{position:"relative",zIndex:10,width:420,animation:"fadeUp 0.6s ease-out"}}>
        <div style={{textAlign:"center",marginBottom:36}}>
          <div style={{width:88,height:88,borderRadius:22,background:"linear-gradient(135deg,#00d4ff,#7c3aed)",margin:"0 auto 16px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:38,boxShadow:"0 0 40px rgba(0,212,255,0.5)",animation:"float 4s ease-in-out infinite"}}>🎓</div>
          <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:24,fontWeight:900,background:"linear-gradient(90deg,#00d4ff,#a855f7)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",letterSpacing:3}}>SMART CAMPUS</div>
          <div style={{color:"rgba(255,255,255,0.4)",fontSize:12,letterSpacing:4,marginTop:6}}>DIGITAL NOTICE BOARD SYSTEM</div>
        </div>
        <div style={{background:"rgba(255,255,255,0.04)",backdropFilter:"blur(24px)",border:"1px solid rgba(0,212,255,0.12)",borderRadius:20,padding:40}}>
          <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:18,fontWeight:700,color:"#fff",marginBottom:4,letterSpacing:2}}>ADMIN LOGIN</div>
          <div style={{color:"rgba(255,255,255,0.35)",fontSize:12,letterSpacing:1,marginBottom:28}}>Authorized Personnel Only</div>
          {err && <div style={{background:"rgba(255,45,85,0.12)",border:"1px solid rgba(255,45,85,0.35)",borderRadius:10,padding:"10px 16px",color:"#ff2d55",fontSize:13,marginBottom:20}}>⚠️ {err}</div>}
          {[["USERNAME","text",u,setU],["PASSWORD","password",p,setP]].map(([lbl,type,val,set])=>(
            <div key={lbl} style={{marginBottom:18}}>
              <div style={{color:"rgba(255,255,255,0.4)",fontSize:10,letterSpacing:3,marginBottom:7}}>{lbl}</div>
              <input type={type} value={val} onChange={e=>set(e.target.value)} onKeyDown={e=>e.key==="Enter"&&go()} placeholder={type==="password"?"••••••••":"admin"} style={inp}
                onFocus={e=>{e.target.style.border="1px solid rgba(0,212,255,0.6)";e.target.style.boxShadow="0 0 20px rgba(0,212,255,0.15)"}}
                onBlur={e=>{e.target.style.border="1px solid rgba(0,212,255,0.2)";e.target.style.boxShadow="none"}}/>
            </div>
          ))}
          <button onClick={go} disabled={loading} style={{width:"100%",padding:16,borderRadius:12,border:"none",background:"linear-gradient(135deg,#00d4ff,#7c3aed)",color:"#fff",fontSize:15,fontWeight:700,cursor:"pointer",letterSpacing:3,fontFamily:"'Orbitron',sans-serif",marginTop:8,boxShadow:"0 0 30px rgba(0,212,255,0.35)",transition:"all 0.3s",opacity:loading?0.7:1}}>
            {loading?"AUTHENTICATING...":"ENTER SYSTEM →"}
          </button>
          <div style={{textAlign:"center",marginTop:18,color:"rgba(255,255,255,0.25)",fontSize:11,letterSpacing:1}}>admin / admin123</div>
        </div>
      </div>
    </div>
  );
}

// ── Sidebar ────────────────────────────────────────────────────────────────────
const MENU = [
  {k:"dash",   icon:"◈", label:"Dashboard"},
  {k:"upload", icon:"⬆", label:"Upload Notice"},
  {k:"manage", icon:"≡", label:"Manage Notices"},
  {k:"posters",icon:"▣", label:"Poster Manager"},
  {k:"screens",icon:"⊞", label:"Display Screens"},
  {k:"settings",icon:"⚙",label:"Settings"},
];

function Sidebar({page,set,logout}) {
  const [hov,setHov]=useState(null);
  const time=useTime();
  return (
    <div style={{width:260,background:"rgba(2,8,23,0.97)",backdropFilter:"blur(30px)",borderRight:"1px solid rgba(0,212,255,0.08)",height:"100vh",display:"flex",flexDirection:"column",position:"fixed",left:0,top:0,zIndex:200}}>
      <div style={{padding:"24px 20px 20px",borderBottom:"1px solid rgba(0,212,255,0.08)"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
          <div style={{width:38,height:38,borderRadius:10,background:"linear-gradient(135deg,#00d4ff,#7c3aed)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,boxShadow:"0 0 16px rgba(0,212,255,0.4)"}}>🎓</div>
          <div>
            <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:13,fontWeight:800,background:"linear-gradient(90deg,#00d4ff,#a855f7)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",letterSpacing:2}}>SMART CAMPUS</div>
            <div style={{color:"rgba(255,255,255,0.3)",fontSize:9,letterSpacing:2}}>ADMIN PANEL</div>
          </div>
        </div>
        <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:11,color:"#00d4ff",letterSpacing:1,opacity:0.7,textAlign:"center",marginTop:4}}>
          {time.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit",second:"2-digit"})}
        </div>
      </div>
      <nav style={{flex:1,padding:"14px 10px",overflowY:"auto"}}>
        {MENU.map(m=>{
          const act=page===m.k;
          return (
            <div key={m.k} className="nav-item" onClick={()=>set(m.k)}
              onMouseEnter={()=>setHov(m.k)} onMouseLeave={()=>setHov(null)}
              style={{display:"flex",alignItems:"center",gap:12,padding:"11px 14px",borderRadius:10,marginBottom:3,cursor:"pointer",transition:"all 0.2s",
                background:act?"linear-gradient(135deg,rgba(0,212,255,0.15),rgba(124,58,237,0.15))":"transparent",
                border:act?"1px solid rgba(0,212,255,0.25)":"1px solid transparent",
                color:act?"#00d4ff":"rgba(255,255,255,0.55)"}}>
              <span style={{fontSize:15,width:20,textAlign:"center"}}>{m.icon}</span>
              <span style={{fontSize:14,fontWeight:act?600:400,letterSpacing:0.5}}>{m.label}</span>
              {act&&<div style={{marginLeft:"auto",width:6,height:6,borderRadius:"50%",background:"#00d4ff",boxShadow:"0 0 10px #00d4ff"}}/>}
            </div>
          );
        })}
      </nav>
      <div style={{padding:"14px 10px",borderTop:"1px solid rgba(0,212,255,0.08)"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,padding:"10px 14px",background:"rgba(255,255,255,0.04)",borderRadius:10,border:"1px solid rgba(255,255,255,0.06)",marginBottom:10}}>
          <div style={{width:34,height:34,borderRadius:"50%",background:"linear-gradient(135deg,#00d4ff,#7c3aed)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,boxShadow:"0 0 12px rgba(0,212,255,0.35)"}}>A</div>
          <div>
            <div style={{fontSize:13,fontWeight:600,color:"#fff"}}>Administrator</div>
            <div style={{fontSize:10,color:"rgba(255,255,255,0.35)",letterSpacing:1}}>SUPER ADMIN</div>
          </div>
          <div style={{marginLeft:"auto",width:8,height:8,borderRadius:"50%",background:"#30d158",boxShadow:"0 0 8px #30d158"}}/>
        </div>
        <button onClick={logout} style={{width:"100%",padding:"10px",borderRadius:9,border:"1px solid rgba(255,45,85,0.3)",background:"rgba(255,45,85,0.08)",color:"#ff2d55",cursor:"pointer",fontSize:13,fontWeight:600,letterSpacing:1,transition:"all 0.2s"}}
          onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,45,85,0.18)"}}
          onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,45,85,0.08)"}}>
          ⏻ LOGOUT
        </button>
      </div>
    </div>
  );
}

// ── Top Bar ────────────────────────────────────────────────────────────────────
function TopBar({page,notices}) {
  const names={dash:"Dashboard Overview",upload:"Upload Notice",manage:"Manage Notices",posters:"Poster Manager",screens:"Display Screens",settings:"System Settings"};
  const urgent=notices.filter(n=>n.active&&n.priority==="urgent").length;
  const time=useTime();
  return (
    <div style={{height:62,background:"rgba(2,8,23,0.92)",backdropFilter:"blur(20px)",borderBottom:"1px solid rgba(0,212,255,0.08)",display:"flex",alignItems:"center",paddingLeft:280,paddingRight:28,position:"fixed",top:0,left:0,right:0,zIndex:150}}>
      <div style={{flex:1}}>
        <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:17,fontWeight:700,color:"#fff",letterSpacing:1}}>{names[page]}</div>
        <div style={{fontSize:11,color:"rgba(255,255,255,0.35)",letterSpacing:1,marginTop:1}}>{time.toLocaleDateString("en-IN",{weekday:"long",year:"numeric",month:"long",day:"numeric"})}</div>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:12}}>
        {urgent>0&&<div style={{background:"rgba(255,45,85,0.12)",border:"1px solid rgba(255,45,85,0.35)",borderRadius:20,padding:"5px 14px",fontSize:11,color:"#ff2d55",fontWeight:700,letterSpacing:1,animation:"pulse 2s infinite"}}>🚨 {urgent} URGENT</div>}
        <div style={{background:"rgba(48,209,88,0.12)",border:"1px solid rgba(48,209,88,0.3)",borderRadius:20,padding:"5px 14px",fontSize:11,color:"#30d158",letterSpacing:1}}>● SYSTEM ONLINE</div>
        <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:14,fontWeight:700,color:"#00d4ff",background:"rgba(0,212,255,0.08)",border:"1px solid rgba(0,212,255,0.2)",borderRadius:10,padding:"6px 14px",letterSpacing:1}}>
          {time.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit",second:"2-digit"})}
        </div>
      </div>
    </div>
  );
}

// ── Stat Card ──────────────────────────────────────────────────────────────────
function Stat({label,val,icon,c,sub,delay=0}) {
  return (
    <div className="stat-card" style={{background:"rgba(255,255,255,0.03)",backdropFilter:"blur(20px)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:16,padding:22,cursor:"default",transition:"all 0.3s",animation:`fadeUp 0.5s ease-out ${delay}s both`}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
        <div>
          <div style={{color:"rgba(255,255,255,0.4)",fontSize:10,letterSpacing:2.5,marginBottom:10}}>{label}</div>
          <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:38,fontWeight:900,background:`linear-gradient(135deg,${c},#e2e8f0)`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",lineHeight:1}}>{val}</div>
          {sub&&<div style={{fontSize:11,color:"rgba(255,255,255,0.35)",marginTop:6}}>{sub}</div>}
        </div>
        <div style={{width:46,height:46,borderRadius:12,background:`${c}18`,border:`1px solid ${c}30`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,boxShadow:`0 0 20px ${c}25`}}>{icon}</div>
      </div>
    </div>
  );
}

// ── Dashboard ──────────────────────────────────────────────────────────────────
function Dashboard({notices,posters,setPage}) {
  const active=notices.filter(n=>n.active).length;
  const urgent=notices.filter(n=>n.priority==="urgent"&&n.active).length;
  const high=notices.filter(n=>n.priority==="high"&&n.active).length;
  return (
    <div style={{animation:"fadeIn 0.4s ease-out"}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:16,marginBottom:26}}>
        <Stat label="TOTAL NOTICES" val={notices.length} icon="📋" c="#00d4ff" sub="All departments" delay={0}/>
        <Stat label="ACTIVE NOTICES" val={active} icon="✅" c="#30d158" sub="Currently live" delay={0.05}/>
        <Stat label="URGENT ALERTS" val={urgent} icon="🚨" c="#ff2d55" sub="Immediate action" delay={0.1}/>
        <Stat label="HIGH PRIORITY" val={high} icon="⚡" c="#f59e0b" sub="Review soon" delay={0.15}/>
        <Stat label="ACTIVE POSTERS" val={posters.filter(p=>p.active).length} icon="🖼️" c="#a855f7" sub="Slideshow running" delay={0.2}/>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1.4fr 1fr",gap:20,marginBottom:20}}>
        {/* Recent notices */}
        <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:16,padding:24,animation:"slideL 0.5s ease-out"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
            <div style={{fontSize:14,fontWeight:700,color:"#fff",letterSpacing:1}}>Recent Notices</div>
            <button onClick={()=>setPage("manage")} style={{background:"rgba(0,212,255,0.1)",border:"1px solid rgba(0,212,255,0.25)",borderRadius:8,padding:"5px 12px",color:"#00d4ff",cursor:"pointer",fontSize:11,letterSpacing:1}}>View All →</button>
          </div>
          {notices.slice(0,6).map((n,i)=>(
            <div key={n.id} style={{display:"flex",alignItems:"center",gap:12,padding:"9px 0",borderBottom:"1px solid rgba(255,255,255,0.05)",animation:`slideL ${0.3+i*0.07}s ease-out`}}>
              <div style={{width:8,height:8,borderRadius:"50%",background:pc(n.priority),boxShadow:`0 0 8px ${pc(n.priority)}`,flexShrink:0,animation:n.priority==="urgent"?"pulse 1.5s infinite":"none"}}/>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:13,fontWeight:600,color:"#fff",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{n.title}</div>
                <div style={{fontSize:10,color:"rgba(255,255,255,0.35)",marginTop:1}}>{n.department} · {n.date}</div>
              </div>
              <div style={{background:pb(n.priority),border:`1px solid ${pc(n.priority)}40`,borderRadius:5,padding:"2px 8px",fontSize:9,color:pc(n.priority),flexShrink:0,letterSpacing:1,fontWeight:700}}>{n.priority.toUpperCase()}</div>
            </div>
          ))}
        </div>

        {/* Dept chart */}
        <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:16,padding:24,animation:"slideR 0.5s ease-out"}}>
          <div style={{fontSize:14,fontWeight:700,color:"#fff",letterSpacing:1,marginBottom:18}}>Department Activity</div>
          {DEPARTMENTS.map((d,i)=>{
            const cnt=notices.filter(n=>n.department===d&&n.active).length;
            const max=Math.max(...DEPARTMENTS.map(dd=>notices.filter(n=>n.department===dd&&n.active).length),1);
            const {c1,c2}=DEPT_THEME[d];
            return (
              <div key={d} style={{marginBottom:11,animation:`slideR ${0.3+i*0.05}s ease-out`}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                  <span style={{fontSize:11,color:"rgba(255,255,255,0.6)",letterSpacing:0.3}}>{d}</span>
                  <span style={{fontSize:11,color:c1,fontWeight:700}}>{cnt}</span>
                </div>
                <div style={{height:5,background:"rgba(255,255,255,0.06)",borderRadius:3,overflow:"hidden"}}>
                  <div style={{height:"100%",width:`${cnt?(cnt/max)*100:4}%`,background:`linear-gradient(90deg,${c1},${c2})`,borderRadius:3,transition:"width 1.2s ease-out",boxShadow:`0 0 8px ${c1}55`}}/>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick actions */}
      <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:16,padding:22}}>
        <div style={{fontSize:14,fontWeight:700,color:"#fff",letterSpacing:1,marginBottom:16}}>Quick Actions</div>
        <div style={{display:"flex",gap:12}}>
          {[{l:"Upload Notice",i:"⬆",c:"#00d4ff",p:"upload"},{l:"Manage Notices",i:"≡",c:"#a855f7",p:"manage"},{l:"Manage Posters",i:"▣",c:"#f59e0b",p:"posters"},{l:"Display Screens",i:"⊞",c:"#30d158",p:"screens"}].map(a=>(
            <button key={a.l} onClick={()=>setPage(a.p)} className="action-btn" style={{flex:1,padding:"13px",borderRadius:10,border:`1px solid ${a.c}30`,background:`${a.c}0e`,color:a.c,cursor:"pointer",fontSize:13,fontWeight:600,letterSpacing:0.8,transition:"all 0.2s"}}>
              {a.i} {a.l}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Upload ─────────────────────────────────────────────────────────────────────
function Upload({onAdd}) {
  const [f,setF]=useState({title:"",description:"",department:"CSE",priority:"medium",date:"",image:""});
  const [ok,setOk]=useState(false); const [drag,setDrag]=useState(false);
  const s=(k,v)=>setF(x=>({...x,[k]:v}));
  const submit=()=>{
    if(!f.title||!f.description||!f.date) return;
    onAdd({...f,id:Date.now(),active:true,createdAt:Date.now()});
    setOk(true); setTimeout(()=>{setOk(false);setF({title:"",description:"",department:"CSE",priority:"medium",date:"",image:""});},2200);
  };
  const inp={width:"100%",background:"rgba(255,255,255,0.05)",border:"1px solid rgba(0,212,255,0.15)",borderRadius:10,padding:"11px 15px",color:"#fff",fontSize:14,outline:"none",transition:"all 0.3s"};
  const fo=e=>{e.target.style.border="1px solid rgba(0,212,255,0.55)";e.target.style.boxShadow="0 0 16px rgba(0,212,255,0.12)"};
  const fb=e=>{e.target.style.border="1px solid rgba(0,212,255,0.15)";e.target.style.boxShadow="none"};
  const Lbl=({t,ch})=><div style={{marginBottom:18}}><div style={{color:"rgba(255,255,255,0.4)",fontSize:9,letterSpacing:2.5,marginBottom:7}}>{t}</div>{ch}</div>;
  return (
    <div style={{animation:"fadeIn 0.4s ease-out"}}>
      {ok&&<div style={{position:"fixed",top:72,right:24,background:"linear-gradient(135deg,rgba(16,185,129,0.95),rgba(5,150,105,0.95))",backdropFilter:"blur(20px)",border:"1px solid rgba(16,185,129,0.5)",borderRadius:12,padding:"14px 22px",color:"#fff",fontWeight:700,zIndex:999,animation:"slideR 0.4s ease-out",boxShadow:"0 0 30px rgba(16,185,129,0.4)",fontSize:14}}>✓ Notice published successfully!</div>}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:22}}>
        <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:16,padding:26}}>
          <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:15,fontWeight:700,color:"#fff",letterSpacing:2,marginBottom:24}}>NEW NOTICE</div>
          <Lbl t="NOTICE TITLE *"><input value={f.title} onChange={e=>s("title",e.target.value)} placeholder="Enter title..." style={inp} onFocus={fo} onBlur={fb}/></Lbl>
          <Lbl t="DESCRIPTION *"><textarea value={f.description} onChange={e=>s("description",e.target.value)} placeholder="Full notice content..." rows={4} style={{...inp,resize:"vertical"}} onFocus={fo} onBlur={fb}/></Lbl>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
            <Lbl t="DEPARTMENT"><select value={f.department} onChange={e=>s("department",e.target.value)} style={{...inp,cursor:"pointer"}}>{DEPARTMENTS.map(d=><option key={d}>{d}</option>)}</select></Lbl>
            <Lbl t="PRIORITY"><select value={f.priority} onChange={e=>s("priority",e.target.value)} style={{...inp,cursor:"pointer"}}>{["urgent","high","medium","low"].map(p=><option key={p}>{p}</option>)}</select></Lbl>
          </div>
          <Lbl t="SCHEDULE DATE *"><input type="date" value={f.date} onChange={e=>s("date",e.target.value)} style={inp} onFocus={fo} onBlur={fb}/></Lbl>
          <Lbl t="IMAGE URL (OPTIONAL)"><input value={f.image} onChange={e=>s("image",e.target.value)} placeholder="https://..." style={inp} onFocus={fo} onBlur={fb}/></Lbl>
          <div onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false)}}
            style={{border:`2px dashed ${drag?"#00d4ff":"rgba(0,212,255,0.2)"}`,borderRadius:12,padding:22,textAlign:"center",transition:"all 0.3s",background:drag?"rgba(0,212,255,0.06)":"transparent",marginBottom:22,cursor:"pointer"}}>
            <div style={{fontSize:24,marginBottom:6}}>📎</div>
            <div style={{color:"rgba(255,255,255,0.4)",fontSize:12}}>Drag & drop image · or paste URL above</div>
          </div>
          <div style={{display:"flex",gap:12}}>
            <button onClick={submit} style={{flex:1,padding:"13px",borderRadius:10,border:"none",background:"linear-gradient(135deg,#00d4ff,#7c3aed)",color:"#fff",cursor:"pointer",fontSize:14,fontWeight:700,letterSpacing:2,fontFamily:"'Orbitron',sans-serif",boxShadow:"0 0 25px rgba(0,212,255,0.3)",transition:"all 0.3s"}}>PUBLISH →</button>
          </div>
        </div>
        {/* Preview */}
        <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:16,padding:26}}>
          <div style={{fontSize:14,fontWeight:700,color:"#fff",letterSpacing:1,marginBottom:22}}>LIVE PREVIEW</div>
          <div style={{background:`${DEPT_THEME[f.department]?.c1||"#00d4ff"}08`,border:`1px solid ${DEPT_THEME[f.department]?.c1||"#00d4ff"}25`,borderRadius:14,overflow:"hidden"}}>
            {f.image&&<img src={f.image} alt="" style={{width:"100%",height:170,objectFit:"cover"}} onError={e=>e.target.style.display="none"}/>}
            <div style={{padding:20}}>
              <div style={{display:"flex",gap:8,marginBottom:12,flexWrap:"wrap"}}>
                <span style={{background:pb(f.priority),border:`1px solid ${pc(f.priority)}40`,borderRadius:6,padding:"3px 10px",fontSize:10,color:pc(f.priority),letterSpacing:1,fontWeight:700}}>{f.priority.toUpperCase()}</span>
                <span style={{background:`${DEPT_THEME[f.department]?.c1||"#00d4ff"}15`,border:`1px solid ${DEPT_THEME[f.department]?.c1||"#00d4ff"}35`,borderRadius:6,padding:"3px 10px",fontSize:10,color:DEPT_THEME[f.department]?.c1||"#00d4ff"}}>{f.department}</span>
              </div>
              <div style={{fontSize:20,fontWeight:700,color:"#fff",marginBottom:10,lineHeight:1.3}}>{f.title||"Notice Title"}</div>
              <div style={{color:"rgba(255,255,255,0.6)",fontSize:13,lineHeight:1.65}}>{f.description||"Notice description will appear here..."}</div>
              <div style={{marginTop:14,color:"rgba(255,255,255,0.35)",fontSize:11}}>📅 {f.date||"—"}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Manage ─────────────────────────────────────────────────────────────────────
function Manage({notices,setNotices}) {
  const [q,setQ]=useState(""); const [d,setD]=useState("All"); const [pg,setPg]=useState(1);
  const PER=7;
  const filt=notices.filter(n=>(d==="All"||n.department===d)&&(n.title.toLowerCase().includes(q.toLowerCase())||n.department.toLowerCase().includes(q.toLowerCase())));
  const pages=Math.ceil(filt.length/PER); const shown=filt.slice((pg-1)*PER,pg*PER);
  const toggle=id=>{ const upd=notices.map(n=>n.id===id?{...n,active:!n.active}:n); setNotices(upd); saveNotices(upd); };
  const del=id=>{ const upd=notices.filter(n=>n.id!==id); setNotices(upd); saveNotices(upd); };
  return (
    <div style={{animation:"fadeIn 0.4s ease-out"}}>
      <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:14,padding:18,marginBottom:18,display:"flex",gap:12,alignItems:"center"}}>
        <input value={q} onChange={e=>{setQ(e.target.value);setPg(1);}} placeholder="🔍  Search notices..." style={{flex:1,background:"rgba(255,255,255,0.05)",border:"1px solid rgba(0,212,255,0.15)",borderRadius:9,padding:"9px 14px",color:"#fff",fontSize:13,outline:"none"}}/>
        <select value={d} onChange={e=>{setD(e.target.value);setPg(1);}} style={{background:"rgba(255,255,255,0.05)",border:"1px solid rgba(0,212,255,0.15)",borderRadius:9,padding:"9px 14px",color:"#fff",fontSize:12,outline:"none",cursor:"pointer"}}>
          <option value="All">All Departments</option>
          {DEPARTMENTS.map(dep=><option key={dep}>{dep}</option>)}
        </select>
        <div style={{color:"rgba(255,255,255,0.35)",fontSize:12,whiteSpace:"nowrap"}}>{filt.length} results</div>
      </div>
      <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:14,overflow:"hidden"}}>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead><tr style={{borderBottom:"1px solid rgba(255,255,255,0.07)"}}>
            {["Title & Department","Priority","Date","Status","Action"].map(h=><th key={h} style={{padding:"12px 18px",textAlign:"left",color:"rgba(255,255,255,0.35)",fontSize:9,letterSpacing:2.5,fontWeight:600}}>{h}</th>)}
          </tr></thead>
          <tbody>
            {shown.map((n,i)=>(
              <tr key={n.id} className="table-row" style={{borderBottom:"1px solid rgba(255,255,255,0.04)",animation:`slideL ${0.1+i*0.05}s ease-out`,transition:"background 0.2s",background:"transparent"}}>
                <td style={{padding:"13px 18px"}}>
                  <div style={{fontSize:13,fontWeight:600,color:"#fff",marginBottom:3}}>{n.title}</div>
                  <div style={{display:"flex",gap:6,alignItems:"center"}}>
                    <span style={{fontSize:9,color:DEPT_THEME[n.department]?.c1||"#00d4ff",background:`${DEPT_THEME[n.department]?.c1||"#00d4ff"}12`,border:`1px solid ${DEPT_THEME[n.department]?.c1||"#00d4ff"}30`,borderRadius:5,padding:"1px 7px",letterSpacing:0.5}}>{n.department}</span>
                    <span style={{fontSize:10,color:"rgba(255,255,255,0.35)"}}>{n.description.substring(0,55)}...</span>
                  </div>
                </td>
                <td style={{padding:"13px 18px"}}><span style={{background:pb(n.priority),border:`1px solid ${pc(n.priority)}40`,borderRadius:6,padding:"3px 9px",fontSize:9,color:pc(n.priority),letterSpacing:1,fontWeight:700}}>{n.priority.toUpperCase()}</span></td>
                <td style={{padding:"13px 18px",color:"rgba(255,255,255,0.45)",fontSize:12}}>{n.date}</td>
                <td style={{padding:"13px 18px"}}>
                  <div onClick={()=>toggle(n.id)} style={{width:42,height:22,borderRadius:11,background:n.active?"linear-gradient(135deg,#30d158,#059669)":"rgba(255,255,255,0.1)",cursor:"pointer",position:"relative",transition:"all 0.3s",boxShadow:n.active?"0 0 12px rgba(48,209,88,0.4)":"none"}}>
                    <div style={{width:16,height:16,borderRadius:"50%",background:"#fff",position:"absolute",top:3,left:n.active?23:3,transition:"all 0.3s"}}/>
                  </div>
                </td>
                <td style={{padding:"13px 18px"}}>
                  <button onClick={()=>del(n.id)} style={{background:"rgba(255,45,85,0.1)",border:"1px solid rgba(255,45,85,0.3)",borderRadius:7,padding:"5px 12px",color:"#ff2d55",cursor:"pointer",fontSize:12,transition:"all 0.2s"}}
                    onMouseEnter={e=>e.currentTarget.style.background="rgba(255,45,85,0.22)"}
                    onMouseLeave={e=>e.currentTarget.style.background="rgba(255,45,85,0.1)"}>🗑 Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {pages>1&&<div style={{padding:"14px 18px",display:"flex",gap:8,justifyContent:"center",borderTop:"1px solid rgba(255,255,255,0.06)"}}>
          {Array.from({length:pages},(_,i)=>i+1).map(p=>(
            <button key={p} onClick={()=>setPg(p)} style={{width:34,height:34,borderRadius:8,border:`1px solid ${p===pg?"rgba(0,212,255,0.5)":"rgba(255,255,255,0.1)"}`,background:p===pg?"rgba(0,212,255,0.15)":"transparent",color:p===pg?"#00d4ff":"rgba(255,255,255,0.45)",cursor:"pointer",fontSize:13,fontWeight:p===pg?700:400,transition:"all 0.2s"}}>{p}</button>
          ))}
        </div>}
      </div>
    </div>
  );
}

// ── Posters ────────────────────────────────────────────────────────────────────
function Posters({posters,setPosters}) {
  const [url,setUrl]=useState(""); const [title,setTitle]=useState("");
  const add=()=>{ if(!url||!title) return; const upd=[...posters,{id:Date.now(),title,url,active:true,order:posters.length+1}]; setPosters(upd); savePosters(upd); setUrl(""); setTitle(""); };
  const del=id=>{ const upd=posters.filter(p=>p.id!==id); setPosters(upd); savePosters(upd); };
  const tog=id=>{ const upd=posters.map(p=>p.id===id?{...p,active:!p.active}:p); setPosters(upd); savePosters(upd); };
  return (
    <div style={{animation:"fadeIn 0.4s ease-out"}}>
      <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:14,padding:22,marginBottom:22}}>
        <div style={{fontSize:14,fontWeight:700,color:"#fff",letterSpacing:1,marginBottom:16}}>ADD NEW POSTER</div>
        <div style={{display:"flex",gap:12}}>
          <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Poster title..." style={{flex:1,background:"rgba(255,255,255,0.05)",border:"1px solid rgba(0,212,255,0.15)",borderRadius:9,padding:"11px 14px",color:"#fff",fontSize:13,outline:"none"}}/>
          <input value={url} onChange={e=>setUrl(e.target.value)} placeholder="Image URL (unsplash, etc.)..." style={{flex:2.5,background:"rgba(255,255,255,0.05)",border:"1px solid rgba(0,212,255,0.15)",borderRadius:9,padding:"11px 14px",color:"#fff",fontSize:13,outline:"none"}}/>
          <button onClick={add} style={{padding:"11px 24px",borderRadius:9,border:"none",background:"linear-gradient(135deg,#00d4ff,#7c3aed)",color:"#fff",cursor:"pointer",fontSize:13,fontWeight:700,letterSpacing:1,boxShadow:"0 0 20px rgba(0,212,255,0.3)"}}>+ ADD</button>
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16}}>
        {posters.map((p,i)=>(
          <div key={p.id} className="poster-card" style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:14,overflow:"hidden",transition:"all 0.3s",animation:`fadeUp ${0.2+i*0.07}s ease-out`}}>
            <div style={{position:"relative",height:150}}>
              <img src={p.url} alt={p.title} style={{width:"100%",height:"100%",objectFit:"cover",opacity:p.active?1:0.35,transition:"opacity 0.3s"}} onError={e=>{e.target.src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='80'%3E%3Crect fill='%23111827'/%3E%3Ctext x='50%25' y='50%25' fill='%23374151' text-anchor='middle' dy='.3em' font-size='12'%3ENo Image%3C/text%3E%3C/svg%3E"}}/>
              <div style={{position:"absolute",top:8,right:8,background:p.active?"rgba(48,209,88,0.9)":"rgba(255,45,85,0.9)",borderRadius:20,padding:"2px 9px",fontSize:9,color:"#fff",fontWeight:700,letterSpacing:1}}>{p.active?"● LIVE":"◯ OFF"}</div>
            </div>
            <div style={{padding:"13px 14px"}}>
              <div style={{fontSize:12,fontWeight:600,color:"#fff",marginBottom:10,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{p.title}</div>
              <div style={{display:"flex",gap:8}}>
                <button onClick={()=>tog(p.id)} style={{flex:1,padding:"7px",borderRadius:7,border:`1px solid ${p.active?"rgba(255,45,85,0.35)":"rgba(48,209,88,0.35)"}`,background:p.active?"rgba(255,45,85,0.1)":"rgba(48,209,88,0.1)",color:p.active?"#ff2d55":"#30d158",cursor:"pointer",fontSize:10,letterSpacing:1,fontWeight:600,transition:"all 0.2s"}}>{p.active?"PAUSE":"START"}</button>
                <button onClick={()=>del(p.id)} style={{padding:"7px 10px",borderRadius:7,border:"1px solid rgba(255,45,85,0.3)",background:"rgba(255,45,85,0.08)",color:"#ff2d55",cursor:"pointer",fontSize:13,transition:"all 0.2s"}}>🗑</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Display Screens Page ───────────────────────────────────────────────────────
function Screens({notices}) {
  const openDisplay = (dept) => {
    // Opens the Display Screen in a NEW window/tab — completely separate from admin
    const params = new URLSearchParams({ dept });
    // In production, this would open /display?dept=CSE
    // For demo we store the dept in localStorage and open a new window
    localStorage.setItem("campus_display_dept", dept);
    const url = window.location.href.replace(/#.*$/, "") + "#display=" + encodeURIComponent(dept);
    window.open(url, "_blank", "fullscreen=yes,scrollbars=no,toolbar=no,menubar=no,location=no,status=no");
  };
  return (
    <div style={{animation:"fadeIn 0.4s ease-out"}}>
      <div style={{background:"rgba(0,212,255,0.06)",border:"1px solid rgba(0,212,255,0.2)",borderRadius:12,padding:"14px 20px",marginBottom:22}}>
        <div style={{fontSize:13,color:"rgba(255,255,255,0.7)"}}>
          <strong style={{color:"#00d4ff"}}>📡 Note:</strong> Click "LAUNCH DISPLAY" to open the department's digital signage screen in a <strong>separate fullscreen window</strong>. The display screen has no admin UI — it runs in pure kiosk mode with auto-scroll and auto-refresh.
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16}}>
        {DEPARTMENTS.map((d,i)=>{
          const cnt=notices.filter(n=>n.department===d&&n.active).length;
          const {c1,c2,icon,label}=DEPT_THEME[d];
          return (
            <div key={d} className="dept-btn" style={{background:"rgba(255,255,255,0.03)",border:`1px solid ${c1}18`,borderRadius:16,padding:22,cursor:"pointer",transition:"all 0.3s",animation:`fadeUp ${0.2+i*0.07}s ease-out`}}>
              <div style={{width:52,height:52,borderRadius:14,background:`linear-gradient(135deg,${c1}22,${c2}22)`,border:`1px solid ${c1}35`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,marginBottom:14,boxShadow:`0 0 20px ${c1}20`}}>{icon}</div>
              <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:11,fontWeight:700,color:"#fff",letterSpacing:2,marginBottom:4}}>{label}</div>
              <div style={{fontSize:12,color:"rgba(255,255,255,0.4)",marginBottom:12}}>{d}</div>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
                <span style={{fontSize:11,color:c1,fontWeight:600}}>{cnt} active notices</span>
                <span style={{width:7,height:7,borderRadius:"50%",background:"#30d158",display:"inline-block",boxShadow:"0 0 8px #30d158"}}/>
              </div>
              <button onClick={()=>openDisplay(d)} style={{width:"100%",padding:"10px",borderRadius:9,border:`1px solid ${c1}40`,background:`${c1}12`,color:c1,cursor:"pointer",fontSize:11,fontWeight:700,letterSpacing:1.5,transition:"all 0.2s",fontFamily:"'Orbitron',sans-serif"}}>
                ▶ LAUNCH DISPLAY
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Settings ───────────────────────────────────────────────────────────────────
function Settings() {
  const [refresh,setRefresh]=useState(30);
  const [scroll,setScroll]=useState(8);
  const T=({v,s})=>(
    <div onClick={()=>s(!v)} style={{width:46,height:25,borderRadius:13,background:v?"linear-gradient(135deg,#00d4ff,#7c3aed)":"rgba(255,255,255,0.1)",cursor:"pointer",position:"relative",transition:"all 0.3s",boxShadow:v?"0 0 14px rgba(0,212,255,0.4)":"none",flexShrink:0}}>
      <div style={{width:19,height:19,borderRadius:"50%",background:"#fff",position:"absolute",top:3,left:v?24:3,transition:"all 0.3s"}}/>
    </div>
  );
  const [st,setSt]=useState({kiosk:true,ticker:true,sound:true,dark:true,autoScroll:true});
  const t=k=>setSt(x=>({...x,[k]:!x[k]}));
  const Row=({l,s,k})=>(
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"14px 0",borderBottom:"1px solid rgba(255,255,255,0.05)"}}>
      <div><div style={{fontSize:13,fontWeight:600,color:"#fff"}}>{l}</div>{s&&<div style={{fontSize:11,color:"rgba(255,255,255,0.35)",marginTop:2}}>{s}</div>}</div>
      <T v={st[k]} s={()=>t(k)}/>
    </div>
  );
  return (
    <div style={{animation:"fadeIn 0.4s ease-out",display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
      <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:16,padding:24}}>
        <div style={{fontSize:14,fontWeight:700,color:"#fff",letterSpacing:1,marginBottom:20}}>DISPLAY SETTINGS</div>
        <Row l="Kiosk Mode" s="Auto-fullscreen when display opens" k="kiosk"/>
        <Row l="Auto Scroll" s="Notices scroll automatically" k="autoScroll"/>
        <Row l="News Ticker" s="Scrolling text at bottom" k="ticker"/>
        <Row l="Sound Alerts" s="Alert for urgent notices" k="sound"/>
        <Row l="Dark Theme" s="Dark background for displays" k="dark"/>
        <div style={{padding:"14px 0",borderBottom:"1px solid rgba(255,255,255,0.05)"}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}><span style={{fontSize:13,fontWeight:600,color:"#fff"}}>Auto-Refresh</span><span style={{color:"#00d4ff",fontFamily:"'Orbitron',sans-serif",fontWeight:700}}>{refresh}s</span></div>
          <input type="range" min={10} max={120} value={refresh} onChange={e=>setRefresh(+e.target.value)} style={{width:"100%"}}/>
        </div>
        <div style={{padding:"14px 0"}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}><span style={{fontSize:13,fontWeight:600,color:"#fff"}}>Notice Scroll Speed</span><span style={{color:"#00d4ff",fontFamily:"'Orbitron',sans-serif",fontWeight:700}}>{scroll}s</span></div>
          <input type="range" min={3} max={30} value={scroll} onChange={e=>setScroll(+e.target.value)} style={{width:"100%"}}/>
        </div>
      </div>
      <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:16,padding:24}}>
        <div style={{fontSize:14,fontWeight:700,color:"#fff",letterSpacing:1,marginBottom:20}}>SYSTEM INFO</div>
        {[["System Status","● Online","#30d158"],["Version","v2.0.0","#00d4ff"],["Display Screens","8 Active","#a855f7"],["Last Sync","Just now","#00d4ff"],["Uptime","Running 24/7","#30d158"],["Storage","localStorage","#f59e0b"]].map(([k,v,c])=>(
          <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"11px 0",borderBottom:"1px solid rgba(255,255,255,0.05)"}}>
            <span style={{color:"rgba(255,255,255,0.45)",fontSize:12}}>{k}</span>
            <span style={{color:c,fontSize:12,fontWeight:600}}>{v}</span>
          </div>
        ))}
        <div style={{marginTop:18,padding:14,background:"rgba(0,212,255,0.06)",border:"1px solid rgba(0,212,255,0.2)",borderRadius:10}}>
          <div style={{fontSize:11,color:"rgba(255,255,255,0.5)",lineHeight:1.6}}>
            💡 Notices are saved to <strong style={{color:"#00d4ff"}}>localStorage</strong> and automatically synced to all display screens opened from this admin panel.
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Admin App Root ─────────────────────────────────────────────────────────────
export default function AdminApp() {
  const [auth,setAuth]=useState(false);
  const [page,setPage]=useState("dash");
  const [notices,setNotices]=useState(loadNotices);
  const [posters,setPosters]=useState(loadPosters);

  // Sync notices to localStorage whenever they change
  useEffect(()=>{ saveNotices(notices); },[notices]);
  useEffect(()=>{ savePosters(posters); },[posters]);

  useEffect(()=>{
    const link=document.createElement("link");
    link.href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;800;900&family=Rajdhani:wght@300;400;500;600;700&display=swap";
    link.rel="stylesheet"; document.head.appendChild(link);
  },[]);

  if(!auth) return <Login onLogin={()=>setAuth(true)}/>;

  return (
    <div style={{background:"#020817",minHeight:"100vh",color:"#e2e8f0",position:"relative"}}>
      <BG/>
      <Sidebar page={page} set={setPage} logout={()=>setAuth(false)}/>
      <TopBar page={page} notices={notices}/>
      <main style={{marginLeft:260,marginTop:62,padding:26,minHeight:"calc(100vh - 62px)",position:"relative",zIndex:5}}>
        {page==="dash"    && <Dashboard notices={notices} posters={posters} setPage={setPage}/>}
        {page==="upload"  && <Upload onAdd={n=>{const u=[n,...notices];setNotices(u);}}/>}
        {page==="manage"  && <Manage notices={notices} setNotices={setNotices}/>}
        {page==="posters" && <Posters posters={posters} setPosters={setPosters}/>}
        {page==="screens" && <Screens notices={notices}/>}
        {page==="settings"&& <Settings/>}
      </main>
    </div>
  );
}
