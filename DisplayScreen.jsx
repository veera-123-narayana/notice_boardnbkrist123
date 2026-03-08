// ╔══════════════════════════════════════════════════════════════════════╗
// ║   SMART CAMPUS — DEPARTMENT DISPLAY SCREEN                          ║
// ║   Pure kiosk mode. Zero admin UI. Auto-scroll. Auto-refresh.        ║
// ║   Run this on a separate monitor/Raspberry Pi.                      ║
// ║   Usage: Open this file, pass ?dept=CSE in URL or set prop.         ║
// ╚══════════════════════════════════════════════════════════════════════╝

import { useState, useEffect, useRef, useCallback } from "react";

// ── Storage Keys (must match Admin Panel) ─────────────────────────────────────
const STORE_KEY   = "campus_notices_v2";
const POSTERS_KEY = "campus_posters_v2";

// ── Department config ─────────────────────────────────────────────────────────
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

// ── Fallback data if localStorage is empty ────────────────────────────────────
const FALLBACK_NOTICES = [
  { id:1, title:"Campus Placement Drive – TCS & Wipro", description:"TCS & Wipro visiting campus on March 25. Eligible: 2025 batch. Report to auditorium at 9 AM sharp with updated resume and ID.", department:"Main Display", priority:"urgent", date:"2025-03-25", image:"https://images.unsplash.com/photo-1573164713988-8665fc963095?w=1200&q=80", active:true },
  { id:2, title:"Annual Symposium 2025", description:"National Level Technical Symposium – Register before March 20. All departments welcome. Prizes worth ₹1 Lakh. Individual and team events.", department:"CSE", priority:"high", date:"2025-03-20", image:"https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80", active:true },
  { id:3, title:"NAAC Peer Team Inspection", description:"NAAC peer team visiting on April 5. All departments must submit compliance reports and documentation by March 30.", department:"Academic Block", priority:"urgent", date:"2025-04-05", image:"", active:true },
  { id:4, title:"Final Year Project Expo", description:"Final year project expo registrations now open! Submit your abstracts to the department office. Last date: March 28. All branches welcome.", department:"AIDS", priority:"medium", date:"2025-03-28", image:"https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1200&q=80", active:true },
  { id:5, title:"Bridge Building Contest", description:"Inter-college civil engineering bridge building contest. Teams of 4. Register at civil dept office by March 22. Materials provided.", department:"Civil", priority:"medium", date:"2025-03-22", image:"", active:true },
  { id:6, title:"Robotics & Automation Workshop", description:"Two-day workshop on advanced robotics and automation. Expert faculty from IIT Chennai. Limited seats – Fee: ₹500 only.", department:"Mechanical", priority:"high", date:"2025-03-18", image:"", active:true },
  { id:7, title:"IoT Hackathon 2025", description:"24-hour hackathon on Internet of Things. Cash prizes for top 3 teams. Open to all ECE & EEE students. Register before March 28.", department:"ECE", priority:"high", date:"2025-03-30", image:"https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80", active:true },
  { id:8, title:"Power Systems Seminar", description:"Guest lecture on renewable energy systems. Resource: Dr. K. Rajan, NIT Trichy. Venue: EEE Seminar Hall at 10 AM.", department:"EEE", priority:"medium", date:"2025-03-19", image:"", active:true },
  { id:9, title:"Library Open 24×7 – Exam Season", description:"Library will remain open around the clock during exam season from April 1. Carry your college ID card. Silence mandatory.", department:"Academic Block", priority:"low", date:"2025-04-01", image:"", active:true },
  { id:10, title:"Holiday Notice – Holi Festival", description:"College holiday on March 14 on account of Holi celebrations. All classes and lab sessions rescheduled. Check updated timetable.", department:"Main Display", priority:"low", date:"2025-03-14", image:"", active:true },
];

