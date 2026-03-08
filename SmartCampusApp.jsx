// ╔══════════════════════════════════════════════════════════════════════╗
// ║   SMART CAMPUS — MAIN ENTRY POINT                                   ║
// ║                                                                      ║
// ║   URL Routing:                                                       ║
// ║   /               → Admin Panel (login required)                    ║
// ║   /#display=CSE   → CSE Display Screen (fullscreen, no admin UI)    ║
// ║   /#display=ECE   → ECE Display Screen                              ║
// ║   /#display=Main Display → Main Display Screen                      ║
// ║                                                                      ║
// ║   On Raspberry Pi: Open different URLs on each monitor              ║
// ╚══════════════════════════════════════════════════════════════════════╝

import { useState, useEffect } from "react";

// Import both apps
// In a real build these would be in separate files:
// import AdminApp from "./AdminPanel";
// import DisplayScreen from "./DisplayScreen";

// ─── For this demo, both are inlined below ────────────────────────────────────

// ══════════════════════════════════════════════════════════════════════════════
//  SHARED CONSTANTS
// ══════════════════════════════════════════════════════════════════════════════
const STORE_KEY   = "campus_notices_v2";
const POSTERS_KEY = "campus_posters_v2";

const DEPARTMENTS = ["Main Display","CSE","AIDS","Civil","Mechanical","ECE","EEE","Academic Block"];
const DEPT_THEME = {
  "Main Display":  { c1:"#00d4ff", c2:"#0066ff", c3:"#001a33", icon:"🏛️", short:"MAIN DISPLAY" },
  "CSE":           { c1:"#a855f7", c2:"#6366f1", c3:"#1a0033", icon:"💻", short:"COMPUTER SCIENCE & ENGINEERING" },
  "AIDS":          { c1:"#ec4899", c2:"#f43f5e", c3:"#2d0010", icon:"🤖", short:"AI & DATA SCIENCE" },
  "Civil":         { c1:"#f59e0b", c2:"#ef4444", c3:"#2d1500", icon:"🏗️", short:"CIVIL ENGINEERING" },
  "Mechanical":    { c1:"#10b981", c2:"#059669", c3:"#001a0d", icon:"⚙️", short:"MECHANICAL ENGINEERING" },
  "ECE":           { c1:"#3b82f6", c2:"#06b6d4", c3:"#001833", icon:"📡", short:"ELECTRONICS & COMMUNICATION" },
  "EEE":           { c1:"#f97316", c2:"#eab308", c3:"#2d1400", icon:"⚡", short:"ELECTRICAL & ELECTRONICS" },
  "Academic Block":{ c1:"#8b5cf6", c2:"#a78bfa", c3:"#0f0020", icon:"📚", short:"ACADEMIC BLOCK" },
};

const DEFAULT_NOTICES = [
  { id:1,  title:"Campus Placement Drive – TCS & Wipro",     description:"TCS & Wipro visiting campus on March 25. Eligible: 2025 batch. Report to auditorium at 9 AM sharp with updated resume and college ID.",                                  department:"Main Display",  priority:"urgent", date:"2025-03-25", image:"https://images.unsplash.com/photo-1573164713988-8665fc963095?w=1200&q=80", active:true, createdAt:Date.now()-3600000 },
  { id:2,  title:"Annual Symposium 2025",                    description:"National Level Technical Symposium – Register before March 20. All departments welcome. Prizes worth ₹1 Lakh. Individual and team events available.",                    department:"CSE",           priority:"high",   date:"2025-03-20", image:"https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80", active:true, createdAt:Date.now()-86400000 },
  { id:3,  title:"NAAC Peer Team Inspection Notice",         description:"NAAC peer team visiting on April 5. All departments must submit compliance reports and complete documentation by March 30 without fail.",                              department:"Academic Block", priority:"urgent", date:"2025-04-05", image:"",                                                                           active:true, createdAt:Date.now()-7200000 },
  { id:4,  title:"Final Year Project Expo – Register Now",   description:"Final year project expo registrations are open! Submit your abstracts to the department office. Last date: March 28. All branches welcome to participate.",            department:"AIDS",          priority:"medium", date:"2025-03-28", image:"https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1200&q=80", active:true, createdAt:Date.now()-10800000 },
  { id:5,  title:"Bridge Building Contest",                  description:"Inter-college civil engineering bridge building contest. Teams of 4 allowed. Register at civil department office by March 22. All materials will be provided.",         department:"Civil",         priority:"medium", date:"2025-03-22", image:"",                                                                           active:true, createdAt:Date.now()-14400000 },
  { id:6,  title:"Robotics & Automation Workshop",           description:"Two-day hands-on workshop on advanced robotics and automation systems. Expert faculty from IIT Chennai. Very limited seats – Registration fee: ₹500 only.",            department:"Mechanical",    priority:"high",   date:"2025-03-18", image:"https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1200&q=80", active:true, createdAt:Date.now()-18000000 },
  { id:7,  title:"IoT Hackathon 2025",                       description:"24-hour hackathon on Internet of Things applications. Attractive cash prizes for top 3 teams. Open to all ECE & EEE students. Register before March 28.",              department:"ECE",           priority:"high",   date:"2025-03-30", image:"https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80", active:true, createdAt:Date.now()-21600000 },
  { id:8,  title:"Power Systems & Renewable Energy Seminar", description:"Prestigious guest lecture on renewable energy and smart grid systems. Resource person: Dr. K. Rajan, NIT Trichy. Venue: EEE Seminar Hall at 10:00 AM sharp.",        department:"EEE",           priority:"medium", date:"2025-03-19", image:"",                                                                           active:true, createdAt:Date.now()-25200000 },
  { id:9,  title:"Library Open 24×7 – Exam Season",         description:"The college library will remain open around the clock starting from April 1 during exam season. Carry your college ID card at all times. Maintain silence strictly.", department:"Academic Block", priority:"low",    date:"2025-04-01", image:"",                                                                           active:true, createdAt:Date.now()-28800000 },
  { id:10, title:"College Holiday – Holi Festival",          description:"College holiday declared on March 14 on account of Holi Festival celebrations. All classes, labs, and sessions are rescheduled. Check the updated timetable posted on the notice board.", department:"Main Display", priority:"low", date:"2025-03-14", image:"", active:true, createdAt:Date.now()-32400000 },
];

const DEFAULT_POSTERS = [
  { id:1, title:"National Symposium 2025",  url:"https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1920&q=90", active:true, order:1 },
  { id:2, title:"Campus Life",              url:"https://images.unsplash.com/photo-1562774053-701939374585?w=1920&q=90", active:true, order:2 },
  { id:3, title:"Innovation & Technology",  url:"https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1920&q=90", active:true, order:3 },
  { id:4, title:"Placement Season 2025",    url:"https://images.unsplash.com/photo-1573164713988-8665fc963095?w=1920&q=90", active:true, order:4 },
  { id:5, title:"Tech Excellence Hub",      url:"https://images.unsplash.com/photo-1518770660439-4636190af475?w=1920&q=90", active:true, order:5 },
];

function loadData(key, fb) { try { const d=localStorage.getItem(key); return d?JSON.parse(d):fb; } catch { return fb; } }
function saveData(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }
function useTime() { const [t,setT]=useState(new Date()); useEffect(()=>{const i=setInterval(()=>setT(new Date()),1000);return()=>clearInterval(i);},[]);return t;}
const pc=p=>p==="urgent"?"#ff2d55":p==="high"?"#ff9f0a":p==="medium"?"#30d158":"#6b7280";
const pb=p=>p==="urgent"?"rgba(255,45,85,0.18)":p==="high"?"rgba(255,159,10,0.18)":p==="medium"?"rgba(48,209,88,0.15)":"rgba(107,114,128,0.15)";

// ── Route detector ─────────────────────────────────────────────────────────────
function getRoute() {
  const hash = window.location.hash;
  if (hash.startsWith("#display=")) {
    return { mode:"display", dept: decodeURIComponent(hash.replace("#display=","")) };
  }
  return { mode:"admin", dept: null };
}

// ══════════════════════════════════════════════════════════════════════════════
//  DISPLAY SCREEN COMPONENTS
// ══════════════════════════════════════════════════════════════════════════════