const FALLBACK_POSTERS = [
  { id:1, title:"National Symposium 2025", url:"https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1920&q=90", active:true },
  { id:2, title:"Campus Life", url:"https://images.unsplash.com/photo-1562774053-701939374585?w=1920&q=90", active:true },
  { id:3, title:"Innovation Hub", url:"https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1920&q=90", active:true },
  { id:4, title:"Placement Season", url:"https://images.unsplash.com/photo-1573164713988-8665fc963095?w=1920&q=90", active:true },
  { id:5, title:"Tech Excellence", url:"https://images.unsplash.com/photo-1518770660439-4636190af475?w=1920&q=90", active:true },
];

// ── Helpers ───────────────────────────────────────────────────────────────────
function useTime() {
  const [t,setT]=useState(new Date());
  useEffect(()=>{ const i=setInterval(()=>setT(new Date()),1000); return ()=>clearInterval(i); },[]);
  return t;
}

function loadData(key, fallback) {
  try { const d=localStorage.getItem(key); return d?JSON.parse(d):fallback; } catch { return fallback; }
}

const pc = p => p==="urgent"?"#ff2d55":p==="high"?"#ff9f0a":p==="medium"?"#30d158":"#6b7280";
const pb = p => p==="urgent"?"rgba(255,45,85,0.18)":p==="high"?"rgba(255,159,10,0.18)":p==="medium"?"rgba(48,209,88,0.15)":"rgba(107,114,128,0.15)";

// ── Get department from URL hash or prop ──────────────────────────────────────
function getDeptFromURL() {
  const hash = window.location.hash;
  if (hash.startsWith("#display=")) {
    return decodeURIComponent(hash.replace("#display=",""));
  }
  const params = new URLSearchParams(window.location.search);
  return params.get("dept") || localStorage.getItem("campus_display_dept") || "Main Display";
}

// ── CSS ────────────────────────────────────────────────────────────────────────
const DISPLAY_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;800;900&family=Rajdhani:wght@400;500;600;700&family=Exo+2:wght@300;400;500;600;700;800&display=swap');
  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
  html, body { width:100%; height:100%; overflow:hidden; background:#020817; cursor:none; user-select:none; }
  
  @keyframes noticeIn    { from{opacity:0;transform:translateY(-30px) scale(0.97)} to{opacity:1;transform:translateY(0) scale(1)} }
  @keyframes noticeOut   { from{opacity:1;transform:translateY(0) scale(1)} to{opacity:0;transform:translateY(20px) scale(0.97)} }
  @keyframes posterFade  { 0%{opacity:0;transform:scale(1.04)} 10%{opacity:1;transform:scale(1)} 90%{opacity:1;transform:scale(1.02)} 100%{opacity:0;transform:scale(1.04)} }
  @keyframes tickerMove  { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
  @keyframes orbFloat1   { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(60px,40px) scale(1.15)} 66%{transform:translate(-30px,60px) scale(0.9)} }
  @keyframes orbFloat2   { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(-50px,-40px) scale(1.2)} 66%{transform:translate(40px,-60px) scale(0.88)} }
  @keyframes orbFloat3   { 0%,100%{transform:translate(0,0)} 50%{transform:translate(-40px,50px)} }
  @keyframes urgentPulse { 0%,100%{box-shadow:0 0 20px rgba(255,45,85,0.4),0 0 0 0 rgba(255,45,85,0.3)} 50%{box-shadow:0 0 40px rgba(255,45,85,0.8),0 0 20px rgba(255,45,85,0.4)} }
  @keyframes dotBlink    { 0%,100%{opacity:1} 50%{opacity:0.2} }
  @keyframes scanline    { 0%{top:-2%} 100%{top:101%} }
  @keyframes clockGlow   { 0%,100%{text-shadow:0 0 20px var(--c1,#00d4ff),0 0 40px var(--c1,#00d4ff)44} 50%{text-shadow:0 0 40px var(--c1,#00d4ff),0 0 80px var(--c1,#00d4ff)66,0 0 120px var(--c1,#00d4ff)22} }
  @keyframes headerShimmer { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
  @keyframes progressBar { from{width:0%} to{width:100%} }
  @keyframes spin        { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
  @keyframes fadeIn      { from{opacity:0} to{opacity:1} }
  
  .notice-card { animation: noticeIn 0.6s cubic-bezier(0.22,1,0.36,1) both; }
  .notice-card.leaving { animation: noticeOut 0.5s ease-in forwards; }
  
  ::-webkit-scrollbar { display:none; }
`;

// ── Ambient Background ─────────────────────────────────────────────────────────
function AmbientBG({ c1, c2, c3 }) {
  return (
    <div style={{position:"fixed",inset:0,zIndex:0,pointerEvents:"none",overflow:"hidden",background:`linear-gradient(135deg, #020817 0%, ${c3} 50%, #020817 100%)`}}>
      <div style={{position:"absolute",width:"80vw",height:"80vw",borderRadius:"50%",background:`radial-gradient(circle, ${c1}12 0%, transparent 60%)`,top:"-30%",left:"-20%",animation:"orbFloat1 20s ease-in-out infinite"}}/>
      <div style={{position:"absolute",width:"70vw",height:"70vw",borderRadius:"50%",background:`radial-gradient(circle, ${c2}10 0%, transparent 60%)`,bottom:"-30%",right:"-20%",animation:"orbFloat2 25s ease-in-out infinite"}}/>
      <div style={{position:"absolute",width:"50vw",height:"50vw",borderRadius:"50%",background:`radial-gradient(circle, ${c1}08 0%, transparent 60%)`,top:"30%",left:"35%",animation:"orbFloat3 18s ease-in-out infinite"}}/>
      {/* Grid */}
      <div style={{position:"absolute",inset:0,backgroundImage:`linear-gradient(${c1}08 1px,transparent 1px),linear-gradient(90deg,${c1}08 1px,transparent 1px)`,backgroundSize:"80px 80px"}}/>
      {/* Scanline */}
      <div style={{position:"absolute",left:0,right:0,height:"2px",background:`linear-gradient(90deg,transparent,${c1}30,transparent)`,animation:"scanline 8s linear infinite",zIndex:1}}/>
      {/* Grain overlay */}
      <div style={{position:"absolute",inset:0,opacity:0.03,backgroundImage:"url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"}}/>
    </div>
  );
}

// ── Header ─────────────────────────────────────────────────────────────────────
function Header({ dept, theme, time }) {
  const { c1, c2, icon, short } = theme;
  return (
    <div style={{position:"relative",zIndex:20,flexShrink:0,height:"14vh",minHeight:100,maxHeight:140,display:"flex",alignItems:"center",padding:"0 3vw",background:`linear-gradient(180deg, rgba(2,8,23,0.98) 0%, rgba(2,8,23,0.85) 100%)`,backdropFilter:"blur(20px)",borderBottom:`1px solid ${c1}25`}}>
      {/* Left: College + Dept */}
      <div style={{display:"flex",alignItems:"center",gap:"2vw",flex:1}}>
        <div style={{width:"7vh",height:"7vh",borderRadius:"16px",background:`linear-gradient(135deg,${c1}50,${c2}50)`,border:`2px solid ${c1}60`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"3.5vh",boxShadow:`0 0 30px ${c1}50,0 0 60px ${c1}20`,flexShrink:0}}>
          {icon}
        </div>
        <div>
          <div style={{fontFamily:"'Exo 2',sans-serif",fontSize:"1.4vh",fontWeight:400,color:"rgba(255,255,255,0.5)",letterSpacing:"0.3em",textTransform:"uppercase",marginBottom:"0.4vh"}}>
            Excel Engineering College — Komarapalayam
          </div>
          <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:"3.2vh",fontWeight:900,background:`linear-gradient(90deg,${c1},${c2},${c1})`,backgroundSize:"200% auto",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",letterSpacing:"0.12em",animation:"headerShimmer 4s ease infinite"}}>
            {short}
          </div>
        </div>
      </div>

      {/* Center: Live indicator */}
      <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:"0.8vh"}}>
        <div style={{display:"flex",alignItems:"center",gap:"0.8vw",background:`${c1}10`,border:`1px solid ${c1}30`,borderRadius:"2vw",padding:"0.8vh 1.5vw"}}>
          <div style={{width:"0.8vh",height:"0.8vh",borderRadius:"50%",background:"#30d158",boxShadow:"0 0 8px #30d158",animation:"dotBlink 1.5s ease-in-out infinite",flexShrink:0}}/>
          <span style={{fontFamily:"'Orbitron',sans-serif",fontSize:"1.2vh",color:"#30d158",letterSpacing:"0.2em",fontWeight:700}}>LIVE</span>
        </div>
        <div style={{fontSize:"1vh",color:"rgba(255,255,255,0.35)",letterSpacing:"0.15em"}}>
          {time.toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}
        </div>
      </div>

      {/* Right: Clock */}
      <div style={{flex:1,display:"flex",justifyContent:"flex-end",alignItems:"center"}}>
        <div style={{textAlign:"right"}}>
          <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:"6vh",fontWeight:900,background:`linear-gradient(135deg,#fff,${c1})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",lineHeight:1,animation:"clockGlow 3s ease-in-out infinite","--c1":c1}}>
            {time.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false})}
          </div>
          <div style={{fontFamily:"'Exo 2',sans-serif",fontSize:"1.3vh",color:"rgba(255,255,255,0.4)",letterSpacing:"0.2em",marginTop:"0.3vh"}}>
            {time.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit",hour12:true}).split(" ")[1]}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Notice Card ───────────────────────────────────────────────────────────────
function NoticeCard({ notice, theme, idx, isVisible }) {
  const { c1 } = theme;
  const isUrgent = notice.priority === "urgent";
  return (
    <div className="notice-card" style={{
      background: isUrgent ? "rgba(255,45,85,0.07)" : "rgba(255,255,255,0.03)",
      backdropFilter: "blur(12px)",
      border: `1px solid ${isUrgent ? "rgba(255,45,85,0.5)" : c1+"18"}`,
      borderLeft: `4px solid ${pc(notice.priority)}`,
      borderRadius: "1.2vw",
      padding: "1.8vh 1.5vw",
      marginBottom: "1.5vh",
      flexShrink: 0,
      animationDelay: `${idx * 0.12}s`,
      boxShadow: isUrgent ? "0 0 30px rgba(255,45,85,0.2),inset 0 0 30px rgba(255,45,85,0.03)" : `0 4px 20px rgba(0,0,0,0.3)`,
      ...(isUrgent ? {animation: "noticeIn 0.6s cubic-bezier(0.22,1,0.36,1) both, urgentPulse 3s ease-in-out infinite 0.6s"} : {})
    }}>
      {/* Priority + Dept badges */}
      <div style={{display:"flex",alignItems:"center",gap:"0.6vw",marginBottom:"1vh",flexWrap:"wrap"}}>
        {isUrgent && <span style={{fontFamily:"'Orbitron',sans-serif",fontSize:"1vh",color:"#ff2d55",background:"rgba(255,45,85,0.15)",border:"1px solid rgba(255,45,85,0.5)",borderRadius:"0.5vw",padding:"0.3vh 0.8vw",letterSpacing:"0.15em",fontWeight:700,animation:"dotBlink 1s infinite"}}>🚨 URGENT</span>}
        <span style={{fontFamily:"'Exo 2',sans-serif",fontSize:"1vh",color:pc(notice.priority),background:pb(notice.priority),border:`1px solid ${pc(notice.priority)}40`,borderRadius:"0.5vw",padding:"0.3vh 0.8vw",letterSpacing:"0.12em",fontWeight:700}}>{notice.priority.toUpperCase()}</span>
        <span style={{fontFamily:"'Exo 2',sans-serif",fontSize:"1vh",color:c1,background:`${c1}12`,border:`1px solid ${c1}30`,borderRadius:"0.5vw",padding:"0.3vh 0.8vw",letterSpacing:"0.08em"}}>{notice.department}</span>
        <span style={{marginLeft:"auto",fontSize:"1vh",color:"rgba(255,255,255,0.35)",fontFamily:"'Exo 2',sans-serif"}}>📅 {notice.date}</span>
      </div>

      {/* Title */}
      <div style={{fontFamily:"'Exo 2',sans-serif",fontSize:"2.2vh",fontWeight:700,color:"#fff",marginBottom:"0.8vh",lineHeight:1.25}}>
        {notice.title}
      </div>

      {/* Description */}
      <div style={{fontFamily:"'Rajdhani',sans-serif",fontSize:"1.7vh",color:"rgba(255,255,255,0.65)",lineHeight:1.55}}>
        {notice.description}
      </div>

      {/* Image */}
      {notice.image && (
        <img src={notice.image} alt="" style={{width:"100%",borderRadius:"0.8vw",marginTop:"1.2vh",maxHeight:"18vh",objectFit:"cover",opacity:0.85}} onError={e=>e.target.style.display="none"}/>
      )}
    </div>
  );
}

// ── Auto-Scrolling Notice List ────────────────────────────────────────────────
function NoticeList({ notices, theme }) {
  const { c1 } = theme;
  const scrollRef = useRef(null);
  const animRef = useRef(null);
  const posRef = useRef(0);

  // Smooth auto-scroll
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || notices.length === 0) return;

    let speed = 0.6; // px per frame
    let paused = false;

    const scroll = () => {
      if (!paused && el) {
        posRef.current += speed;
        // When we've scrolled through half (we duplicate the list), reset
        if (posRef.current >= el.scrollHeight / 2) {
          posRef.current = 0;
        }
        el.scrollTop = posRef.current;
      }
      animRef.current = requestAnimationFrame(scroll);
    };

    animRef.current = requestAnimationFrame(scroll);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [notices]);

  const doubled = [...notices, ...notices]; // infinite loop effect

  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",padding:"2vh 2vw 2vh 2.5vw"}}>
      {/* Section header */}
      <div style={{display:"flex",alignItems:"center",gap:"1vw",marginBottom:"1.5vh",flexShrink:0}}>
        <div style={{width:"0.5vw",height:"3vh",background:`linear-gradient(180deg,${c1},transparent)`,borderRadius:"0.3vw"}}/>
        <span style={{fontFamily:"'Orbitron',sans-serif",fontSize:"1.4vh",fontWeight:700,color:c1,letterSpacing:"0.25em"}}>DEPARTMENT NOTICES</span>
        <div style={{flex:1,height:"1px",background:`linear-gradient(90deg,${c1}40,transparent)`}}/>
        <span style={{fontFamily:"'Exo 2',sans-serif",fontSize:"1.1vh",color:"rgba(255,255,255,0.35)"}}>{notices.length} ACTIVE</span>
      </div>

      {/* Scrolling container */}
      <div ref={scrollRef} style={{flex:1,overflow:"hidden",position:"relative"}}>
        {notices.length === 0 ? (
          <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:"100%",color:"rgba(255,255,255,0.2)"}}>
            <div style={{fontSize:"5vh",marginBottom:"2vh"}}>📋</div>
            <div style={{fontFamily:"'Exo 2',sans-serif",fontSize:"2vh"}}>No active notices for this department</div>
          </div>
        ) : (
          doubled.map((n, i) => (
            <NoticeCard key={`${n.id}-${i}`} notice={n} theme={theme} idx={i % notices.length} isVisible={true} />
          ))
        )}
      </div>

      {/* Fade overlays for smooth scroll edge */}
      <div style={{position:"absolute",top:"14vh",left:0,width:"50%",height:"8vh",background:`linear-gradient(180deg,${theme.c3},transparent)`,pointerEvents:"none",zIndex:5}}/>
      <div style={{position:"absolute",bottom:"7vh",left:0,width:"50%",height:"12vh",background:`linear-gradient(0deg,rgba(2,8,23,0.9),transparent)`,pointerEvents:"none",zIndex:5}}/>
    </div>
  );
}

// ── Poster Carousel ───────────────────────────────────────────────────────────
function PosterCarousel({ posters, theme }) {
  const { c1, c2 } = theme;
  const [idx, setIdx] = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  const active = posters.filter(p => p.active);
  const DURATION = 7000; // ms per poster

  useEffect(() => {
    if (active.length <= 1) return;
    const t = setInterval(() => {
      setTransitioning(true);
      setTimeout(() => {
        setIdx(x => (x + 1) % active.length);
        setTransitioning(false);
      }, 600);
    }, DURATION);
    return () => clearInterval(t);
  }, [active.length]);

  if (active.length === 0) {
    return (
      <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",borderLeft:`1px solid ${c1}12`,background:"rgba(0,0,0,0.3)"}}>
        <div style={{textAlign:"center",color:"rgba(255,255,255,0.2)"}}>
          <div style={{fontSize:"8vh",marginBottom:"2vh"}}>🖼</div>
          <div style={{fontFamily:"'Exo 2',sans-serif",fontSize:"2vh"}}>No posters configured</div>
        </div>
      </div>
    );
  }

  const poster = active[idx];

  return (
    <div style={{position:"relative",overflow:"hidden",borderLeft:`1px solid ${c1}12`,display:"flex",flexDirection:"column"}}>
      {/* Poster image */}
      <div style={{flex:1,position:"relative",overflow:"hidden"}}>
        <img
          key={poster.id}
          src={poster.url}
          alt={poster.title}
          style={{width:"100%",height:"100%",objectFit:"cover",opacity:transitioning?0:1,transform:transitioning?"scale(1.04)":"scale(1)",transition:"opacity 0.6s ease, transform 0.6s ease"}}
          onError={e=>{e.target.src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%230a0f2e'/%3E%3C/svg%3E"}}
        />
        {/* Color overlay */}
        <div style={{position:"absolute",inset:0,background:`linear-gradient(135deg,${c1}08,${c2}05,transparent 70%)`}}/>
        {/* Bottom gradient */}
        <div style={{position:"absolute",bottom:0,left:0,right:0,height:"35%",background:"linear-gradient(0deg,rgba(2,8,23,0.95),transparent)"}}/>

        {/* Poster info overlay */}
        <div style={{position:"absolute",bottom:0,left:0,right:0,padding:"2vh 2vw"}}>
          <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:"1.6vh",fontWeight:700,color:"#fff",marginBottom:"1.2vh",textShadow:"0 2px 10px rgba(0,0,0,0.8)"}}>{poster.title}</div>
          {/* Progress dots */}
          <div style={{display:"flex",gap:"0.6vw",alignItems:"center"}}>
            {active.map((_,pi)=>(
              <div key={pi} style={{height:"3px",flex:1,borderRadius:"2px",background:pi===idx?c1:"rgba(255,255,255,0.2)",transition:"all 0.4s",boxShadow:pi===idx?`0 0 8px ${c1}`:"none"}}/>
            ))}
          </div>
        </div>

        {/* Progress bar for current poster */}
        <div style={{position:"absolute",top:0,left:0,right:0,height:"3px",background:"rgba(255,255,255,0.05)"}}>
          <div key={`${idx}-${Date.now()}`} style={{height:"100%",background:`linear-gradient(90deg,${c1},${c2})`,boxShadow:`0 0 8px ${c1}`,animation:`progressBar ${DURATION/1000}s linear forwards`}}/>
        </div>
      </div>
    </div>
  );
}

// ── News Ticker ───────────────────────────────────────────────────────────────
function Ticker({ notices, theme }) {
  const { c1, c2 } = theme;
  const items = [...notices, ...notices]; // duplicate for seamless loop

  return (
    <div style={{position:"relative",zIndex:20,height:"6.5vh",minHeight:44,maxHeight:56,background:"rgba(2,8,23,0.97)",borderTop:`1px solid ${c1}30`,display:"flex",alignItems:"center",overflow:"hidden",flexShrink:0}}>
      {/* Label */}
      <div style={{background:`linear-gradient(135deg,${c1},${c2})`,height:"100%",display:"flex",alignItems:"center",padding:"0 2vw",flexShrink:0,position:"relative",zIndex:2}}>
        <div style={{display:"flex",alignItems:"center",gap:"0.6vw"}}>
          <div style={{width:"0.6vh",height:"0.6vh",borderRadius:"50%",background:"#fff",animation:"dotBlink 1s infinite"}}/>
          <span style={{fontFamily:"'Orbitron',sans-serif",fontSize:"1.3vh",fontWeight:700,color:"#fff",letterSpacing:"0.2em",whiteSpace:"nowrap"}}>LIVE UPDATES</span>
        </div>
        {/* Arrow */}
        <div style={{position:"absolute",right:"-1.5vh",top:"50%",transform:"translateY(-50%)",width:0,height:0,borderTop:`3vh solid transparent`,borderBottom:`3vh solid transparent`,borderLeft:`1.5vh solid ${c2}`,zIndex:3}}/>
      </div>

      {/* Scrolling content */}
      <div style={{overflow:"hidden",flex:1,paddingLeft:"2vw"}}>
        <div style={{display:"flex",animation:`tickerMove ${Math.max(notices.length*12,40)}s linear infinite`,whiteSpace:"nowrap"}}>
          {items.map((n,i)=>(
            <span key={i} style={{marginRight:"8vw",fontFamily:"'Rajdhani',sans-serif",fontSize:"1.9vh",fontWeight:600,color:n.priority==="urgent"?"#ff2d55":n.priority==="high"?"#ff9f0a":"rgba(255,255,255,0.75)",display:"inline-flex",alignItems:"center",gap:"0.6vw"}}>
              <span style={{color:pc(n.priority),fontSize:"0.7em"}}>◆</span>
              {n.title}
              <span style={{color:"rgba(255,255,255,0.3)",fontWeight:400,fontSize:"0.85em"}}>— {n.department}</span>
              {n.priority==="urgent" && <span style={{background:"rgba(255,45,85,0.2)",border:"1px solid rgba(255,45,85,0.5)",borderRadius:"0.3vw",padding:"0.1vh 0.4vw",fontSize:"0.7em",color:"#ff2d55",letterSpacing:"0.1em",fontFamily:"'Orbitron',sans-serif"}}>URGENT</span>}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Emergency Banner ──────────────────────────────────────────────────────────
function EmergencyBanner({ notices }) {
  const urgent = notices.filter(n=>n.priority==="urgent"&&n.active);
  const [idx,setIdx]=useState(0);
  useEffect(()=>{
    if(urgent.length<=1) return;
    const t=setInterval(()=>setIdx(x=>(x+1)%urgent.length),5000);
    return ()=>clearInterval(t);
  },[urgent.length]);

  if(urgent.length===0) return null;
  const n=urgent[idx];

  return (
    <div style={{position:"relative",zIndex:15,flexShrink:0,padding:"0.8vh 3vw",background:"linear-gradient(90deg,rgba(255,45,85,0.15),rgba(255,45,85,0.08),rgba(255,45,85,0.15))",borderBottom:"1px solid rgba(255,45,85,0.4)",display:"flex",alignItems:"center",gap:"1.5vw",animation:"urgentPulse 2.5s ease-in-out infinite"}}>
      <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:"1.2vh",fontWeight:900,color:"#ff2d55",letterSpacing:"0.25em",padding:"0.4vh 1vw",border:"1px solid rgba(255,45,85,0.6)",borderRadius:"0.4vw",flexShrink:0,animation:"dotBlink 0.8s infinite"}}>🚨 URGENT</div>
      <div style={{fontFamily:"'Exo 2',sans-serif",fontSize:"1.5vh",fontWeight:700,color:"#fff"}}>{n.title}</div>
      <span style={{fontSize:"1.4vh",color:"rgba(255,255,255,0.55)",fontFamily:"'Rajdhani',sans-serif",flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{n.description}</span>
      {urgent.length>1&&<div style={{display:"flex",gap:"0.4vw",flexShrink:0}}>{urgent.map((_,i)=><div key={i} style={{width:"0.5vw",height:"0.5vw",borderRadius:"50%",background:i===idx?"#ff2d55":"rgba(255,255,255,0.2)"}}/>)}</div>}
    </div>
  );
}

// ── Main Display Screen ────────────────────────────────────────────────────────
export default function DisplayScreen({ deptProp }) {
  const dept = deptProp || getDeptFromURL();
  const theme = DEPT_THEME[dept] || DEPT_THEME["Main Display"];
  const { c1, c2 } = theme;

  const [notices, setNotices] = useState(() => {
    const all = loadData(STORE_KEY, FALLBACK_NOTICES);
    return dept === "Main Display"
      ? all.filter(n=>n.active)
      : all.filter(n=>n.active&&(n.department===dept||n.department==="Main Display"));
  });
  const [posters, setPosters] = useState(() => loadData(POSTERS_KEY, FALLBACK_POSTERS));
  const time = useTime();
  const containerRef = useRef(null);

  // ── Auto-refresh data from localStorage every 15s ─────────────────────────
  useEffect(() => {
    const refresh = () => {
      const all = loadData(STORE_KEY, FALLBACK_NOTICES);
      const filtered = dept === "Main Display"
        ? all.filter(n=>n.active)
        : all.filter(n=>n.active&&(n.department===dept||n.department==="Main Display"));
      setNotices(filtered);
      setPosters(loadData(POSTERS_KEY, FALLBACK_POSTERS));
    };
    const i = setInterval(refresh, 15000);
    return () => clearInterval(i);
  }, [dept]);

  // ── Auto-fullscreen ────────────────────────────────────────────────────────
  useEffect(() => {
    const goFS = () => {
      const el = containerRef.current || document.documentElement;
      if (el.requestFullscreen) el.requestFullscreen().catch(()=>{});
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    };
    // Try immediately + on first user interaction
    const t = setTimeout(goFS, 800);
    document.addEventListener("click", goFS, { once: true });
    return () => { clearTimeout(t); document.removeEventListener("click", goFS); };
  }, []);

  // ── Wake lock (prevent screen sleep) ──────────────────────────────────────
  useEffect(() => {
    let wakeLock = null;
    const req = async () => {
      try {
        if ("wakeLock" in navigator) wakeLock = await navigator.wakeLock.request("screen");
      } catch {}
    };
    req();
    const reAcquire = () => { if (document.visibilityState === "visible") req(); };
    document.addEventListener("visibilitychange", reAcquire);
    // Keep-alive ping every 30s
    const ping = setInterval(() => { /* heartbeat */ }, 30000);
    return () => { wakeLock?.release().catch(()=>{}); document.removeEventListener("visibilitychange",reAcquire); clearInterval(ping); };
  }, []);

  return (
    <div ref={containerRef} style={{width:"100vw",height:"100vh",display:"flex",flexDirection:"column",overflow:"hidden",position:"relative",background:"#020817",fontFamily:"'Rajdhani',sans-serif"}}>
      <style>{DISPLAY_CSS}</style>
      <AmbientBG c1={c1} c2={c2} c3={theme.c3}/>

      {/* Emergency banner */}
      <EmergencyBanner notices={notices}/>

      {/* Header */}
      <Header dept={dept} theme={theme} time={time}/>

      {/* Main content: 55% notices | 45% poster */}
      <div style={{flex:1,display:"grid",gridTemplateColumns:"55% 45%",overflow:"hidden",position:"relative",zIndex:10}}>
        <NoticeList notices={notices} theme={theme}/>
        <PosterCarousel posters={posters} theme={theme}/>
      </div>

      {/* Ticker */}
      <Ticker notices={notices.length ? notices : FALLBACK_NOTICES} theme={theme}/>
    </div>
  );
}

// ── If used as standalone HTML page (not imported as component) ───────────────
// Uncomment below when deploying as a separate HTML file on Raspberry Pi:
/*
import { createRoot } from "react-dom/client";
const root = createRoot(document.getElementById("root"));
root.render(<DisplayScreen />);
*/