const DCSS = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;800;900&family=Rajdhani:wght@400;500;600;700&family=Exo+2:wght@300;400;500;600;700;800&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  html,body{width:100%;height:100%;overflow:hidden;background:#020817;}
  @keyframes noticeIn{from{opacity:0;transform:translateY(-28px) scale(0.97)}to{opacity:1;transform:translateY(0) scale(1)}}
  @keyframes posterFade{0%{opacity:0;transform:scale(1.05)}8%{opacity:1;transform:scale(1)}92%{opacity:1;transform:scale(1.02)}100%{opacity:0;transform:scale(1.05)}}
  @keyframes tickerMove{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
  @keyframes orb1{0%,100%{transform:translate(0,0) scale(1)}40%{transform:translate(60px,40px) scale(1.15)}80%{transform:translate(-20px,50px) scale(0.92)}}
  @keyframes orb2{0%,100%{transform:translate(0,0) scale(1)}40%{transform:translate(-50px,-40px) scale(1.2)}80%{transform:translate(30px,-55px) scale(0.88)}}
  @keyframes urgentPulse{0%,100%{box-shadow:0 0 20px rgba(255,45,85,0.35)}50%{box-shadow:0 0 50px rgba(255,45,85,0.75),0 0 100px rgba(255,45,85,0.3)}}
  @keyframes dotBlink{0%,100%{opacity:1}50%{opacity:0.15}}
  @keyframes scanline{0%{top:-2%}100%{top:101%}}
  @keyframes clockPulse{0%,100%{opacity:1}50%{opacity:0.85}}
  @keyframes progressBar{from{width:0%}to{width:100%}}
  @keyframes headerGrad{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
  @keyframes fadeIn{from{opacity:0}to{opacity:1}}
  ::-webkit-scrollbar{display:none;}
`;

function DAmbient({ c1, c2, c3 }) {
  return (
    <div style={{position:"fixed",inset:0,zIndex:0,pointerEvents:"none",overflow:"hidden",background:`linear-gradient(135deg,#020817 0%,${c3} 45%,#020817 100%)`}}>
      <div style={{position:"absolute",width:"75vw",height:"75vw",borderRadius:"50%",background:`radial-gradient(circle,${c1}10 0%,transparent 60%)`,top:"-25%",left:"-20%",animation:"orb1 22s ease-in-out infinite"}}/>
      <div style={{position:"absolute",width:"65vw",height:"65vw",borderRadius:"50%",background:`radial-gradient(circle,${c2}09 0%,transparent 60%)`,bottom:"-25%",right:"-20%",animation:"orb2 28s ease-in-out infinite"}}/>
      <div style={{position:"absolute",inset:0,backgroundImage:`linear-gradient(${c1}06 1px,transparent 1px),linear-gradient(90deg,${c1}06 1px,transparent 1px)`,backgroundSize:"80px 80px"}}/>
      <div style={{position:"absolute",left:0,right:0,height:"2px",background:`linear-gradient(90deg,transparent,${c1}28,transparent)`,animation:"scanline 9s linear infinite",zIndex:1}}/>
    </div>
  );
}

function DHeader({ dept, theme, time }) {
  const { c1, c2, icon, short } = theme;
  return (
    <div style={{position:"relative",zIndex:20,flexShrink:0,height:"13.5vh",display:"flex",alignItems:"center",padding:"0 3vw",background:"rgba(2,8,23,0.93)",backdropFilter:"blur(24px)",borderBottom:`1px solid ${c1}22`}}>
      <div style={{display:"flex",alignItems:"center",gap:"2vw",flex:1}}>
        <div style={{width:"6.5vh",height:"6.5vh",borderRadius:"14px",background:`linear-gradient(135deg,${c1}45,${c2}45)`,border:`2px solid ${c1}55`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"3.2vh",boxShadow:`0 0 28px ${c1}45,0 0 56px ${c1}18`,flexShrink:0}}>{icon}</div>
        <div>
          <div style={{fontFamily:"'Exo 2',sans-serif",fontSize:"1.25vh",fontWeight:300,color:"rgba(255,255,255,0.45)",letterSpacing:"0.3em",textTransform:"uppercase",marginBottom:"0.3vh"}}>Excel Engineering College · Komarapalayam</div>
          <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:"3vh",fontWeight:900,background:`linear-gradient(90deg,${c1},${c2},${c1})`,backgroundSize:"200%",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",letterSpacing:"0.1em",animation:"headerGrad 5s ease infinite"}}>{short}</div>
        </div>
      </div>
      <div style={{textAlign:"center",padding:"0 2vw"}}>
        <div style={{display:"inline-flex",alignItems:"center",gap:"0.6vw",background:`${c1}10`,border:`1px solid ${c1}28`,borderRadius:"2vw",padding:"0.7vh 1.4vw",marginBottom:"0.6vh"}}>
          <span style={{width:"0.7vh",height:"0.7vh",borderRadius:"50%",background:"#30d158",boxShadow:"0 0 6px #30d158",display:"inline-block",animation:"dotBlink 1.5s infinite"}}/>
          <span style={{fontFamily:"'Orbitron',sans-serif",fontSize:"1.1vh",color:"#30d158",letterSpacing:"0.2em",fontWeight:700}}>LIVE BROADCAST</span>
        </div>
        <div style={{fontSize:"1.05vh",color:"rgba(255,255,255,0.32)",letterSpacing:"0.1em",fontFamily:"'Exo 2',sans-serif"}}>{time.toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</div>
      </div>
      <div style={{flex:1,display:"flex",justifyContent:"flex-end"}}>
        <div style={{textAlign:"right"}}>
          <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:"5.5vh",fontWeight:900,background:`linear-gradient(135deg,#fff 40%,${c1})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",lineHeight:1,animation:"clockPulse 2s ease-in-out infinite"}}>
            {time.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false})}
          </div>
          <div style={{fontFamily:"'Exo 2',sans-serif",fontSize:"1.2vh",color:`${c1}aa`,letterSpacing:"0.18em",marginTop:"0.3vh"}}>
            {time.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit",hour12:true})}
          </div>
        </div>
      </div>
    </div>
  );
}

function DEmergency({ notices }) {
  const urg=notices.filter(n=>n.priority==="urgent");
  const [i,setI]=useState(0);
  useEffect(()=>{ if(urg.length<=1)return; const t=setInterval(()=>setI(x=>(x+1)%urg.length),5000); return()=>clearInterval(t); },[urg.length]);
  if(!urg.length) return null;
  const n=urg[i];
  return (
    <div style={{position:"relative",zIndex:18,flexShrink:0,padding:"0.7vh 3vw",background:"linear-gradient(90deg,rgba(255,45,85,0.18),rgba(255,45,85,0.08),rgba(255,45,85,0.18))",borderBottom:"1px solid rgba(255,45,85,0.38)",display:"flex",alignItems:"center",gap:"1.5vw",animation:"urgentPulse 2.5s ease-in-out infinite"}}>
      <span style={{fontFamily:"'Orbitron',sans-serif",fontSize:"1.1vh",fontWeight:900,color:"#ff2d55",letterSpacing:"0.2em",padding:"0.35vh 0.9vw",border:"1px solid rgba(255,45,85,0.55)",borderRadius:"0.35vw",flexShrink:0,animation:"dotBlink 0.8s infinite"}}>🚨 URGENT</span>
      <span style={{fontFamily:"'Exo 2',sans-serif",fontSize:"1.45vh",fontWeight:700,color:"#fff",flexShrink:0}}>{n.title}</span>
      <span style={{fontFamily:"'Rajdhani',sans-serif",fontSize:"1.35vh",color:"rgba(255,255,255,0.5)",flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{n.description}</span>
      {urg.length>1&&<div style={{display:"flex",gap:"0.4vw",flexShrink:0}}>{urg.map((_,j)=><div key={j} style={{width:"0.45vw",height:"0.45vw",borderRadius:"50%",background:j===i?"#ff2d55":"rgba(255,255,255,0.18)"}}/>)}</div>}
    </div>
  );
}

function DNoticeList({ notices, theme }) {
  const { c1, c3 } = theme;
  const scrollRef = useRef(null);
  const rafRef = useRef(null);
  const posRef = useRef(0);
  const doubled = [...notices, ...notices];

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || notices.length === 0) return;
    const SPEED = 0.55;
    const tick = () => {
      posRef.current += SPEED;
      if (posRef.current >= el.scrollHeight / 2) posRef.current = 0;
      el.scrollTop = posRef.current;
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [notices.length]);

  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",padding:"1.8vh 2vw 1.8vh 2.5vw",position:"relative"}}>
      {/* Header */}
      <div style={{display:"flex",alignItems:"center",gap:"0.8vw",marginBottom:"1.4vh",flexShrink:0}}>
        <div style={{width:"0.4vw",height:"2.8vh",background:`linear-gradient(180deg,${c1},transparent)`,borderRadius:"0.3vw"}}/>
        <span style={{fontFamily:"'Orbitron',sans-serif",fontSize:"1.3vh",fontWeight:700,color:c1,letterSpacing:"0.22em"}}>NOTICES</span>
        <div style={{flex:1,height:"1px",background:`linear-gradient(90deg,${c1}38,transparent)`}}/>
        <span style={{fontFamily:"'Exo 2',sans-serif",fontSize:"1vh",color:"rgba(255,255,255,0.3)"}}>{notices.length} ACTIVE</span>
      </div>

      {/* Scroll container */}
      <div ref={scrollRef} style={{flex:1,overflow:"hidden"}}>
        {notices.length===0 ? (
          <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:"100%",color:"rgba(255,255,255,0.18)"}}>
            <div style={{fontSize:"6vh",marginBottom:"2vh"}}>📋</div>
            <div style={{fontFamily:"'Exo 2',sans-serif",fontSize:"1.8vh"}}>No active notices for this department</div>
          </div>
        ) : doubled.map((n,i)=>{
          const isUrgent=n.priority==="urgent";
          return (
            <div key={`${n.id}-${i}`} style={{background:isUrgent?"rgba(255,45,85,0.07)":"rgba(255,255,255,0.025)",backdropFilter:"blur(10px)",border:`1px solid ${isUrgent?"rgba(255,45,85,0.45)":c1+"16"}`,borderLeft:`4px solid ${pc(n.priority)}`,borderRadius:"1.1vw",padding:"1.6vh 1.4vw",marginBottom:"1.3vh",flexShrink:0,animation:`noticeIn 0.5s cubic-bezier(0.22,1,0.36,1) ${(i%notices.length)*0.08}s both`,
              ...(isUrgent?{boxShadow:"0 0 24px rgba(255,45,85,0.18)"}:{})}}>
              <div style={{display:"flex",alignItems:"center",gap:"0.5vw",marginBottom:"0.9vh",flexWrap:"wrap"}}>
                {isUrgent&&<span style={{fontFamily:"'Orbitron',sans-serif",fontSize:"0.9vh",color:"#ff2d55",background:"rgba(255,45,85,0.14)",border:"1px solid rgba(255,45,85,0.45)",borderRadius:"0.4vw",padding:"0.25vh 0.7vw",letterSpacing:"0.14em",fontWeight:700}}>🚨 URGENT</span>}
                <span style={{fontFamily:"'Exo 2',sans-serif",fontSize:"0.9vh",color:pc(n.priority),background:pb(n.priority),border:`1px solid ${pc(n.priority)}38`,borderRadius:"0.4vw",padding:"0.25vh 0.7vw",letterSpacing:"0.1em",fontWeight:700}}>{n.priority.toUpperCase()}</span>
                <span style={{fontFamily:"'Exo 2',sans-serif",fontSize:"0.9vh",color:c1,background:`${c1}10`,border:`1px solid ${c1}28`,borderRadius:"0.4vw",padding:"0.25vh 0.7vw"}}>{n.department}</span>
                <span style={{marginLeft:"auto",fontSize:"0.9vh",color:"rgba(255,255,255,0.3)",fontFamily:"'Exo 2',sans-serif"}}>📅 {n.date}</span>
              </div>
              <div style={{fontFamily:"'Exo 2',sans-serif",fontSize:"2vh",fontWeight:700,color:"#fff",marginBottom:"0.7vh",lineHeight:1.25}}>{n.title}</div>
              <div style={{fontFamily:"'Rajdhani',sans-serif",fontSize:"1.6vh",color:"rgba(255,255,255,0.62)",lineHeight:1.5}}>{n.description}</div>
              {n.image&&<img src={n.image} alt="" style={{width:"100%",borderRadius:"0.7vw",marginTop:"1vh",maxHeight:"16vh",objectFit:"cover",opacity:0.82}} onError={e=>e.target.style.display="none"}/>}
            </div>
          );
        })}
      </div>

      {/* Fade edges */}
      <div style={{position:"absolute",top:"13.5vh",left:"2.5vw",right:"2vw",height:"6vh",background:`linear-gradient(180deg,${c3}ee,transparent)`,pointerEvents:"none",zIndex:5}}/>
      <div style={{position:"absolute",bottom:"7.5vh",left:"2.5vw",right:"2vw",height:"10vh",background:`linear-gradient(0deg,rgba(2,8,23,0.92),transparent)`,pointerEvents:"none",zIndex:5}}/>
    </div>
  );
}

function DPosterCarousel({ posters, theme }) {
  const { c1, c2 } = theme;
  const active = posters.filter(p=>p.active);
  const [idx,setIdx]=useState(0);
  const [fading,setFading]=useState(false);
  const DUR=7000;

  useEffect(()=>{
    if(active.length<=1)return;
    const t=setInterval(()=>{ setFading(true); setTimeout(()=>{setIdx(x=>(x+1)%active.length);setFading(false);},600); },DUR);
    return()=>clearInterval(t);
  },[active.length]);

  if(!active.length) return (
    <div style={{borderLeft:`1px solid ${c1}10`,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(0,0,0,0.25)"}}>
      <div style={{textAlign:"center",color:"rgba(255,255,255,0.18)"}}>
        <div style={{fontSize:"8vh"}}>🖼</div>
        <div style={{fontFamily:"'Exo 2',sans-serif",fontSize:"1.8vh",marginTop:"2vh"}}>No posters configured</div>
      </div>
    </div>
  );

  const p=active[idx];
  return (
    <div style={{position:"relative",overflow:"hidden",borderLeft:`1px solid ${c1}10`}}>
      <img key={p.id} src={p.url} alt={p.title}
        style={{width:"100%",height:"100%",objectFit:"cover",opacity:fading?0:1,transform:fading?"scale(1.05)":"scale(1)",transition:"opacity 0.55s ease, transform 0.55s ease"}}
        onError={e=>{e.target.src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%230a0f2e'/%3E%3C/svg%3E"}}/>
      <div style={{position:"absolute",inset:0,background:`linear-gradient(135deg,${c1}07,${c2}04,transparent 65%)`}}/>
      <div style={{position:"absolute",bottom:0,left:0,right:0,height:"38%",background:"linear-gradient(0deg,rgba(2,8,23,0.96),transparent)"}}/>
      <div style={{position:"absolute",bottom:0,left:0,right:0,padding:"2.5vh 2vw"}}>
        <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:"1.55vh",fontWeight:700,color:"#fff",marginBottom:"1.2vh",textShadow:"0 2px 12px rgba(0,0,0,0.9)"}}>{p.title}</div>
        <div style={{display:"flex",gap:"0.5vw"}}>
          {active.map((_,pi)=><div key={pi} style={{height:"3px",flex:1,borderRadius:"2px",background:pi===idx?c1:"rgba(255,255,255,0.18)",transition:"all 0.4s",boxShadow:pi===idx?`0 0 8px ${c1}`:""}}/>)}
        </div>
      </div>
      <div style={{position:"absolute",top:0,left:0,right:0,height:"3px",background:"rgba(255,255,255,0.04)"}}>
        <div key={`${idx}-prog`} style={{height:"100%",background:`linear-gradient(90deg,${c1},${c2})`,boxShadow:`0 0 8px ${c1}`,animation:`progressBar ${DUR/1000}s linear forwards`}}/>
      </div>
    </div>
  );
}

function DTicker({ notices, theme }) {
  const { c1, c2 } = theme;
  const items=[...notices,...notices];
  return (
    <div style={{position:"relative",zIndex:20,height:"6.2vh",minHeight:42,background:"rgba(2,8,23,0.97)",borderTop:`1px solid ${c1}28`,display:"flex",alignItems:"center",overflow:"hidden",flexShrink:0}}>
      <div style={{background:`linear-gradient(135deg,${c1},${c2})`,height:"100%",display:"flex",alignItems:"center",padding:"0 1.8vw",flexShrink:0,position:"relative",zIndex:2}}>
        <div style={{display:"flex",alignItems:"center",gap:"0.5vw"}}>
          <span style={{width:"0.55vh",height:"0.55vh",borderRadius:"50%",background:"#fff",animation:"dotBlink 1s infinite",display:"inline-block"}}/>
          <span style={{fontFamily:"'Orbitron',sans-serif",fontSize:"1.2vh",fontWeight:700,color:"#fff",letterSpacing:"0.18em",whiteSpace:"nowrap"}}>LIVE UPDATES</span>
        </div>
        <div style={{position:"absolute",right:"-1.4vh",top:"50%",transform:"translateY(-50%)",width:0,height:0,borderTop:"2.8vh solid transparent",borderBottom:"2.8vh solid transparent",borderLeft:`1.4vh solid ${c2}`,zIndex:3}}/>
      </div>
      <div style={{overflow:"hidden",flex:1,paddingLeft:"1.5vw"}}>
        <div style={{display:"flex",animation:`tickerMove ${Math.max(notices.length*14,45)}s linear infinite`,whiteSpace:"nowrap"}}>
          {items.map((n,i)=>(
            <span key={i} style={{marginRight:"7vw",fontFamily:"'Rajdhani',sans-serif",fontSize:"1.85vh",fontWeight:600,color:n.priority==="urgent"?"#ff2d55":n.priority==="high"?"#ff9f0a":"rgba(255,255,255,0.72)",display:"inline-flex",alignItems:"center",gap:"0.5vw"}}>
              <span style={{color:pc(n.priority),fontSize:"0.65em"}}>◆</span>
              {n.title}
              <span style={{color:"rgba(255,255,255,0.28)",fontWeight:400,fontSize:"0.82em"}}>— {n.department}</span>
              {n.priority==="urgent"&&<span style={{background:"rgba(255,45,85,0.18)",border:"1px solid rgba(255,45,85,0.45)",borderRadius:"0.3vw",padding:"0.1vh 0.4vw",fontSize:"0.68em",color:"#ff2d55",letterSpacing:"0.1em",fontFamily:"'Orbitron',sans-serif"}}>URGENT</span>}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function DisplayScreen({ dept }) {
  const theme = DEPT_THEME[dept] || DEPT_THEME["Main Display"];
  const { c1, c2 } = theme;
  const time = useTime();
  const containerRef = useRef(null);

  const [notices, setNotices] = useState(() => {
    const all = loadData(STORE_KEY, DEFAULT_NOTICES);
    return dept==="Main Display" ? all.filter(n=>n.active) : all.filter(n=>n.active&&(n.department===dept||n.department==="Main Display"));
  });
  const [posters, setPosters] = useState(() => loadData(POSTERS_KEY, DEFAULT_POSTERS));

  // Auto-refresh every 15s
  useEffect(() => {
    const r = () => {
      const all = loadData(STORE_KEY, DEFAULT_NOTICES);
      setNotices(dept==="Main Display" ? all.filter(n=>n.active) : all.filter(n=>n.active&&(n.department===dept||n.department==="Main Display")));
      setPosters(loadData(POSTERS_KEY, DEFAULT_POSTERS));
    };
    const i = setInterval(r, 15000);
    return () => clearInterval(i);
  }, [dept]);

  // Auto-fullscreen
  useEffect(() => {
    const go = () => {
      const el = containerRef.current || document.documentElement;
      (el.requestFullscreen || el.webkitRequestFullscreen || (()=>{})).call(el);
    };
    setTimeout(go, 600);
    document.addEventListener("click", go, { once:true });
    return () => document.removeEventListener("click", go);
  }, []);

  // Wake lock
  useEffect(() => {
    let wl=null;
    const req=async()=>{ try{ if("wakeLock" in navigator) wl=await navigator.wakeLock.request("screen"); }catch{} };
    req();
    document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="visible") req(); });
    return()=>wl?.release().catch(()=>{});
  }, []);

  return (
    <div ref={containerRef} style={{width:"100vw",height:"100vh",display:"flex",flexDirection:"column",overflow:"hidden",position:"relative",background:"#020817",cursor:"none",userSelect:"none"}}>
      <style>{DCSS}</style>
      <DAmbient c1={c1} c2={c2} c3={theme.c3}/>
      <DEmergency notices={notices}/>
      <DHeader dept={dept} theme={theme} time={time}/>
      <div style={{flex:1,display:"grid",gridTemplateColumns:"54% 46%",overflow:"hidden",position:"relative",zIndex:10}}>
        <DNoticeList notices={notices} theme={theme}/>
        <DPosterCarousel posters={posters} theme={theme}/>
      </div>
      <DTicker notices={notices.length?notices:DEFAULT_NOTICES.slice(0,4)} theme={theme}/>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
//  ADMIN PANEL COMPONENTS  (condensed — full version in AdminPanel.jsx)
// ══════════════════════════════════════════════════════════════════════════════

const ACSS = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;800;900&family=Rajdhani:wght@300;400;500;600;700&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{background:#020817;color:#e2e8f0;font-family:'Rajdhani',sans-serif;}
  ::-webkit-scrollbar{width:4px;} ::-webkit-scrollbar-thumb{background:rgba(0,212,255,0.3);border-radius:2px;}
  input,select,textarea,option{font-family:'Rajdhani',sans-serif;background:#0a0f2e;color:#fff;}
  @keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
  @keyframes fadeIn{from{opacity:0}to{opacity:1}}
  @keyframes slideL{from{opacity:0;transform:translateX(-20px)}to{opacity:1;transform:translateX(0)}}
  @keyframes slideR{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.35}}
  @keyframes orb1{0%,100%{transform:translate(0,0)}50%{transform:translate(50px,30px)}}
  @keyframes orb2{0%,100%{transform:translate(0,0)}50%{transform:translate(-40px,-50px)}}
  .hov-row:hover{background:rgba(255,255,255,0.035)!important;}
  .hov-btn:hover{filter:brightness(1.18);}
  .hov-card:hover{transform:translateY(-5px)!important;}
  .nav-item:hover{background:rgba(255,255,255,0.055)!important;color:#fff!important;}
`;

function ABG() {
  return (
    <>
      <style>{ACSS}</style>
      <div style={{position:"fixed",inset:0,zIndex:0,pointerEvents:"none",overflow:"hidden"}}>
        <div style={{position:"absolute",width:"65vw",height:"65vw",borderRadius:"50%",background:"radial-gradient(circle,rgba(0,212,255,0.055) 0%,transparent 65%)",top:"-20%",left:"-18%",animation:"orb1 14s ease-in-out infinite"}}/>
        <div style={{position:"absolute",width:"55vw",height:"55vw",borderRadius:"50%",background:"radial-gradient(circle,rgba(168,85,247,0.05) 0%,transparent 65%)",bottom:"-20%",right:"-15%",animation:"orb2 18s ease-in-out infinite"}}/>
        <div style={{position:"absolute",inset:0,backgroundImage:"linear-gradient(rgba(0,212,255,0.022) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,0.022) 1px,transparent 1px)",backgroundSize:"60px 60px"}}/>
      </div>
    </>
  );
}

const AMENU=[{k:"dash",icon:"◈",l:"Dashboard"},{k:"upload",icon:"⬆",l:"Upload Notice"},{k:"manage",icon:"≡",l:"Manage Notices"},{k:"posters",icon:"▣",l:"Poster Manager"},{k:"screens",icon:"⊞",l:"Display Screens"},{k:"settings",icon:"⚙",l:"Settings"}];

function ASidebar({page,set,logout}) {
  const t=useTime();
  return (
    <div style={{width:252,background:"rgba(2,8,23,0.97)",backdropFilter:"blur(30px)",borderRight:"1px solid rgba(0,212,255,0.07)",height:"100vh",display:"flex",flexDirection:"column",position:"fixed",left:0,top:0,zIndex:200}}>
      <div style={{padding:"20px 18px 16px",borderBottom:"1px solid rgba(0,212,255,0.07)"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
          <div style={{width:36,height:36,borderRadius:9,background:"linear-gradient(135deg,#00d4ff,#7c3aed)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:17,boxShadow:"0 0 14px rgba(0,212,255,0.38)"}}>🎓</div>
          <div>
            <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:12,fontWeight:800,background:"linear-gradient(90deg,#00d4ff,#a855f7)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",letterSpacing:2}}>SMART CAMPUS</div>
            <div style={{color:"rgba(255,255,255,0.28)",fontSize:9,letterSpacing:2}}>ADMIN PANEL v2.0</div>
          </div>
        </div>
        <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:11,color:"#00d4ff",opacity:0.65,textAlign:"center"}}>{t.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit",second:"2-digit"})}</div>
      </div>
      <nav style={{flex:1,padding:"12px 9px",overflowY:"auto"}}>
        {AMENU.map(m=>{const a=page===m.k;return(
          <div key={m.k} className="nav-item" onClick={()=>set(m.k)}
            style={{display:"flex",alignItems:"center",gap:11,padding:"10px 13px",borderRadius:9,marginBottom:3,cursor:"pointer",transition:"all 0.2s",background:a?"linear-gradient(135deg,rgba(0,212,255,0.13),rgba(124,58,237,0.13))":"transparent",border:a?"1px solid rgba(0,212,255,0.22)":"1px solid transparent",color:a?"#00d4ff":"rgba(255,255,255,0.5)"}}>
            <span style={{fontSize:14,width:18,textAlign:"center"}}>{m.icon}</span>
            <span style={{fontSize:13,fontWeight:a?600:400,letterSpacing:0.4}}>{m.l}</span>
            {a&&<div style={{marginLeft:"auto",width:5,height:5,borderRadius:"50%",background:"#00d4ff",boxShadow:"0 0 8px #00d4ff"}}/>}
          </div>
        );})}
      </nav>
      <div style={{padding:"12px 9px",borderTop:"1px solid rgba(0,212,255,0.07)"}}>
        <div style={{display:"flex",alignItems:"center",gap:9,padding:"9px 13px",background:"rgba(255,255,255,0.03)",borderRadius:9,border:"1px solid rgba(255,255,255,0.05)",marginBottom:9}}>
          <div style={{width:30,height:30,borderRadius:"50%",background:"linear-gradient(135deg,#00d4ff,#7c3aed)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,boxShadow:"0 0 10px rgba(0,212,255,0.3)"}}>A</div>
          <div><div style={{fontSize:12,fontWeight:600,color:"#fff"}}>Administrator</div><div style={{fontSize:9,color:"rgba(255,255,255,0.3)",letterSpacing:1}}>SUPER ADMIN</div></div>
          <div style={{marginLeft:"auto",width:7,height:7,borderRadius:"50%",background:"#30d158",boxShadow:"0 0 7px #30d158"}}/>
        </div>
        <button onClick={logout} style={{width:"100%",padding:"9px",borderRadius:8,border:"1px solid rgba(255,45,85,0.28)",background:"rgba(255,45,85,0.07)",color:"#ff2d55",cursor:"pointer",fontSize:12,fontWeight:600,letterSpacing:1,transition:"all 0.2s"}}
          onMouseEnter={e=>e.currentTarget.style.background="rgba(255,45,85,0.16)"}
          onMouseLeave={e=>e.currentTarget.style.background="rgba(255,45,85,0.07)"}>
          ⏻ LOGOUT
        </button>
      </div>
    </div>
  );
}

function ATopBar({page,notices}) {
  const nm={dash:"Dashboard",upload:"Upload Notice",manage:"Manage Notices",posters:"Poster Manager",screens:"Display Screens",settings:"Settings"};
  const urg=notices.filter(n=>n.active&&n.priority==="urgent").length;
  const t=useTime();
  return (
    <div style={{height:60,background:"rgba(2,8,23,0.93)",backdropFilter:"blur(18px)",borderBottom:"1px solid rgba(0,212,255,0.07)",display:"flex",alignItems:"center",paddingLeft:272,paddingRight:24,position:"fixed",top:0,left:0,right:0,zIndex:150}}>
      <div style={{flex:1}}>
        <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:16,fontWeight:700,color:"#fff",letterSpacing:1}}>{nm[page]||page}</div>
        <div style={{fontSize:10,color:"rgba(255,255,255,0.32)",letterSpacing:1,marginTop:1}}>{t.toLocaleDateString("en-IN",{weekday:"long",year:"numeric",month:"long",day:"numeric"})}</div>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:10}}>
        {urg>0&&<div style={{background:"rgba(255,45,85,0.1)",border:"1px solid rgba(255,45,85,0.32)",borderRadius:20,padding:"4px 12px",fontSize:10,color:"#ff2d55",fontWeight:700,letterSpacing:1,animation:"pulse 2s infinite"}}>🚨 {urg} URGENT</div>}
        <div style={{background:"rgba(48,209,88,0.1)",border:"1px solid rgba(48,209,88,0.28)",borderRadius:20,padding:"4px 12px",fontSize:10,color:"#30d158",letterSpacing:1}}>● SYSTEM ONLINE</div>
        <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:12,fontWeight:700,color:"#00d4ff",background:"rgba(0,212,255,0.07)",border:"1px solid rgba(0,212,255,0.18)",borderRadius:9,padding:"5px 12px",letterSpacing:1}}>
          {t.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit",second:"2-digit"})}
        </div>
      </div>
    </div>
  );
}

function AStat({l,v,icon,c,sub,delay=0}){ return(
  <div className="hov-card" style={{background:"rgba(255,255,255,0.028)",border:"1px solid rgba(255,255,255,0.065)",borderRadius:14,padding:20,transition:"all 0.3s",cursor:"default",animation:`fadeUp 0.5s ease-out ${delay}s both`}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
      <div>
        <div style={{color:"rgba(255,255,255,0.38)",fontSize:9,letterSpacing:2.5,marginBottom:9}}>{l}</div>
        <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:36,fontWeight:900,background:`linear-gradient(135deg,${c},#e2e8f0)`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",lineHeight:1}}>{v}</div>
        {sub&&<div style={{fontSize:10,color:"rgba(255,255,255,0.32)",marginTop:5}}>{sub}</div>}
      </div>
      <div style={{width:44,height:44,borderRadius:11,background:`${c}15`,border:`1px solid ${c}28`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:21,boxShadow:`0 0 18px ${c}22`}}>{icon}</div>
    </div>
  </div>
);}

function ADash({notices,posters,setPage}){ const a=notices.filter(n=>n.active).length,u=notices.filter(n=>n.priority==="urgent"&&n.active).length;return(
  <div style={{animation:"fadeIn 0.4s ease-out"}}>
    <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:14,marginBottom:22}}>
      <AStat l="TOTAL NOTICES" v={notices.length} icon="📋" c="#00d4ff" sub="All depts" delay={0}/>
      <AStat l="ACTIVE NOTICES" v={a} icon="✅" c="#30d158" sub="Currently live" delay={0.05}/>
      <AStat l="URGENT ALERTS" v={u} icon="🚨" c="#ff2d55" sub="Immediate" delay={0.1}/>
      <AStat l="ACTIVE POSTERS" v={posters.filter(p=>p.active).length} icon="🖼️" c="#a855f7" sub="In slideshow" delay={0.15}/>
      <AStat l="DISPLAYS ONLINE" v={8} icon="🖥️" c="#f59e0b" sub="All screens" delay={0.2}/>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1.4fr 1fr",gap:18,marginBottom:18}}>
      <div style={{background:"rgba(255,255,255,0.028)",border:"1px solid rgba(255,255,255,0.065)",borderRadius:14,padding:22,animation:"slideL 0.5s ease-out"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <div style={{fontSize:13,fontWeight:700,color:"#fff",letterSpacing:1}}>Recent Notices</div>
          <button onClick={()=>setPage("manage")} style={{background:"rgba(0,212,255,0.09)",border:"1px solid rgba(0,212,255,0.22)",borderRadius:7,padding:"4px 11px",color:"#00d4ff",cursor:"pointer",fontSize:10,letterSpacing:1}}>All →</button>
        </div>
        {notices.slice(0,6).map((n,i)=>(
          <div key={n.id} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:"1px solid rgba(255,255,255,0.045)",animation:`slideL ${0.3+i*0.07}s ease-out`}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:pc(n.priority),boxShadow:`0 0 7px ${pc(n.priority)}`,flexShrink:0}}/>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:12,fontWeight:600,color:"#fff",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{n.title}</div>
              <div style={{fontSize:9,color:"rgba(255,255,255,0.32)",marginTop:1}}>{n.department} · {n.date}</div>
            </div>
            <div style={{background:pb(n.priority),border:`1px solid ${pc(n.priority)}38`,borderRadius:5,padding:"2px 7px",fontSize:8,color:pc(n.priority),flexShrink:0,letterSpacing:1,fontWeight:700}}>{n.priority.toUpperCase()}</div>
          </div>
        ))}
      </div>
      <div style={{background:"rgba(255,255,255,0.028)",border:"1px solid rgba(255,255,255,0.065)",borderRadius:14,padding:22,animation:"slideR 0.5s ease-out"}}>
        <div style={{fontSize:13,fontWeight:700,color:"#fff",letterSpacing:1,marginBottom:16}}>Department Activity</div>
        {DEPARTMENTS.map((d,i)=>{const cnt=notices.filter(n=>n.department===d&&n.active).length;const mx=Math.max(...DEPARTMENTS.map(dd=>notices.filter(n=>n.department===dd&&n.active).length),1);const {c1,c2}=DEPT_THEME[d];return(
          <div key={d} style={{marginBottom:10,animation:`slideR ${0.3+i*0.05}s ease-out`}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><span style={{fontSize:10,color:"rgba(255,255,255,0.55)"}}>{d}</span><span style={{fontSize:10,color:c1,fontWeight:700}}>{cnt}</span></div>
            <div style={{height:5,background:"rgba(255,255,255,0.055)",borderRadius:3,overflow:"hidden"}}><div style={{height:"100%",width:`${cnt?(cnt/mx)*100:4}%`,background:`linear-gradient(90deg,${c1},${c2})`,borderRadius:3,transition:"width 1.2s ease-out",boxShadow:`0 0 8px ${c1}50`}}/></div>
          </div>
        );})}
      </div>
    </div>
    <div style={{background:"rgba(255,255,255,0.028)",border:"1px solid rgba(255,255,255,0.065)",borderRadius:14,padding:20}}>
      <div style={{fontSize:13,fontWeight:700,color:"#fff",letterSpacing:1,marginBottom:14}}>Quick Actions</div>
      <div style={{display:"flex",gap:11}}>
        {[{l:"Upload Notice",i:"⬆",c:"#00d4ff",p:"upload"},{l:"Manage Notices",i:"≡",c:"#a855f7",p:"manage"},{l:"Poster Manager",i:"▣",c:"#f59e0b",p:"posters"},{l:"Display Screens",i:"⊞",c:"#30d158",p:"screens"}].map(a=>(
          <button key={a.l} onClick={()=>setPage(a.p)} className="hov-btn" style={{flex:1,padding:"12px",borderRadius:9,border:`1px solid ${a.c}28`,background:`${a.c}0c`,color:a.c,cursor:"pointer",fontSize:12,fontWeight:600,letterSpacing:0.7,transition:"all 0.2s"}}>{a.i} {a.l}</button>
        ))}
      </div>
    </div>
  </div>
);}

function AUpload({onAdd}){
  const [f,setF]=useState({title:"",description:"",department:"CSE",priority:"medium",date:"",image:""});
  const [ok,setOk]=useState(false);
  const s=(k,v)=>setF(x=>({...x,[k]:v}));
  const submit=()=>{
    if(!f.title||!f.description||!f.date)return;
    onAdd({...f,id:Date.now(),active:true,createdAt:Date.now()});
    setOk(true);setTimeout(()=>{setOk(false);setF({title:"",description:"",department:"CSE",priority:"medium",date:"",image:""});},2200);
  };
  const inp={width:"100%",background:"rgba(255,255,255,0.05)",border:"1px solid rgba(0,212,255,0.14)",borderRadius:9,padding:"10px 14px",color:"#fff",fontSize:13,outline:"none",transition:"all 0.3s"};
  const fo=e=>{e.target.style.border="1px solid rgba(0,212,255,0.52)";e.target.style.boxShadow="0 0 14px rgba(0,212,255,0.1)"};
  const fb=e=>{e.target.style.border="1px solid rgba(0,212,255,0.14)";e.target.style.boxShadow="none"};
  const F=({t,ch})=><div style={{marginBottom:16}}><div style={{color:"rgba(255,255,255,0.38)",fontSize:9,letterSpacing:2.5,marginBottom:6}}>{t}</div>{ch}</div>;
  const {c1}=DEPT_THEME[f.department]||DEPT_THEME["CSE"];
  return(
    <div style={{animation:"fadeIn 0.4s ease-out"}}>
      {ok&&<div style={{position:"fixed",top:68,right:22,background:"linear-gradient(135deg,rgba(16,185,129,0.95),rgba(5,150,105,0.95))",backdropFilter:"blur(20px)",border:"1px solid rgba(16,185,129,0.45)",borderRadius:11,padding:"12px 20px",color:"#fff",fontWeight:700,zIndex:999,animation:"slideR 0.4s ease-out",boxShadow:"0 0 28px rgba(16,185,129,0.38)",fontSize:13}}>✓ Notice published!</div>}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
        <div style={{background:"rgba(255,255,255,0.028)",border:"1px solid rgba(255,255,255,0.065)",borderRadius:14,padding:24}}>
          <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:13,fontWeight:700,color:"#fff",letterSpacing:2,marginBottom:20}}>NEW NOTICE</div>
          <F t="TITLE *"><input value={f.title} onChange={e=>s("title",e.target.value)} placeholder="Notice title..." style={inp} onFocus={fo} onBlur={fb}/></F>
          <F t="DESCRIPTION *"><textarea value={f.description} onChange={e=>s("description",e.target.value)} placeholder="Full notice..." rows={4} style={{...inp,resize:"vertical"}} onFocus={fo} onBlur={fb}/></F>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <F t="DEPARTMENT"><select value={f.department} onChange={e=>s("department",e.target.value)} style={{...inp,cursor:"pointer"}}>{DEPARTMENTS.map(d=><option key={d}>{d}</option>)}</select></F>
            <F t="PRIORITY"><select value={f.priority} onChange={e=>s("priority",e.target.value)} style={{...inp,cursor:"pointer"}}>{["urgent","high","medium","low"].map(p=><option key={p}>{p}</option>)}</select></F>
          </div>
          <F t="DATE *"><input type="date" value={f.date} onChange={e=>s("date",e.target.value)} style={inp} onFocus={fo} onBlur={fb}/></F>
          <F t="IMAGE URL"><input value={f.image} onChange={e=>s("image",e.target.value)} placeholder="https://..." style={inp} onFocus={fo} onBlur={fb}/></F>
          <button onClick={submit} style={{width:"100%",padding:"13px",borderRadius:9,border:"none",background:"linear-gradient(135deg,#00d4ff,#7c3aed)",color:"#fff",cursor:"pointer",fontSize:13,fontWeight:700,letterSpacing:2,fontFamily:"'Orbitron',sans-serif",boxShadow:"0 0 22px rgba(0,212,255,0.28)",marginTop:4}}>PUBLISH →</button>
        </div>
        <div style={{background:"rgba(255,255,255,0.028)",border:"1px solid rgba(255,255,255,0.065)",borderRadius:14,padding:24}}>
          <div style={{fontSize:13,fontWeight:700,color:"#fff",letterSpacing:1,marginBottom:18}}>LIVE PREVIEW</div>
          <div style={{background:`${c1}07`,border:`1px solid ${c1}22`,borderRadius:12,overflow:"hidden"}}>
            {f.image&&<img src={f.image} alt="" style={{width:"100%",height:160,objectFit:"cover"}} onError={e=>e.target.style.display="none"}/>}
            <div style={{padding:18}}>
              <div style={{display:"flex",gap:7,marginBottom:10,flexWrap:"wrap"}}>
                <span style={{background:pb(f.priority),border:`1px solid ${pc(f.priority)}38`,borderRadius:5,padding:"2px 9px",fontSize:9,color:pc(f.priority),letterSpacing:1,fontWeight:700}}>{f.priority.toUpperCase()}</span>
                <span style={{background:`${c1}12`,border:`1px solid ${c1}30`,borderRadius:5,padding:"2px 9px",fontSize:9,color:c1}}>{f.department}</span>
              </div>
              <div style={{fontSize:18,fontWeight:700,color:"#fff",marginBottom:8,lineHeight:1.25}}>{f.title||"Notice Title"}</div>
              <div style={{color:"rgba(255,255,255,0.58)",fontSize:12,lineHeight:1.6}}>{f.description||"Description here..."}</div>
              <div style={{marginTop:12,color:"rgba(255,255,255,0.3)",fontSize:11}}>📅 {f.date||"—"}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AManage({notices,setNotices}){
  const [q,setQ]=useState(""),[d,setD]=useState("All"),[pg,setPg]=useState(1);const PER=7;
  const filt=notices.filter(n=>(d==="All"||n.department===d)&&(n.title.toLowerCase().includes(q.toLowerCase())||n.department.toLowerCase().includes(q.toLowerCase())));
  const pages=Math.ceil(filt.length/PER),shown=filt.slice((pg-1)*PER,pg*PER);
  const toggle=id=>{const u=notices.map(n=>n.id===id?{...n,active:!n.active}:n);setNotices(u);saveData(STORE_KEY,u);};
  const del=id=>{const u=notices.filter(n=>n.id!==id);setNotices(u);saveData(STORE_KEY,u);};
  const inp={background:"rgba(255,255,255,0.05)",border:"1px solid rgba(0,212,255,0.14)",borderRadius:9,padding:"9px 13px",color:"#fff",fontSize:12,outline:"none"};
  return(
    <div style={{animation:"fadeIn 0.4s ease-out"}}>
      <div style={{background:"rgba(255,255,255,0.028)",border:"1px solid rgba(255,255,255,0.065)",borderRadius:12,padding:16,marginBottom:16,display:"flex",gap:10,alignItems:"center"}}>
        <input value={q} onChange={e=>{setQ(e.target.value);setPg(1);}} placeholder="🔍 Search..." style={{...inp,flex:1}}/>
        <select value={d} onChange={e=>{setD(e.target.value);setPg(1);}} style={{...inp,cursor:"pointer"}}>
          <option value="All">All Departments</option>{DEPARTMENTS.map(x=><option key={x}>{x}</option>)}
        </select>
        <div style={{color:"rgba(255,255,255,0.32)",fontSize:11,whiteSpace:"nowrap"}}>{filt.length} results</div>
      </div>
      <div style={{background:"rgba(255,255,255,0.028)",border:"1px solid rgba(255,255,255,0.065)",borderRadius:12,overflow:"hidden"}}>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead><tr style={{borderBottom:"1px solid rgba(255,255,255,0.06)"}}>{["Notice","Priority","Date","Status","Delete"].map(h=><th key={h} style={{padding:"11px 16px",textAlign:"left",color:"rgba(255,255,255,0.32)",fontSize:8,letterSpacing:2.5,fontWeight:600}}>{h}</th>)}</tr></thead>
          <tbody>
            {shown.map((n,i)=>(
              <tr key={n.id} className="hov-row" style={{borderBottom:"1px solid rgba(255,255,255,0.038)",animation:`slideL ${0.1+i*0.05}s ease-out`,background:"transparent",transition:"background 0.2s"}}>
                <td style={{padding:"12px 16px"}}>
                  <div style={{fontSize:12,fontWeight:600,color:"#fff",marginBottom:2}}>{n.title}</div>
                  <div style={{display:"flex",gap:5,alignItems:"center"}}>
                    <span style={{fontSize:8,color:DEPT_THEME[n.department]?.c1||"#00d4ff",background:`${DEPT_THEME[n.department]?.c1||"#00d4ff"}10`,border:`1px solid ${DEPT_THEME[n.department]?.c1||"#00d4ff"}28`,borderRadius:4,padding:"1px 6px"}}>{n.department}</span>
                    <span style={{fontSize:9,color:"rgba(255,255,255,0.3)"}}>{n.description.substring(0,50)}…</span>
                  </div>
                </td>
                <td style={{padding:"12px 16px"}}><span style={{background:pb(n.priority),border:`1px solid ${pc(n.priority)}38`,borderRadius:5,padding:"2px 8px",fontSize:8,color:pc(n.priority),letterSpacing:1,fontWeight:700}}>{n.priority.toUpperCase()}</span></td>
                <td style={{padding:"12px 16px",color:"rgba(255,255,255,0.42)",fontSize:11}}>{n.date}</td>
                <td style={{padding:"12px 16px"}}>
                  <div onClick={()=>toggle(n.id)} style={{width:40,height:21,borderRadius:11,background:n.active?"linear-gradient(135deg,#30d158,#059669)":"rgba(255,255,255,0.09)",cursor:"pointer",position:"relative",transition:"all 0.3s",boxShadow:n.active?"0 0 10px rgba(48,209,88,0.38)":"none"}}>
                    <div style={{width:15,height:15,borderRadius:"50%",background:"#fff",position:"absolute",top:3,left:n.active?22:3,transition:"all 0.3s"}}/>
                  </div>
                </td>
                <td style={{padding:"12px 16px"}}>
                  <button onClick={()=>del(n.id)} style={{background:"rgba(255,45,85,0.09)",border:"1px solid rgba(255,45,85,0.28)",borderRadius:7,padding:"5px 10px",color:"#ff2d55",cursor:"pointer",fontSize:11,transition:"all 0.2s"}}
                    onMouseEnter={e=>e.currentTarget.style.background="rgba(255,45,85,0.2)"}
                    onMouseLeave={e=>e.currentTarget.style.background="rgba(255,45,85,0.09)"}>🗑</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {pages>1&&<div style={{padding:"12px 16px",display:"flex",gap:6,justifyContent:"center",borderTop:"1px solid rgba(255,255,255,0.05)"}}>
          {Array.from({length:pages},(_,i)=>i+1).map(p=>(
            <button key={p} onClick={()=>setPg(p)} style={{width:32,height:32,borderRadius:7,border:`1px solid ${p===pg?"rgba(0,212,255,0.45)":"rgba(255,255,255,0.09)"}`,background:p===pg?"rgba(0,212,255,0.13)":"transparent",color:p===pg?"#00d4ff":"rgba(255,255,255,0.42)",cursor:"pointer",fontSize:12,fontWeight:p===pg?700:400}}>{p}</button>
          ))}
        </div>}
      </div>
    </div>
  );
}

function APosters({posters,setPosters}){
  const [url,setUrl]=useState(""),[title,setTitle]=useState("");
  const add=()=>{if(!url||!title)return;const u=[...posters,{id:Date.now(),title,url,active:true,order:posters.length+1}];setPosters(u);saveData(POSTERS_KEY,u);setUrl("");setTitle("");};
  const del=id=>{const u=posters.filter(p=>p.id!==id);setPosters(u);saveData(POSTERS_KEY,u);};
  const tog=id=>{const u=posters.map(p=>p.id===id?{...p,active:!p.active}:p);setPosters(u);saveData(POSTERS_KEY,u);};
  const inp={background:"rgba(255,255,255,0.05)",border:"1px solid rgba(0,212,255,0.14)",borderRadius:9,padding:"10px 13px",color:"#fff",fontSize:12,outline:"none"};
  return(
    <div style={{animation:"fadeIn 0.4s ease-out"}}>
      <div style={{background:"rgba(255,255,255,0.028)",border:"1px solid rgba(255,255,255,0.065)",borderRadius:12,padding:20,marginBottom:20}}>
        <div style={{fontSize:13,fontWeight:700,color:"#fff",letterSpacing:1,marginBottom:14}}>ADD NEW POSTER</div>
        <div style={{display:"flex",gap:10}}>
          <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Title..." style={{...inp,flex:1}}/>
          <input value={url} onChange={e=>setUrl(e.target.value)} placeholder="Image URL..." style={{...inp,flex:2.5}}/>
          <button onClick={add} style={{padding:"10px 22px",borderRadius:9,border:"none",background:"linear-gradient(135deg,#00d4ff,#7c3aed)",color:"#fff",cursor:"pointer",fontSize:12,fontWeight:700,letterSpacing:1,boxShadow:"0 0 18px rgba(0,212,255,0.28)"}}>+ ADD</button>
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
        {posters.map((p,i)=>(
          <div key={p.id} className="hov-card" style={{background:"rgba(255,255,255,0.028)",border:"1px solid rgba(255,255,255,0.065)",borderRadius:13,overflow:"hidden",transition:"all 0.3s",animation:`fadeUp ${0.2+i*0.07}s ease-out`}}>
            <div style={{position:"relative",height:140}}>
              <img src={p.url} alt={p.title} style={{width:"100%",height:"100%",objectFit:"cover",opacity:p.active?1:0.32,transition:"opacity 0.3s"}} onError={e=>{e.target.src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='80'%3E%3Crect fill='%23111827'/%3E%3C/svg%3E"}}/>
              <div style={{position:"absolute",top:7,right:7,background:p.active?"rgba(48,209,88,0.88)":"rgba(255,45,85,0.88)",borderRadius:18,padding:"2px 8px",fontSize:8,color:"#fff",fontWeight:700,letterSpacing:1}}>{p.active?"● LIVE":"◯ OFF"}</div>
            </div>
            <div style={{padding:"11px 13px"}}>
              <div style={{fontSize:11,fontWeight:600,color:"#fff",marginBottom:9,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{p.title}</div>
              <div style={{display:"flex",gap:7}}>
                <button onClick={()=>tog(p.id)} style={{flex:1,padding:"6px",borderRadius:6,border:`1px solid ${p.active?"rgba(255,45,85,0.32)":"rgba(48,209,88,0.32)"}`,background:p.active?"rgba(255,45,85,0.09)":"rgba(48,209,88,0.09)",color:p.active?"#ff2d55":"#30d158",cursor:"pointer",fontSize:9,letterSpacing:1,fontWeight:600,transition:"all 0.2s"}}>{p.active?"PAUSE":"START"}</button>
                <button onClick={()=>del(p.id)} style={{padding:"6px 9px",borderRadius:6,border:"1px solid rgba(255,45,85,0.28)",background:"rgba(255,45,85,0.07)",color:"#ff2d55",cursor:"pointer",fontSize:12}}>🗑</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AScreens({notices}){
  const openDisplay=(dept)=>{
    const url=`${window.location.href.split("#")[0]}#display=${encodeURIComponent(dept)}`;
    window.open(url,"_blank","width=1920,height=1080,fullscreen=yes,scrollbars=no,toolbar=no,menubar=no,location=no,status=no");
  };
  return(
    <div style={{animation:"fadeIn 0.4s ease-out"}}>
      <div style={{background:"rgba(0,212,255,0.05)",border:"1px solid rgba(0,212,255,0.18)",borderRadius:11,padding:"12px 18px",marginBottom:20}}>
        <div style={{fontSize:12,color:"rgba(255,255,255,0.65)"}}>
          <strong style={{color:"#00d4ff"}}>📡 Kiosk Mode:</strong> Each button opens a <strong>separate fullscreen browser window</strong> — pure display screen with no admin interface. Open on a different monitor for each department.
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
        {DEPARTMENTS.map((d,i)=>{
          const cnt=notices.filter(n=>n.department===d&&n.active).length;
          const {c1,c2,icon}=DEPT_THEME[d];
          return(
            <div key={d} className="hov-card" style={{background:"rgba(255,255,255,0.028)",border:`1px solid ${c1}16`,borderRadius:14,padding:20,transition:"all 0.3s",animation:`fadeUp ${0.2+i*0.07}s ease-out`}}>
              <div style={{width:48,height:48,borderRadius:12,background:`linear-gradient(135deg,${c1}20,${c2}20)`,border:`1px solid ${c1}32`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,marginBottom:13,boxShadow:`0 0 18px ${c1}18`}}>{icon}</div>
              <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:10,fontWeight:700,color:"#fff",letterSpacing:2,marginBottom:4}}>{d.toUpperCase()}</div>
              <div style={{fontSize:10,color:"rgba(255,255,255,0.35)",marginBottom:11}}>DISPLAY SCREEN</div>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:13}}>
                <span style={{fontSize:10,color:c1,fontWeight:600}}>{cnt} active</span>
                <span style={{width:7,height:7,borderRadius:"50%",background:"#30d158",display:"inline-block",boxShadow:"0 0 7px #30d158"}}/>
              </div>
              <button onClick={()=>openDisplay(d)} style={{width:"100%",padding:"9px",borderRadius:8,border:`1px solid ${c1}38`,background:`${c1}0f`,color:c1,cursor:"pointer",fontSize:10,fontWeight:700,letterSpacing:1.5,fontFamily:"'Orbitron',sans-serif",transition:"all 0.2s"}}
                onMouseEnter={e=>{e.currentTarget.style.background=`${c1}20`;e.currentTarget.style.boxShadow=`0 0 16px ${c1}30`}}
                onMouseLeave={e=>{e.currentTarget.style.background=`${c1}0f`;e.currentTarget.style.boxShadow="none"}}>
                ▶ LAUNCH
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ASettings(){
  const [s,setS]=useState({kiosk:true,ticker:true,sound:true,autoScroll:true});
  const [ref,setRef]=useState(15),[sc,setSc]=useState(8);
  const T=({k})=><div onClick={()=>setS(x=>({...x,[k]:!x[k]}))} style={{width:44,height:23,borderRadius:12,background:s[k]?"linear-gradient(135deg,#00d4ff,#7c3aed)":"rgba(255,255,255,0.09)",cursor:"pointer",position:"relative",transition:"all 0.3s",boxShadow:s[k]?"0 0 12px rgba(0,212,255,0.35)":"none",flexShrink:0}}><div style={{width:17,height:17,borderRadius:"50%",background:"#fff",position:"absolute",top:3,left:s[k]?24:3,transition:"all 0.3s"}}/></div>;
  const Row=({l,sub,ch})=><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 0",borderBottom:"1px solid rgba(255,255,255,0.045)"}}><div><div style={{fontSize:12,fontWeight:600,color:"#fff"}}>{l}</div>{sub&&<div style={{fontSize:10,color:"rgba(255,255,255,0.32)",marginTop:1}}>{sub}</div>}</div>{ch}</div>;
  return(
    <div style={{animation:"fadeIn 0.4s ease-out",display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>
      <div style={{background:"rgba(255,255,255,0.028)",border:"1px solid rgba(255,255,255,0.065)",borderRadius:14,padding:22}}>
        <div style={{fontSize:13,fontWeight:700,color:"#fff",letterSpacing:1,marginBottom:18}}>DISPLAY SETTINGS</div>
        <Row l="Kiosk / Fullscreen Mode" sub="Auto-fullscreen when display opens"><T k="kiosk"/></Row>
        <Row l="Auto-Scroll Notices" sub="Continuous smooth scroll"><T k="autoScroll"/></Row>
        <Row l="News Ticker" sub="Bottom scrolling updates"><T k="ticker"/></Row>
        <Row l="Urgent Sound Alert" sub="Audio alert for urgent notices"><T k="sound"/></Row>
        <Row l={`Auto-Refresh: ${ref}s`} sub="Fetch new notices interval"><input type="range" min={10} max={120} value={ref} onChange={e=>setRef(+e.target.value)} style={{width:100}}/></Row>
        <Row l={`Scroll Speed: ${sc}s`} sub="Notice scroll cycle time"><input type="range" min={3} max={30} value={sc} onChange={e=>setSc(+e.target.value)} style={{width:100}}/></Row>
      </div>
      <div style={{background:"rgba(255,255,255,0.028)",border:"1px solid rgba(255,255,255,0.065)",borderRadius:14,padding:22}}>
        <div style={{fontSize:13,fontWeight:700,color:"#fff",letterSpacing:1,marginBottom:18}}>SYSTEM STATUS</div>
        {[["Status","● Online","#30d158"],["Version","v2.0.0","#00d4ff"],["Screens","8 Active","#a855f7"],["Storage","localStorage Synced","#f59e0b"],["Last Sync","Real-time","#30d158"],["Uptime","24/7 Continuous","#00d4ff"]].map(([k,v,c])=>(
          <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderBottom:"1px solid rgba(255,255,255,0.045)"}}><span style={{color:"rgba(255,255,255,0.42)",fontSize:11}}>{k}</span><span style={{color:c,fontSize:11,fontWeight:600}}>{v}</span></div>
        ))}
        <div style={{marginTop:16,padding:13,background:"rgba(0,212,255,0.05)",border:"1px solid rgba(0,212,255,0.18)",borderRadius:9}}>
          <div style={{fontSize:10,color:"rgba(255,255,255,0.48)",lineHeight:1.6}}>💡 Notices saved to <strong style={{color:"#00d4ff"}}>localStorage</strong>. Display screens auto-refresh every 15s to pick up admin changes.</div>
        </div>
      </div>
    </div>
  );
}

function ALogin({onLogin}){
  const [u,setU]=useState(""),[p,setP]=useState(""),[err,setErr]=useState(""),[ld,setLd]=useState(false);
  const go=()=>{setLd(true);setErr("");setTimeout(()=>{if(u==="admin"&&p==="admin123")onLogin();else{setErr("Invalid credentials. Use admin / admin123");setLd(false);}},1000);};
  const inp={width:"100%",background:"rgba(255,255,255,0.06)",border:"1px solid rgba(0,212,255,0.2)",borderRadius:10,padding:"12px 15px",color:"#fff",fontSize:14,outline:"none",transition:"all 0.3s"};
  return(
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",position:"relative"}}>
      <ABG/>
      <div style={{position:"relative",zIndex:10,width:400,animation:"fadeUp 0.6s ease-out"}}>
        <div style={{textAlign:"center",marginBottom:30}}>
          <div style={{width:80,height:80,borderRadius:20,background:"linear-gradient(135deg,#00d4ff,#7c3aed)",margin:"0 auto 14px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:34,boxShadow:"0 0 36px rgba(0,212,255,0.48)"}}>🎓</div>
          <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:22,fontWeight:900,background:"linear-gradient(90deg,#00d4ff,#a855f7)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",letterSpacing:3}}>SMART CAMPUS</div>
          <div style={{color:"rgba(255,255,255,0.35)",fontSize:11,letterSpacing:4,marginTop:5}}>DIGITAL NOTICE BOARD SYSTEM</div>
        </div>
        <div style={{background:"rgba(255,255,255,0.04)",backdropFilter:"blur(24px)",border:"1px solid rgba(0,212,255,0.11)",borderRadius:18,padding:36}}>
          <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:16,fontWeight:700,color:"#fff",marginBottom:3,letterSpacing:2}}>ADMIN LOGIN</div>
          <div style={{color:"rgba(255,255,255,0.32)",fontSize:11,letterSpacing:1,marginBottom:24}}>Authorized Personnel Only</div>
          {err&&<div style={{background:"rgba(255,45,85,0.11)",border:"1px solid rgba(255,45,85,0.32)",borderRadius:9,padding:"9px 14px",color:"#ff2d55",fontSize:12,marginBottom:18}}>⚠️ {err}</div>}
          {[["USERNAME","text",u,setU],["PASSWORD","password",p,setP]].map(([lbl,type,val,set])=>(
            <div key={lbl} style={{marginBottom:16}}>
              <div style={{color:"rgba(255,255,255,0.35)",fontSize:9,letterSpacing:2.5,marginBottom:6}}>{lbl}</div>
              <input type={type} value={val} onChange={e=>set(e.target.value)} onKeyDown={e=>e.key==="Enter"&&go()} placeholder={type==="password"?"••••••••":"admin"} style={inp}
                onFocus={e=>{e.target.style.border="1px solid rgba(0,212,255,0.55)";e.target.style.boxShadow="0 0 16px rgba(0,212,255,0.13)"}}
                onBlur={e=>{e.target.style.border="1px solid rgba(0,212,255,0.2)";e.target.style.boxShadow="none"}}/>
            </div>
          ))}
          <button onClick={go} disabled={ld} style={{width:"100%",padding:14,borderRadius:10,border:"none",background:"linear-gradient(135deg,#00d4ff,#7c3aed)",color:"#fff",fontSize:14,fontWeight:700,cursor:"pointer",letterSpacing:3,fontFamily:"'Orbitron',sans-serif",boxShadow:"0 0 26px rgba(0,212,255,0.32)",opacity:ld?0.7:1}}>
            {ld?"AUTHENTICATING...":"ENTER SYSTEM →"}
          </button>
          <div style={{textAlign:"center",marginTop:14,color:"rgba(255,255,255,0.22)",fontSize:10,letterSpacing:1}}>admin / admin123</div>
        </div>
      </div>
    </div>
  );
}

function AdminApp() {
  const [auth,setAuth]=useState(false);
  const [page,setPage]=useState("dash");
  const [notices,setNotices]=useState(()=>loadData(STORE_KEY,DEFAULT_NOTICES));
  const [posters,setPosters]=useState(()=>loadData(POSTERS_KEY,DEFAULT_POSTERS));
  useEffect(()=>saveData(STORE_KEY,notices),[notices]);
  useEffect(()=>saveData(POSTERS_KEY,posters),[posters]);
  if(!auth) return <ALogin onLogin={()=>setAuth(true)}/>;
  return(
    <div style={{background:"#020817",minHeight:"100vh",color:"#e2e8f0",position:"relative"}}>
      <ABG/>
      <ASidebar page={page} set={setPage} logout={()=>setAuth(false)}/>
      <ATopBar page={page} notices={notices}/>
      <main style={{marginLeft:252,marginTop:60,padding:24,minHeight:"calc(100vh - 60px)",position:"relative",zIndex:5}}>
        {page==="dash"    &&<ADash notices={notices} posters={posters} setPage={setPage}/>}
        {page==="upload"  &&<AUpload onAdd={n=>{const u=[n,...notices];setNotices(u);}}/>}
        {page==="manage"  &&<AManage notices={notices} setNotices={setNotices}/>}
        {page==="posters" &&<APosters posters={posters} setPosters={setPosters}/>}
        {page==="screens" &&<AScreens notices={notices}/>}
        {page==="settings"&&<ASettings/>}
      </main>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
//  ROOT — Route to Admin OR Display Screen
// ══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [route, setRoute] = useState(getRoute);

  useEffect(() => {
    const handler = () => setRoute(getRoute());
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);

  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;800;900&family=Rajdhani:wght@300;400;500;600;700&family=Exo+2:wght@300;400;500;600;700;800&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }, []);

  // DISPLAY SCREEN — completely isolated, no admin UI anywhere
  if (route.mode === "display") {
    return <DisplayScreen dept={route.dept} />;
  }

  // ADMIN PANEL — completely isolated, no display screen UI
  return <AdminApp />;
}
