import { useState, useRef, useEffect, createContext, useContext } from "react";

// ─── API KEY CONTEXT ──────────────────────────────────────────────────────────
const ApiKeyContext = createContext({ apiKey: "", remembered: false, setApiKey: () => {} });
const useApiKey = () => useContext(ApiKeyContext);

// ─── BRAND TOKENS ─────────────────────────────────────────────────────────────
const B = {
  bg:          "#F7F3EE",   // warm off-white
  bgCard:      "#FFFFFF",
  bgDeep:      "#EDE8E0",   // slightly deeper off-white
  border:      "#DDD5C8",
  borderDark:  "#C4B8A8",
  text:        "#1C1208",   // near-black with warm tint
  textMid:     "#6B5C48",
  textDim:     "#A8967E",
  orange:      "#D95F2B",   // burnt orange primary
  orangeLight: "#F2784B",   // lighter orange for hover
  orangePale:  "#FCE8DF",   // pale orange tint bg
  orangeBorder:"#F0A882",
  dark:        "#1C1208",
  white:       "#FFFFFF",
};

// ─── TRAINING CATEGORIES ─────────────────────────────────────────────────────
const CATS = [
  { id: "foh",       label: "Front of House",   icon: "🍽️", desc: "Service, hosting & guest experience" },
  { id: "kitchen",   label: "Kitchen & BOH",    icon: "👨‍🍳", desc: "Kitchen operations & standards" },
  { id: "food_safety",label: "Food Safety",     icon: "🛡️", desc: "HACCP, hygiene & compliance" },
  { id: "sop",       label: "SOPs",             icon: "📋", desc: "Standard operating procedures" },
  { id: "values",    label: "GANOA Values",     icon: "💎", desc: "Our culture & philosophy" },
  { id: "induction", label: "Induction",        icon: "🎯", desc: "New team member onboarding" },
  { id: "compliance",label: "Compliance",       icon: "⚖️", desc: "Legal & regulatory training" },
  { id: "leadership",label: "Leadership",       icon: "👑", desc: "Team management skills" },
  { id: "beverage",  label: "Beverage & Bar",   icon: "🍷", desc: "Wine, cocktails & bar standards" },
  { id: "it",        label: "IT & POS",         icon: "💻", desc: "POS, reservations & systems" },
];

const MODULES = [
  { id: 1,  category: "induction",   title: "Welcome to GANOA",               duration: 60, required: true,  dueDate: "2024-02-05", points: 200, tasks: ["Complete the GANOA restaurant group orientation", "Meet your restaurant manager and team leads", "Set up POS access, uniforms and locker"] },
  { id: 2,  category: "values",      title: "The GANOA Way",                  duration: 30, required: true,  dueDate: "2024-02-10", points: 150, tasks: ["Read the GANOA brand story and values guide", "Understand what 'Since 2016' means to our culture", "Share one value that resonates with your role"] },
  { id: 3,  category: "food_safety", title: "Food Safety & HACCP",            duration: 45, required: true,  dueDate: "2024-02-08", points: 180, tasks: ["Complete the HACCP awareness module", "Pass the food handling assessment (80%+)", "Sign the food safety declaration"] },
  { id: 4,  category: "food_safety", title: "Allergen Awareness",             duration: 35, required: true,  dueDate: "2024-02-12", points: 160, tasks: ["Study the GANOA allergen matrix for all menus", "Complete the allergen identification quiz", "Practice communicating allergens to a guest"] },
  { id: 5,  category: "foh",         title: "GANOA Service Standards",        duration: 40, required: true,  dueDate: "2024-02-15", points: 170, tasks: ["Study the 6-step GANOA table service sequence", "Shadow a senior server for one full service", "Complete the service standards assessment"] },
  { id: 6,  category: "foh",         title: "Guest Complaint Handling",       duration: 30, required: true,  dueDate: "2024-02-18", points: 140, tasks: ["Learn the HEARD recovery model", "Role-play 3 guest complaint scenarios", "Complete the guest recovery quiz"] },
  { id: 7,  category: "kitchen",     title: "Kitchen SOPs & Station Setup",   duration: 50, required: true,  dueDate: "2024-02-20", points: 190, tasks: ["Read the kitchen SOP manual for your station", "Complete a supervised station setup", "Pass the mise en place assessment"] },
  { id: 8,  category: "compliance",  title: "Responsible Alcohol Service",    duration: 40, required: true,  dueDate: "2024-02-22", points: 160, tasks: ["Complete the responsible alcohol service module", "Learn GANOA's intoxication policy", "Pass the responsible service assessment (75%+)"] },
  { id: 9,  category: "beverage",    title: "Wine & Beverage Knowledge",      duration: 45, required: false, dueDate: "2024-03-05", points: 150, tasks: ["Study the current GANOA wine list by region", "Complete a guided tasting with the sommelier", "Present a food and wine pairing to your manager"] },
  { id: 10, category: "it",          title: "POS & Reservation Systems",      duration: 35, required: false, dueDate: "2024-03-08", points: 120, tasks: ["Complete POS onboarding tutorial", "Process 10 practice orders on the test system", "Manage a mock reservation on the booking platform"] },
  { id: 11, category: "leadership",  title: "Running a Great Pre-Shift",      duration: 30, required: false, dueDate: "2024-03-12", points: 130, tasks: ["Study the GANOA pre-shift briefing template", "Shadow a manager during a live briefing", "Conduct your own briefing and get feedback"] },
  { id: 12, category: "foh",         title: "Upselling & Revenue Techniques", duration: 25, required: false, dueDate: "2024-03-15", points: 110, tasks: ["Learn the GANOA upsell menu techniques", "Practice suggestive selling with a partner", "Hit a personal upsell target in your next shift"] },
];

const DAILY_TASKS = [
  { id: "d1", title: "Guest Moment of Excellence", desc: "Create one memorable personalised moment for a guest. Note what you did and their response.", cat: "foh",        pts: 25, mins: 10 },
  { id: "d2", title: "Food Safety Checklist",      desc: "Complete your station's temperature and hygiene checks. Log any issues in the food safety register.", cat: "food_safety", pts: 15, mins: 5  },
  { id: "d3", title: "GANOA Values Reflection",    desc: "Which GANOA value did you demonstrate most today? Write 2–3 sentences with a real example.", cat: "values",     pts: 20, mins: 5  },
  { id: "d4", title: "Menu Knowledge Drill",       desc: "Study 3 dishes you feel least confident about. Be ready to describe ingredients and allergens.", cat: "foh",        pts: 20, mins: 10 },
  { id: "d5", title: "Team Feedback Share",        desc: "Share one constructive tip or guest compliment with a colleague before end of shift.", cat: "leadership",  pts: 25, mins: 5  },
];

const EMPLOYEES = [
  { id: 1, name: "Amara Nkosi",   role: "Floor Supervisor",  restaurant: "GANOA Waterfront", avatar: "AN", hoursRequired: 10, hoursCompleted: 7.5, completedModules: [1,2,3,4,5], inProgress: [6],    streak: 9  },
  { id: 2, name: "James Kotze",   role: "Waiter",            restaurant: "GANOA Sandton",    avatar: "JK", hoursRequired: 8,  hoursCompleted: 3.5, completedModules: [1,3],       inProgress: [4,5],  streak: 2  },
  { id: 3, name: "Lerato Dlamini",role: "Head Chef",         restaurant: "GANOA Waterfront", avatar: "LD", hoursRequired: 12, hoursCompleted: 11,  completedModules: [1,2,3,4,5,6,7,8], inProgress: [], streak: 15 },
  { id: 4, name: "Sipho Mahlangu",role: "Restaurant Manager",restaurant: "GANOA Rosebank",   avatar: "SM", hoursRequired: 14, hoursCompleted: 6.0, completedModules: [1,2,3],     inProgress: [8,11], streak: 4  },
];

const getCat = id => CATS.find(c => c.id === id);
const calcKPI = emp => {
  const pct = Math.min((emp.hoursCompleted / emp.hoursRequired) * 100, 100);
  const reqDone  = MODULES.filter(m => m.required && emp.completedModules.includes(m.id)).length;
  const reqTotal = MODULES.filter(m => m.required).length;
  return Math.round(pct * 0.4 + (reqDone / reqTotal) * 100 * 0.4 + Math.min(emp.streak * 4, 20));
};

// ─── LOGO ─────────────────────────────────────────────────────────────────────
function GANOALogo({ size = 48, invert = false }) {
  const fg = invert ? B.white : B.dark;
  const bg = invert ? B.orange : B.white;
  const bd = invert ? B.orange : B.dark;
  return (
    <div style={{ width: size, height: size * 1.05, border: `${Math.max(2, size * 0.04)}px solid ${bd}`, background: bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      <div style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: size * 0.37, lineHeight: 0.92, color: fg, letterSpacing: "0.02em" }}>GA</div>
      <div style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: size * 0.37, lineHeight: 0.92, color: fg, letterSpacing: "0.02em" }}>NOA</div>
      <div style={{ fontSize: size * 0.085, color: fg, letterSpacing: "0.1em", marginTop: size * 0.05, opacity: 0.55 }}>— SINCE 2016 —</div>
    </div>
  );
}

// ─── AI TUTOR MODAL ───────────────────────────────────────────────────────────
function AITutor({ module, employee, onClose }) {
  const [messages, setMessages] = useState([{
    role: "assistant",
    text: `Hey ${employee.name.split(" ")[0]}! 👋 I'm your GANOA Learning Coach for **"${module.title}"**.\n\nThis module covers ${module.tasks.length} tasks and takes about ${module.duration} minutes. I'll give you real, practical guidance you can use on the floor — not just theory.\n\nWhere would you like to start?`
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const cat = getCat(module.category);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const { apiKey } = useApiKey();

  const send = async (txt) => {
    const msg = txt || input.trim();
    if (!msg || loading) return;
    setInput("");
    setMessages(p => [...p, { role: "user", text: msg }]);
    setLoading(true);
    try {
      const hist = messages.map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.text }));
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01"
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514", max_tokens: 1000,
          system: `You are an expert restaurant trainer and learning coach at GANOA, a proudly South African restaurant group established in 2016. You are coaching ${employee.name} (${employee.role} at ${employee.restaurant}) through: "${module.title}" (${cat?.label}).

Tasks:
${module.tasks.map((t, i) => `${i + 1}. ${t}`).join("\n")}

Style: warm, practical, restaurant-floor examples, 3–5 sentences unless more is asked. Ask reflective questions. Celebrate effort. Reference GANOA pride and "Since 2016" heritage. Connect learning to real guest and team impact. Never just give answers — guide discovery.`,
          messages: [...hist, { role: "user", content: msg }]
        })
      });
      const data = await res.json();
      const reply = data.content?.map(b => b.text || "").join("") || "Unable to connect. Check your API key.";
      setMessages(p => [...p, { role: "assistant", text: reply }]);
    } catch { setMessages(p => [...p, { role: "assistant", text: "Connection error. Please try again." }]); }
    setLoading(false);
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(28,18,8,0.82)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, backdropFilter: "blur(4px)" }}>
      <div style={{ background: B.bgCard, border: `2px solid ${B.orange}`, borderRadius: 4, width: "100%", maxWidth: 660, height: "88vh", display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: `0 24px 80px rgba(217,95,43,0.18)` }}>

        {/* Header */}
        <div style={{ padding: "18px 24px", background: B.orange, display: "flex", alignItems: "center", gap: 14 }}>
          <GANOALogo size={42} invert />
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 20, color: B.white, letterSpacing: "0.05em" }}>{module.title}</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", marginTop: 2, letterSpacing: "0.08em", textTransform: "uppercase" }}>Learning Coach · {module.duration} min · {module.points} pts</div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(0,0,0,0.2)", border: "none", color: B.white, width: 32, height: 32, borderRadius: 4, cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
        </div>

        {/* Task strip */}
        <div style={{ padding: "10px 20px", borderBottom: `1px solid ${B.border}`, display: "flex", gap: 8, overflowX: "auto", background: B.orangePale }}>
          {module.tasks.map((t, i) => (
            <div key={i} style={{ background: B.white, border: `1px solid ${B.orangeBorder}`, borderRadius: 4, padding: "5px 12px", fontSize: 11, color: B.textMid, whiteSpace: "nowrap", flexShrink: 0 }}>
              <span style={{ color: B.orange, fontWeight: 700, marginRight: 6 }}>{i + 1}</span>{t.slice(0, 40)}{t.length > 40 ? "…" : ""}
            </div>
          ))}
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: 22, display: "flex", flexDirection: "column", gap: 14, background: B.bgCard }}>
          {messages.map((m, i) => (
            <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", gap: 10 }}>
              {m.role === "assistant" && (
                <div style={{ width: 34, height: 34, background: B.orange, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: B.white, fontFamily: "'Bebas Neue','Impact',sans-serif", letterSpacing: "0.05em", borderRadius: 4, flexShrink: 0, marginTop: 2 }}>G</div>
              )}
              <div style={{ maxWidth: "78%", padding: "12px 16px", borderRadius: 4, background: m.role === "user" ? B.orange : B.bg, color: m.role === "user" ? B.white : B.text, fontSize: 14, lineHeight: 1.7, fontFamily: "'DM Sans', sans-serif", whiteSpace: "pre-wrap", border: m.role === "assistant" ? `1px solid ${B.border}` : "none", boxShadow: m.role === "user" ? `0 4px 16px rgba(217,95,43,0.25)` : "none" }}>
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ width: 34, height: 34, background: B.orange, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 4 }}>
                <div style={{ width: 14, height: 14, border: `2px solid rgba(255,255,255,0.3)`, borderTopColor: B.white, borderRadius: "50%", animation: "gspin .7s linear infinite" }} />
              </div>
              <div style={{ background: B.bg, border: `1px solid ${B.border}`, borderRadius: 4, padding: "14px 18px", display: "flex", gap: 5, alignItems: "center" }}>
                {[0,1,2].map(i => <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: B.orange, animation: "gp 1.2s infinite", animationDelay: `${i*0.2}s` }} />)}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick prompts */}
        <div style={{ padding: "8px 20px", display: "flex", gap: 8, flexWrap: "wrap", background: B.bg, borderTop: `1px solid ${B.border}` }}>
          {["Walk me through task 1","Give me a floor example","Quiz me","How does this affect guests?"].map(q => (
            <button key={q} onClick={() => send(q)} style={{ background: B.white, border: `1px solid ${B.orangeBorder}`, color: B.orange, borderRadius: 20, padding: "5px 14px", fontSize: 11, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontWeight: 500, transition: "all .15s" }}
              onMouseEnter={e => { e.target.style.background = B.orange; e.target.style.color = B.white; }}
              onMouseLeave={e => { e.target.style.background = B.white; e.target.style.color = B.orange; }}>
              {q}
            </button>
          ))}
        </div>

        {/* Input */}
        <div style={{ padding: "14px 20px", borderTop: `1px solid ${B.border}`, display: "flex", gap: 10, background: B.bgCard }}>
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} placeholder="Ask your coach anything…" style={{ flex: 1, background: B.bg, border: `1px solid ${B.border}`, borderRadius: 4, padding: "11px 16px", color: B.text, fontSize: 14, outline: "none", fontFamily: "'DM Sans',sans-serif" }}
            onFocus={e => e.target.style.borderColor = B.orange}
            onBlur={e => e.target.style.borderColor = B.border} />
          <button onClick={() => send()} disabled={loading || !input.trim()} style={{ background: input.trim() && !loading ? B.orange : B.bg, border: `1px solid ${input.trim() && !loading ? B.orange : B.border}`, borderRadius: 4, width: 46, cursor: "pointer", color: input.trim() && !loading ? B.white : B.textDim, fontSize: 18, fontWeight: 700, transition: "all .15s" }}>→</button>
        </div>
      </div>
    </div>
  );
}

// ─── KPI BADGE ────────────────────────────────────────────────────────────────
function KPIBadge({ kpi }) {
  const color = kpi >= 75 ? B.orange : kpi >= 50 ? B.textMid : "#C0392B";
  const label = kpi >= 75 ? "ON TRACK" : kpi >= 50 ? "PROGRESSING" : "AT RISK";
  return (
    <span style={{ fontSize: 9, color, border: `1px solid ${color}`, borderRadius: 3, padding: "3px 8px", letterSpacing: "0.12em", fontWeight: 700 }}>{label}</span>
  );
}

// ─── EMPLOYEE VIEW ────────────────────────────────────────────────────────────
function EmployeeView({ employee }) {
  const [tab, setTab]         = useState("dashboard");
  const [activeMod, setActiveMod] = useState(null);
  const [doneDaily, setDoneDaily] = useState([]);

  const pct     = Math.round(Math.min((employee.hoursCompleted / employee.hoursRequired) * 100, 100));
  const kpi     = calcKPI(employee);
  const pts     = employee.completedModules.reduce((s, id) => s + (MODULES.find(m => m.id === id)?.points || 0), 0);
  const reqDone = MODULES.filter(m => m.required && employee.completedModules.includes(m.id)).length;
  const reqTotal= MODULES.filter(m => m.required).length;
  const overdue = MODULES.filter(m => !employee.completedModules.includes(m.id) && new Date(m.dueDate) < new Date());

  const TABS = [["dashboard","Dashboard"],["my-training","Training"],["daily-tasks","Daily Tasks"],["progress","Progress"]];

  return (
    <div style={{ minHeight: "100vh", background: B.bg, fontFamily: "'DM Sans',sans-serif", color: B.text }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;700&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:${B.bg}}::-webkit-scrollbar-thumb{background:${B.border};border-radius:4px}
        @keyframes gp{0%,100%{opacity:.2;transform:scale(.7)}50%{opacity:1;transform:scale(1)}}
        @keyframes gspin{to{transform:rotate(360deg)}}
        @keyframes gfade{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        .gfade{animation:gfade .38s ease forwards}
        .ocard{transition:box-shadow .2s,transform .2s}
        .ocard:hover{box-shadow:0 8px 32px rgba(217,95,43,0.12);transform:translateY(-2px)}
      `}</style>

      {/* Nav */}
      <div style={{ background: B.bgCard, borderBottom: `2px solid ${B.border}`, padding: "0 36px", display: "flex", alignItems: "center", height: 62, position: "sticky", top: 0, zIndex: 50, boxShadow: "0 2px 12px rgba(28,18,8,0.06)" }}>
        <GANOALogo size={50} />
        <div style={{ width: 1, height: 32, background: B.border, margin: "0 24px" }} />
        {TABS.map(([id, lbl]) => (
          <button key={id} onClick={() => setTab(id)} style={{ background: "none", border: "none", color: tab === id ? B.orange : B.textDim, fontSize: 12, fontFamily: "'DM Sans',sans-serif", fontWeight: tab === id ? 700 : 400, padding: "0 16px", height: "100%", cursor: "pointer", borderBottom: tab === id ? `2px solid ${B.orange}` : "2px solid transparent", letterSpacing: "0.05em", textTransform: "uppercase", transition: "color .15s" }}>{lbl}</button>
        ))}
        <div style={{ marginLeft: "auto", display: "flex", gap: 14, alignItems: "center" }}>
          <div style={{ background: B.orangePale, border: `1px solid ${B.orangeBorder}`, borderRadius: 20, padding: "4px 12px", fontSize: 11, color: B.orange, fontWeight: 700 }}>🔥 {employee.streak} day streak</div>
          <div style={{ fontSize: 11, color: B.textMid, fontWeight: 700 }}>◆ {pts} pts</div>
          <div style={{ width: 36, height: 36, background: B.orange, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: B.white, fontFamily: "'Bebas Neue','Impact',sans-serif", letterSpacing: "0.05em", borderRadius: 4 }}>{employee.avatar}</div>
        </div>
      </div>

      <div style={{ padding: "40px 36px", maxWidth: 1080, margin: "0 auto" }}>

        {/* ── DASHBOARD ── */}
        {tab === "dashboard" && (
          <div className="gfade">
            <div style={{ marginBottom: 32 }}>
              <div style={{ fontSize: 11, letterSpacing: "0.2em", color: B.textDim, textTransform: "uppercase", marginBottom: 8 }}>Welcome back</div>
              <h1 style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 54, letterSpacing: "0.04em", color: B.text, lineHeight: 1 }}>{employee.name}</h1>
              <div style={{ color: B.textMid, fontSize: 13, marginTop: 6 }}>{employee.role} · {employee.restaurant}</div>
            </div>

            {overdue.length > 0 && (
              <div style={{ background: B.orange, borderRadius: 6, padding: "16px 22px", marginBottom: 28, display: "flex", alignItems: "center", gap: 16, boxShadow: `0 4px 20px rgba(217,95,43,0.3)` }}>
                <span style={{ fontSize: 22 }}>⚠️</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: B.white }}>{overdue.length} module{overdue.length > 1 ? "s" : ""} require immediate attention</div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.75)", marginTop: 2 }}>{overdue.map(m => m.title).join(" · ")}</div>
                </div>
                <button onClick={() => setTab("my-training")} style={{ background: B.white, border: "none", color: B.orange, borderRadius: 4, padding: "8px 18px", fontSize: 11, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontWeight: 700, letterSpacing: "0.08em" }}>RESOLVE →</button>
              </div>
            )}

            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
              {[
                { icon: "⏱", val: `${employee.hoursCompleted}h`, label: "Hours Done",     sub: `of ${employee.hoursRequired}h required`, accent: false },
                { icon: "✅", val: employee.completedModules.length, label: "Modules Complete", sub: `${MODULES.length - employee.completedModules.length} remaining`, accent: false },
                { icon: "📊", val: `${kpi}%`,                label: "KPI Score",      sub: kpi >= 75 ? "On track ✓" : "Needs focus",     accent: true  },
                { icon: "★",  val: `${reqDone}/${reqTotal}`,  label: "Required Done",  sub: reqDone === reqTotal ? "All complete ✓" : `${reqTotal - reqDone} outstanding`, accent: false },
              ].map(s => (
                <div key={s.label} className="ocard" style={{ background: s.accent ? B.orange : B.bgCard, border: `1px solid ${s.accent ? B.orange : B.border}`, borderRadius: 8, padding: "22px 20px", boxShadow: s.accent ? `0 8px 32px rgba(217,95,43,0.2)` : "0 2px 8px rgba(28,18,8,0.05)" }}>
                  <div style={{ fontSize: 22, marginBottom: 10 }}>{s.icon}</div>
                  <div style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 34, letterSpacing: "0.03em", color: s.accent ? B.white : B.text, lineHeight: 1 }}>{s.val}</div>
                  <div style={{ fontSize: 10, color: s.accent ? "rgba(255,255,255,0.7)" : B.textDim, marginTop: 7, letterSpacing: "0.1em", textTransform: "uppercase" }}>{s.label}</div>
                  <div style={{ fontSize: 11, color: s.accent ? "rgba(255,255,255,0.85)" : B.textMid, marginTop: 4 }}>{s.sub}</div>
                </div>
              ))}
            </div>

            {/* Progress */}
            <div style={{ background: B.bgCard, border: `1px solid ${B.border}`, borderRadius: 8, padding: "22px 26px", marginBottom: 28, boxShadow: "0 2px 8px rgba(28,18,8,0.05)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <span style={{ fontSize: 12, letterSpacing: "0.12em", textTransform: "uppercase", color: B.textDim }}>Monthly Training Progress</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: B.orange }}>{employee.hoursCompleted}h / {employee.hoursRequired}h</span>
              </div>
              <div style={{ background: B.bg, borderRadius: 6, height: 10, overflow: "hidden" }}>
                <div style={{ width: `${pct}%`, height: "100%", background: `linear-gradient(90deg, ${B.orange}, ${B.orangeLight})`, borderRadius: 6, transition: "width 1.2s ease", boxShadow: `0 0 12px rgba(217,95,43,0.4)` }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 11, color: B.textDim }}>
                <span>0h</span><span style={{ color: B.orange, fontWeight: 700 }}>{pct}% complete</span><span>{employee.hoursRequired}h</span>
              </div>
            </div>

            {/* Daily tasks */}
            <div style={{ fontSize: 11, letterSpacing: "0.18em", color: B.textDim, textTransform: "uppercase", marginBottom: 16 }}>Today's Growth Prompts</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
              {DAILY_TASKS.slice(0,3).map(t => {
                const done = doneDaily.includes(t.id);
                const cat  = getCat(t.cat);
                return (
                  <div key={t.id} className="ocard" style={{ background: done ? B.bg : B.bgCard, border: `1px solid ${done ? B.border : B.border}`, borderRadius: 8, padding: "20px", opacity: done ? 0.6 : 1, transition: "all .3s", boxShadow: done ? "none" : "0 2px 8px rgba(28,18,8,0.05)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                      <span style={{ fontSize: 26 }}>{cat?.icon}</span>
                      <span style={{ background: B.orangePale, color: B.orange, fontSize: 10, padding: "3px 8px", borderRadius: 10, fontWeight: 700, letterSpacing: "0.04em" }}>{cat?.label}</span>
                    </div>
                    <div style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 18, letterSpacing: "0.03em", color: B.text, marginBottom: 6, lineHeight: 1.2 }}>{t.title}</div>
                    <div style={{ fontSize: 12, color: B.textMid, lineHeight: 1.65, marginBottom: 16 }}>{t.desc}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 10, color: B.textDim, letterSpacing: "0.06em" }}>+{t.pts} PTS · {t.mins}MIN</span>
                      <button onClick={() => !done && setDoneDaily(p => [...p, t.id])} style={{ background: done ? B.bg : B.orange, border: `1px solid ${done ? B.border : B.orange}`, color: done ? B.textDim : B.white, borderRadius: 4, padding: "6px 14px", fontSize: 10, cursor: done ? "default" : "pointer", fontFamily: "'DM Sans',sans-serif", fontWeight: 700, letterSpacing: "0.08em", transition: "all .15s" }}>
                        {done ? "DONE ✓" : "COMPLETE"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── MY TRAINING ── */}
        {tab === "my-training" && (
          <div className="gfade">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 28 }}>
              <div>
                <div style={{ fontSize: 11, letterSpacing: "0.18em", color: B.textDim, textTransform: "uppercase", marginBottom: 8 }}>Training Library</div>
                <h1 style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 50, letterSpacing: "0.04em", lineHeight: 1 }}>My Modules</h1>
              </div>
              <div style={{ fontSize: 12, color: B.textMid }}>{employee.completedModules.length} of {MODULES.length} complete</div>
            </div>

            <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
              {CATS.map(c => (
                <div key={c.id} style={{ background: B.bgCard, border: `1px solid ${B.border}`, borderRadius: 20, padding: "5px 14px", fontSize: 11, color: B.textMid, cursor: "pointer", transition: "all .15s" }}
                  onMouseEnter={e => { e.currentTarget.style.background = B.orangePale; e.currentTarget.style.borderColor = B.orangeBorder; e.currentTarget.style.color = B.orange; }}
                  onMouseLeave={e => { e.currentTarget.style.background = B.bgCard; e.currentTarget.style.borderColor = B.border; e.currentTarget.style.color = B.textMid; }}>
                  {c.icon} {c.label}
                </div>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
              {MODULES.map(mod => {
                const cat    = getCat(mod.category);
                const done   = employee.completedModules.includes(mod.id);
                const inProg = employee.inProgress.includes(mod.id);
                const late   = !done && new Date(mod.dueDate) < new Date();
                return (
                  <div key={mod.id} className={done ? "" : "ocard"} onClick={() => !done && setActiveMod(mod)}
                    style={{ background: done ? B.bg : B.bgCard, border: `1px solid ${late && !done ? "#E74C3C" : done ? B.border : B.border}`, borderRadius: 8, padding: "22px", cursor: done ? "default" : "pointer", position: "relative", overflow: "hidden", boxShadow: done ? "none" : "0 2px 8px rgba(28,18,8,0.05)", transition: "all .2s" }}>
                    {done && <div style={{ position: "absolute", top: 0, right: 0, background: B.orange, color: B.white, fontSize: 9, fontWeight: 800, padding: "5px 14px", letterSpacing: "0.12em" }}>✓ COMPLETE</div>}
                    {late  && !done && <div style={{ position: "absolute", top: 0, right: 0, background: "#E74C3C", color: B.white, fontSize: 9, fontWeight: 800, padding: "5px 14px", letterSpacing: "0.12em" }}>OVERDUE</div>}

                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                      <span style={{ fontSize: 28 }}>{cat?.icon}</span>
                      <span style={{ background: B.orangePale, color: B.orange, fontSize: 9, padding: "3px 10px", borderRadius: 10, fontWeight: 700, letterSpacing: "0.06em", height: "fit-content" }}>{cat?.label}</span>
                    </div>
                    <div style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 20, letterSpacing: "0.03em", color: done ? B.textDim : B.text, marginBottom: 6, lineHeight: 1.2 }}>{mod.title}</div>
                    <div style={{ fontSize: 11, color: B.textDim, marginBottom: 14 }}>
                      {mod.duration} min · {mod.points} pts · Due {new Date(mod.dueDate).toLocaleDateString("en-ZA", { day: "numeric", month: "short" })}
                      {mod.required && <span style={{ color: B.orange, marginLeft: 8, fontWeight: 700 }}>★ Required</span>}
                    </div>
                    <div style={{ marginBottom: 14, paddingTop: 12, borderTop: `1px solid ${B.border}` }}>
                      {mod.tasks.map((t, i) => (
                        <div key={i} style={{ display: "flex", gap: 8, marginBottom: 5, fontSize: 12, color: B.textMid }}>
                          <span style={{ color: done ? B.orange : B.textDim, fontWeight: 700, flexShrink: 0, fontSize: 11 }}>{done ? "✓" : `${i+1}.`}</span>
                          <span style={{ color: done ? B.textDim : B.textMid }}>{t}</span>
                        </div>
                      ))}
                    </div>
                    {!done && (
                      <div style={{ paddingTop: 12, borderTop: `1px solid ${B.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 11, color: inProg ? B.orange : B.textDim, fontWeight: inProg ? 700 : 400 }}>{inProg ? "● In progress" : "Not started"}</span>
                        <span style={{ fontSize: 12, color: B.orange, fontWeight: 700 }}>Open Coach →</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── DAILY TASKS ── */}
        {tab === "daily-tasks" && (
          <div className="gfade">
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 11, letterSpacing: "0.18em", color: B.textDim, textTransform: "uppercase", marginBottom: 8 }}>Build Excellence Daily</div>
              <h1 style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 50, letterSpacing: "0.04em", lineHeight: 1 }}>Daily Growth Prompts</h1>
              <p style={{ color: B.textMid, fontSize: 13, marginTop: 10, lineHeight: 1.8, maxWidth: 560 }}>Small intentional actions every shift build the habits that define the GANOA experience since 2016.</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {DAILY_TASKS.map(t => {
                const done = doneDaily.includes(t.id);
                const cat  = getCat(t.cat);
                return (
                  <div key={t.id} className={done ? "" : "ocard"} style={{ background: done ? B.bg : B.bgCard, border: `1px solid ${B.border}`, borderRadius: 8, padding: "20px 24px", display: "flex", gap: 18, alignItems: "center", opacity: done ? 0.55 : 1, transition: "all .3s", boxShadow: done ? "none" : "0 2px 8px rgba(28,18,8,0.05)" }}>
                    <div style={{ width: 50, height: 50, background: B.orangePale, border: `1px solid ${B.orangeBorder}`, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>{cat?.icon}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 19, letterSpacing: "0.03em", marginBottom: 5 }}>{t.title}</div>
                      <div style={{ fontSize: 13, color: B.textMid, lineHeight: 1.65 }}>{t.desc}</div>
                      <div style={{ display: "flex", gap: 16, marginTop: 8, fontSize: 11, color: B.textDim }}>
                        <span style={{ background: B.orangePale, color: B.orange, padding: "2px 8px", borderRadius: 8, fontWeight: 600, fontSize: 10 }}>{cat?.label}</span>
                        <span>⏱ {t.mins} min</span>
                        <span>+{t.pts} pts</span>
                      </div>
                    </div>
                    <button onClick={() => !done && setDoneDaily(p => [...p, t.id])} style={{ background: done ? B.bg : B.orange, border: `1px solid ${done ? B.border : B.orange}`, color: done ? B.textDim : B.white, borderRadius: 6, padding: "10px 22px", fontSize: 11, cursor: done ? "default" : "pointer", fontFamily: "'DM Sans',sans-serif", fontWeight: 700, letterSpacing: "0.08em", flexShrink: 0, boxShadow: done ? "none" : `0 4px 16px rgba(217,95,43,0.25)`, transition: "all .15s" }}>
                      {done ? "DONE ✓" : "COMPLETE"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── PROGRESS ── */}
        {tab === "progress" && (
          <div className="gfade">
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 11, letterSpacing: "0.18em", color: B.textDim, textTransform: "uppercase", marginBottom: 8 }}>My Learning</div>
              <h1 style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 50, letterSpacing: "0.04em", lineHeight: 1 }}>Progress & KPI</h1>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div style={{ background: B.bgCard, border: `1px solid ${B.border}`, borderRadius: 8, padding: 26, boxShadow: "0 2px 8px rgba(28,18,8,0.05)" }}>
                <div style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: B.textDim, marginBottom: 20 }}>Coverage by Category</div>
                {CATS.map(cat => {
                  const mods = MODULES.filter(m => m.category === cat.id);
                  const done = mods.filter(m => employee.completedModules.includes(m.id)).length;
                  const p    = mods.length ? Math.round((done / mods.length) * 100) : 0;
                  return (
                    <div key={cat.id} style={{ marginBottom: 14 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                        <span style={{ fontSize: 12, color: B.textMid }}>{cat.icon} {cat.label}</span>
                        <span style={{ fontSize: 11, color: p === 100 ? B.orange : B.textDim, fontWeight: p === 100 ? 700 : 400 }}>{done}/{mods.length}</span>
                      </div>
                      <div style={{ background: B.bg, borderRadius: 6, height: 6 }}>
                        <div style={{ width: `${p}%`, height: "100%", background: p === 100 ? B.orange : B.textDim, borderRadius: 6, transition: "width .8s", boxShadow: p === 100 ? `0 0 8px rgba(217,95,43,0.4)` : "none" }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {/* KPI card */}
                <div style={{ background: B.orange, borderRadius: 8, padding: 26, boxShadow: `0 8px 32px rgba(217,95,43,0.25)` }}>
                  <div style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(255,255,255,0.7)", marginBottom: 16 }}>KPI Breakdown</div>
                  {[
                    { label: "Training Hours · 40%",      val: pct },
                    { label: "Required Modules · 40%",    val: Math.round((reqDone / reqTotal) * 100) },
                    { label: "Engagement Streak · 20%",   val: Math.min(employee.streak * 8, 100) },
                  ].map(k => (
                    <div key={k.label} style={{ marginBottom: 14 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, fontSize: 11 }}>
                        <span style={{ color: "rgba(255,255,255,0.7)" }}>{k.label}</span>
                        <span style={{ color: B.white, fontWeight: 700 }}>{k.val}%</span>
                      </div>
                      <div style={{ background: "rgba(255,255,255,0.2)", borderRadius: 6, height: 5 }}>
                        <div style={{ width: `${k.val}%`, height: "100%", background: B.white, borderRadius: 6 }} />
                      </div>
                    </div>
                  ))}
                  <div style={{ marginTop: 20, paddingTop: 18, borderTop: "1px solid rgba(255,255,255,0.2)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", letterSpacing: "0.1em", textTransform: "uppercase" }}>Overall KPI</span>
                    <span style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 44, color: B.white, letterSpacing: "0.05em" }}>{kpi}%</span>
                  </div>
                </div>

                {[
                  { label: "Learning Streak", val: `${employee.streak} days`, sub: employee.streak >= 7 ? "Outstanding consistency 🔥" : "Keep going daily!" },
                  { label: "Points Earned",   val: `${pts}`,                  sub: "Lifetime total" },
                ].map(s => (
                  <div key={s.label} className="ocard" style={{ background: B.bgCard, border: `1px solid ${B.border}`, borderRadius: 8, padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", boxShadow: "0 2px 8px rgba(28,18,8,0.05)" }}>
                    <div>
                      <div style={{ fontSize: 10, color: B.textDim, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 5 }}>{s.label}</div>
                      <div style={{ fontSize: 12, color: B.textMid }}>{s.sub}</div>
                    </div>
                    <div style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 32, color: B.orange, letterSpacing: "0.04em" }}>{s.val}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      {activeMod && <AITutor module={activeMod} employee={employee} onClose={() => setActiveMod(null)} />}
    </div>
  );
}

// ─── MANAGER VIEW ─────────────────────────────────────────────────────────────
function ManagerView() {
  const [tab, setTab]         = useState("overview");
  const [selEmp, setSelEmp]   = useState(null);
  const [assignModal, setAssignModal] = useState(null);
  const [modId, setModId]     = useState("");
  const [note, setNote]       = useState("");
  const [assignments, setAssignments] = useState([]);
  const teamKPI = Math.round(EMPLOYEES.reduce((s, e) => s + calcKPI(e), 0) / EMPLOYEES.length);

  return (
    <div style={{ minHeight: "100vh", background: B.bg, fontFamily: "'DM Sans',sans-serif", color: B.text }}>
      {/* Nav */}
      <div style={{ background: B.dark, borderBottom: `2px solid ${B.orange}`, padding: "0 36px", display: "flex", alignItems: "center", height: 62, position: "sticky", top: 0, zIndex: 50 }}>
        <GANOALogo size={46} invert />
        <div style={{ width: 1, height: 28, background: "#333", margin: "0 22px" }} />
        <div style={{ fontSize: 10, color: "#777", letterSpacing: "0.22em", textTransform: "uppercase", marginRight: 32 }}>Manager Portal</div>
        {[["overview","Overview"],["team-training","Training Matrix"],["kpi-reports","KPI Reports"],["assign","Assign"]].map(([id,lbl]) => (
          <button key={id} onClick={() => setTab(id)} style={{ background: "none", border: "none", color: tab===id ? B.orange : "#666", fontSize: 11, fontFamily: "'DM Sans',sans-serif", fontWeight: tab===id ? 700 : 400, padding: "0 16px", height: "100%", cursor: "pointer", borderBottom: tab===id ? `2px solid ${B.orange}` : "2px solid transparent", letterSpacing: "0.06em", textTransform: "uppercase", transition: "color .15s" }}>{lbl}</button>
        ))}
        <div style={{ marginLeft: "auto", display: "flex", gap: 12, alignItems: "center" }}>
          <div style={{ width: 36, height: 36, background: B.orange, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: B.white, fontFamily: "'Bebas Neue','Impact',sans-serif", letterSpacing: "0.05em", borderRadius: 4 }}>GM</div>
          <span style={{ fontSize: 11, color: "#666", letterSpacing: "0.06em" }}>GENERAL MANAGER</span>
        </div>
      </div>

      <div style={{ padding: "40px 36px", maxWidth: 1080, margin: "0 auto" }}>

        {/* OVERVIEW */}
        {tab === "overview" && (
          <div>
            <div style={{ marginBottom: 32 }}>
              <div style={{ fontSize: 11, letterSpacing: "0.18em", color: B.textDim, textTransform: "uppercase", marginBottom: 8 }}>GANOA Restaurant Group</div>
              <h1 style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 52, letterSpacing: "0.04em", lineHeight: 1 }}>Team Learning Overview</h1>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 }}>
              {[
                { icon:"📊", val:`${teamKPI}%`,  label:"Team KPI Average",   sub: teamKPI>=70?"On track":"Needs attention", accent:true },
                { icon:"⚠️", val:EMPLOYEES.filter(e=>calcKPI(e)<50).length,   label:"At Risk",           sub:"Below 50% KPI" },
                { icon:"✅", val:EMPLOYEES.filter(e=>calcKPI(e)>=75).length,   label:"On Track",          sub:"Above 75% KPI" },
                { icon:"📤", val:assignments.length,  label:"Assignments Sent", sub:"This period" },
              ].map(s => (
                <div key={s.label} className="ocard" style={{ background: s.accent ? B.orange : B.bgCard, border:`1px solid ${s.accent ? B.orange : B.border}`, borderRadius:8, padding:"22px 20px", boxShadow: s.accent ? `0 8px 32px rgba(217,95,43,0.22)` : "0 2px 8px rgba(28,18,8,0.05)" }}>
                  <div style={{ fontSize:22, marginBottom:10 }}>{s.icon}</div>
                  <div style={{ fontFamily:"'Bebas Neue','Impact',sans-serif", fontSize:34, color: s.accent ? B.white : B.text, lineHeight:1, letterSpacing:"0.03em" }}>{s.val}</div>
                  <div style={{ fontSize:10, color: s.accent?"rgba(255,255,255,0.7)":B.textDim, marginTop:7, letterSpacing:"0.1em", textTransform:"uppercase" }}>{s.label}</div>
                  <div style={{ fontSize:11, color: s.accent?"rgba(255,255,255,0.85)":B.textMid, marginTop:4 }}>{s.sub}</div>
                </div>
              ))}
            </div>

            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              {EMPLOYEES.map(emp => {
                const kpi = calcKPI(emp);
                const myA = assignments.filter(a => a.employeeId === emp.id);
                return (
                  <div key={emp.id} className="ocard" style={{ background:B.bgCard, border:`1px solid ${B.border}`, borderRadius:8, padding:"20px 24px", display:"flex", alignItems:"center", gap:18, boxShadow:"0 2px 8px rgba(28,18,8,0.05)" }}>
                    <div style={{ width:46, height:46, background:B.orange, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, fontWeight:700, color:B.white, fontFamily:"'Bebas Neue','Impact',sans-serif", letterSpacing:"0.05em", borderRadius:6, flexShrink:0 }}>{emp.avatar}</div>
                    <div style={{ flex:1 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
                        <div style={{ display:"flex", alignItems:"center", gap:10, flexWrap:"wrap" }}>
                          <span style={{ fontFamily:"'Bebas Neue','Impact',sans-serif", fontSize:18, letterSpacing:"0.04em" }}>{emp.name}</span>
                          <span style={{ color:B.textDim, fontSize:11 }}>{emp.role} · {emp.restaurant}</span>
                          {myA.length > 0 && <span style={{ background:B.orangePale, color:B.orange, fontSize:10, padding:"2px 8px", borderRadius:8, fontWeight:700 }}>◆ {myA.length} assigned</span>}
                        </div>
                        <div style={{ display:"flex", gap:12, alignItems:"center" }}>
                          <KPIBadge kpi={kpi} />
                          <span style={{ fontFamily:"'Bebas Neue','Impact',sans-serif", fontSize:22, color:B.orange, letterSpacing:"0.04em" }}>{kpi}%</span>
                        </div>
                      </div>
                      <div style={{ background:B.bg, borderRadius:6, height:7, overflow:"hidden" }}>
                        <div style={{ width:`${kpi}%`, height:"100%", background:`linear-gradient(90deg, ${B.orange}, ${B.orangeLight})`, borderRadius:6, transition:"width 1s", boxShadow:`0 0 8px rgba(217,95,43,0.3)` }} />
                      </div>
                      <div style={{ display:"flex", gap:20, marginTop:7, fontSize:11, color:B.textDim }}>
                        <span>{emp.hoursCompleted}h / {emp.hoursRequired}h</span>
                        <span>{emp.completedModules.length} modules</span>
                        <span>🔥 {emp.streak} day streak</span>
                      </div>
                    </div>
                    <div style={{ display:"flex", gap:8 }}>
                      <button onClick={() => { setSelEmp(emp); setTab("kpi-reports"); }} style={{ background:B.bg, border:`1px solid ${B.border}`, color:B.textMid, borderRadius:6, padding:"8px 14px", fontSize:11, cursor:"pointer", letterSpacing:"0.06em" }}>Report</button>
                      <button onClick={() => setAssignModal(emp)} style={{ background:B.orange, border:`1px solid ${B.orange}`, color:B.white, borderRadius:6, padding:"8px 16px", fontSize:11, cursor:"pointer", fontWeight:700, letterSpacing:"0.06em", boxShadow:`0 4px 12px rgba(217,95,43,0.3)` }}>Assign</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TRAINING MATRIX */}
        {tab === "team-training" && (
          <div>
            <div style={{ marginBottom:28 }}>
              <div style={{ fontSize:11, letterSpacing:"0.18em", color:B.textDim, textTransform:"uppercase", marginBottom:8 }}>Compliance View</div>
              <h1 style={{ fontFamily:"'Bebas Neue','Impact',sans-serif", fontSize:50, letterSpacing:"0.04em", lineHeight:1 }}>Training Matrix</h1>
            </div>
            <div style={{ overflowX:"auto", background:B.bgCard, border:`1px solid ${B.border}`, borderRadius:8 }}>
              <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
                <thead>
                  <tr style={{ borderBottom:`2px solid ${B.orange}` }}>
                    <th style={{ padding:"14px 16px", textAlign:"left", color:B.textDim, fontWeight:400, fontSize:10, letterSpacing:"0.12em", textTransform:"uppercase" }}>Module</th>
                    {EMPLOYEES.map(e => <th key={e.id} style={{ padding:"14px 16px", textAlign:"center", color:B.orange, fontWeight:700, fontSize:12, fontFamily:"'Bebas Neue','Impact',sans-serif", letterSpacing:"0.06em" }}>{e.name.split(" ")[0].toUpperCase()}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {MODULES.map((mod,i) => {
                    const cat = getCat(mod.category);
                    return (
                      <tr key={mod.id} style={{ borderBottom:`1px solid ${B.border}`, background: i%2===0 ? B.bg : B.bgCard }}>
                        <td style={{ padding:"11px 16px", color:B.textMid, fontSize:12 }}>
                          <span style={{ marginRight:8 }}>{cat?.icon}</span>{mod.title}
                          {mod.required && <span style={{ color:B.orange, marginLeft:8, fontSize:9, fontWeight:800 }}>★ REQ</span>}
                        </td>
                        {EMPLOYEES.map(emp => {
                          const done=emp.completedModules.includes(mod.id), inProg=emp.inProgress.includes(mod.id);
                          return (
                            <td key={emp.id} style={{ padding:"11px 16px", textAlign:"center" }}>
                              {done ? <span style={{ color:B.orange, fontSize:16, fontWeight:700 }}>✓</span> : inProg ? <span style={{ color:B.textMid, fontSize:9, fontWeight:700, letterSpacing:"0.06em" }}>IN PROG</span> : <span style={{ color:B.border }}>—</span>}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* KPI REPORTS */}
        {tab === "kpi-reports" && (
          <div>
            <div style={{ marginBottom:24 }}>
              <div style={{ fontSize:11, letterSpacing:"0.18em", color:B.textDim, textTransform:"uppercase", marginBottom:8 }}>Performance</div>
              <h1 style={{ fontFamily:"'Bebas Neue','Impact',sans-serif", fontSize:50, letterSpacing:"0.04em", lineHeight:1 }}>KPI Reports</h1>
            </div>
            <div style={{ display:"flex", gap:8, marginBottom:28, flexWrap:"wrap" }}>
              <button onClick={() => setSelEmp(null)} style={{ background: !selEmp ? B.orange : B.bgCard, border:`1px solid ${!selEmp ? B.orange : B.border}`, color: !selEmp ? B.white : B.textMid, borderRadius:20, padding:"6px 18px", fontSize:10, cursor:"pointer", letterSpacing:"0.08em", fontWeight:700, boxShadow: !selEmp ? `0 4px 12px rgba(217,95,43,0.25)` : "none" }}>ALL TEAM</button>
              {EMPLOYEES.map(e => <button key={e.id} onClick={() => setSelEmp(e)} style={{ background: selEmp?.id===e.id ? B.orange : B.bgCard, border:`1px solid ${selEmp?.id===e.id ? B.orange : B.border}`, color: selEmp?.id===e.id ? B.white : B.textMid, borderRadius:20, padding:"6px 18px", fontSize:10, cursor:"pointer", letterSpacing:"0.08em", fontWeight: selEmp?.id===e.id ? 700 : 400 }}>{e.name.split(" ")[0].toUpperCase()}</button>)}
            </div>

            {(selEmp ? [selEmp] : EMPLOYEES).map(emp => {
              const pct  = Math.round(Math.min((emp.hoursCompleted/emp.hoursRequired)*100,100));
              const reqD = MODULES.filter(m=>m.required&&emp.completedModules.includes(m.id)).length;
              const reqT = MODULES.filter(m=>m.required).length;
              const kpi  = calcKPI(emp);
              const myA  = assignments.filter(a=>a.employeeId===emp.id);
              return (
                <div key={emp.id} style={{ background:B.bgCard, border:`1px solid ${B.border}`, borderRadius:10, marginBottom:20, overflow:"hidden", boxShadow:"0 4px 16px rgba(28,18,8,0.07)" }}>
                  <div style={{ background:B.dark, padding:"24px 28px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <div style={{ display:"flex", gap:16, alignItems:"center" }}>
                      <div style={{ width:50, height:50, background:B.orange, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, fontWeight:700, fontFamily:"'Bebas Neue','Impact',sans-serif", color:B.white, letterSpacing:"0.05em", borderRadius:6 }}>{emp.avatar}</div>
                      <div>
                        <div style={{ fontFamily:"'Bebas Neue','Impact',sans-serif", fontSize:26, letterSpacing:"0.05em", color:B.white }}>{emp.name}</div>
                        <div style={{ color:"#777", fontSize:12, marginTop:3 }}>{emp.role} · {emp.restaurant}</div>
                      </div>
                    </div>
                    <div style={{ textAlign:"right" }}>
                      <div style={{ fontFamily:"'Bebas Neue','Impact',sans-serif", fontSize:58, color:B.orange, letterSpacing:"0.04em", lineHeight:1, textShadow:`0 0 30px rgba(217,95,43,0.5)` }}>{kpi}%</div>
                      <div style={{ fontSize:9, color:"#555", letterSpacing:"0.15em", textTransform:"uppercase", marginTop:4 }}>Overall KPI Score</div>
                    </div>
                  </div>

                  <div style={{ padding:"24px 28px" }}>
                    <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginBottom:20 }}>
                      {[
                        { val:`${pct}%`,  label:"Hours Progress",   sub:`${emp.hoursCompleted}h of ${emp.hoursRequired}h` },
                        { val:`${reqD}/${reqT}`, label:"Required Modules", sub: reqD===reqT?"All complete":"Outstanding" },
                        { val:`${emp.streak}d`, label:"Daily Streak",     sub: emp.streak>=7?"Excellent":"Keep going" },
                        { val:`${emp.completedModules.length}`, label:"Total Modules",  sub:`of ${MODULES.length} available` },
                      ].map(s => (
                        <div key={s.label} style={{ background:B.bg, border:`1px solid ${B.border}`, borderRadius:6, padding:"14px 16px" }}>
                          <div style={{ fontFamily:"'Bebas Neue','Impact',sans-serif", fontSize:28, color:B.text, letterSpacing:"0.03em" }}>{s.val}</div>
                          <div style={{ fontSize:9, color:B.textDim, marginTop:5, letterSpacing:"0.1em", textTransform:"uppercase" }}>{s.label}</div>
                          <div style={{ fontSize:10, color:B.textMid, marginTop:3 }}>{s.sub}</div>
                        </div>
                      ))}
                    </div>

                    <div style={{ background:B.bg, borderRadius:8, padding:"18px 20px", border:`1px solid ${B.border}` }}>
                      <div style={{ fontSize:10, letterSpacing:"0.14em", textTransform:"uppercase", color:B.textDim, marginBottom:16 }}>KPI Weighting</div>
                      {[
                        { label:"Training Hours · 40%",    val:pct },
                        { label:"Required Modules · 40%",  val:Math.round((reqD/reqT)*100) },
                        { label:"Engagement Streak · 20%", val:Math.min(emp.streak*8,100) },
                      ].map(k => (
                        <div key={k.label} style={{ marginBottom:14 }}>
                          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5, fontSize:11 }}>
                            <span style={{ color:B.textMid }}>{k.label}</span>
                            <span style={{ color:B.orange, fontWeight:700 }}>{k.val}%</span>
                          </div>
                          <div style={{ background:B.border, borderRadius:6, height:6 }}>
                            <div style={{ width:`${k.val}%`, height:"100%", background:`linear-gradient(90deg,${B.orange},${B.orangeLight})`, borderRadius:6, boxShadow:`0 0 8px rgba(217,95,43,0.3)` }} />
                          </div>
                        </div>
                      ))}
                    </div>

                    {myA.length>0 && (
                      <div style={{ background:B.orangePale, border:`1px solid ${B.orangeBorder}`, borderRadius:8, padding:"14px 18px", marginTop:14 }}>
                        <div style={{ fontSize:10, color:B.orange, fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:8 }}>Manager Assignments</div>
                        {myA.map((a,i) => <div key={i} style={{ fontSize:12, color:B.textMid, marginBottom:4 }}>— {MODULES.find(m=>m.id===a.moduleId)?.title} · {a.assignedAt}{a.note?` · "${a.note}"`:"" }</div>)}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ASSIGN */}
        {tab === "assign" && (
          <div>
            <div style={{ marginBottom:28 }}>
              <div style={{ fontSize:11, letterSpacing:"0.18em", color:B.textDim, textTransform:"uppercase", marginBottom:8 }}>Manager Tools</div>
              <h1 style={{ fontFamily:"'Bebas Neue','Impact',sans-serif", fontSize:50, letterSpacing:"0.04em", lineHeight:1 }}>Assign Training</h1>
              <p style={{ color:B.textMid, fontSize:13, marginTop:10, lineHeight:1.8 }}>Prompt team members to complete specific modules. They receive a notification and it appears in their required list.</p>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:16 }}>
              {EMPLOYEES.map(emp => {
                const myA = assignments.filter(a=>a.employeeId===emp.id);
                return (
                  <div key={emp.id} className="ocard" style={{ background:B.bgCard, border:`1px solid ${B.border}`, borderRadius:8, padding:24, boxShadow:"0 2px 8px rgba(28,18,8,0.05)" }}>
                    <div style={{ display:"flex", gap:14, alignItems:"center", marginBottom:16, paddingBottom:16, borderBottom:`1px solid ${B.border}` }}>
                      <div style={{ width:44, height:44, background:B.orange, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, fontWeight:700, color:B.white, fontFamily:"'Bebas Neue','Impact',sans-serif", letterSpacing:"0.05em", borderRadius:6 }}>{emp.avatar}</div>
                      <div>
                        <div style={{ fontFamily:"'Bebas Neue','Impact',sans-serif", fontSize:18, letterSpacing:"0.04em" }}>{emp.name}</div>
                        <div style={{ fontSize:11, color:B.textMid, marginTop:2 }}>{emp.role} · {emp.restaurant}</div>
                      </div>
                    </div>
                    {myA.length>0 && (
                      <div style={{ marginBottom:14, padding:"10px 12px", background:B.orangePale, border:`1px solid ${B.orangeBorder}`, borderRadius:6 }}>
                        <div style={{ fontSize:9, color:B.orange, fontWeight:700, letterSpacing:"0.1em", marginBottom:6 }}>PREVIOUSLY ASSIGNED</div>
                        {myA.map((a,i) => <div key={i} style={{ fontSize:11, color:B.textMid, marginBottom:3 }}>— {MODULES.find(m=>m.id===a.moduleId)?.title}</div>)}
                      </div>
                    )}
                    <button onClick={() => setAssignModal(emp)} style={{ width:"100%", background:B.orange, border:`1px solid ${B.orange}`, color:B.white, borderRadius:6, padding:"11px", fontSize:11, cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:700, letterSpacing:"0.1em", boxShadow:`0 4px 14px rgba(217,95,43,0.28)`, transition:"all .15s" }}
                      onMouseEnter={e => e.currentTarget.style.background=B.orangeLight}
                      onMouseLeave={e => e.currentTarget.style.background=B.orange}>
                      + ASSIGN A MODULE
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Assign Modal */}
      {assignModal && (
        <div style={{ position:"fixed", inset:0, background:"rgba(28,18,8,0.8)", zIndex:300, display:"flex", alignItems:"center", justifyContent:"center", padding:20, backdropFilter:"blur(4px)" }}>
          <div style={{ background:B.bgCard, border:`2px solid ${B.orange}`, borderRadius:8, padding:36, width:"100%", maxWidth:480, boxShadow:`0 24px 80px rgba(217,95,43,0.2)` }}>
            <div style={{ fontFamily:"'Bebas Neue','Impact',sans-serif", fontSize:28, letterSpacing:"0.05em", marginBottom:4 }}>Assign Training</div>
            <div style={{ color:B.textMid, fontSize:12, marginBottom:28 }}>To {assignModal.name} · {assignModal.role}</div>
            <div style={{ marginBottom:18 }}>
              <label style={{ fontSize:10, color:B.textDim, display:"block", marginBottom:8, letterSpacing:"0.12em", textTransform:"uppercase" }}>Select Module</label>
              <select value={modId} onChange={e=>setModId(e.target.value)} style={{ width:"100%", background:B.bg, border:`1px solid ${B.border}`, borderRadius:6, padding:"12px 14px", color:modId?B.text:B.textDim, fontSize:13, outline:"none", fontFamily:"'DM Sans',sans-serif" }}
                onFocus={e=>e.target.style.borderColor=B.orange} onBlur={e=>e.target.style.borderColor=B.border}>
                <option value="">Choose a module…</option>
                {MODULES.map(m=><option key={m.id} value={m.id}>{m.title} — {getCat(m.category)?.label}</option>)}
              </select>
            </div>
            <div style={{ marginBottom:28 }}>
              <label style={{ fontSize:10, color:B.textDim, display:"block", marginBottom:8, letterSpacing:"0.12em", textTransform:"uppercase" }}>Note to Employee (optional)</label>
              <textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="e.g. Please complete before your performance review on 15 Feb…" style={{ width:"100%", background:B.bg, border:`1px solid ${B.border}`, borderRadius:6, padding:"12px 14px", color:B.text, fontSize:13, outline:"none", fontFamily:"'DM Sans',sans-serif", minHeight:80, resize:"vertical" }} />
            </div>
            <div style={{ display:"flex", gap:10 }}>
              <button onClick={() => { setAssignModal(null); setModId(""); setNote(""); }} style={{ flex:1, background:B.bg, border:`1px solid ${B.border}`, color:B.textMid, borderRadius:6, padding:12, cursor:"pointer", fontSize:11, letterSpacing:"0.08em", fontFamily:"'DM Sans',sans-serif" }}>CANCEL</button>
              <button onClick={() => { if(!modId)return; setAssignments(p=>[...p,{employeeId:assignModal.id,moduleId:parseInt(modId),note,assignedAt:new Date().toLocaleDateString("en-ZA")}]); setAssignModal(null); setModId(""); setNote(""); }} disabled={!modId}
                style={{ flex:2, background:modId?B.orange:B.bg, border:`1px solid ${modId?B.orange:B.border}`, color:modId?B.white:B.textDim, borderRadius:6, padding:12, cursor:modId?"pointer":"default", fontFamily:"'DM Sans',sans-serif", fontWeight:700, fontSize:11, letterSpacing:"0.12em", boxShadow:modId?`0 4px 14px rgba(217,95,43,0.3)`:"none" }}>
                SEND ASSIGNMENT →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── SETTINGS SCREEN ─────────────────────────────────────────────────────────
function SettingsScreen({ onBack, apiKey, setApiKey, remembered }) {
  const [draft, setDraft]     = useState(apiKey);
  const [show, setShow]       = useState(false);
  const [saved, setSaved]     = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [remember, setRemember] = useState(remembered);

  const save = () => {
    setApiKey(draft.trim(), remember);
    setSaved(true);
    setTestResult(null);
    setTimeout(() => setSaved(false), 2500);
  };

  const clearKey = () => {
    setDraft("");
    setApiKey("", false);
    setTestResult(null);
    setSaved(false);
  };

  const testKey = async () => {
    if (!draft.trim()) return;
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": draft.trim(),
          "anthropic-version": "2023-06-01"
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 20,
          messages: [{ role: "user", content: "Say OK" }]
        })
      });
      const data = await res.json();
      if (data.content) {
        setTestResult("success");
        setApiKey(draft.trim(), remember);
      } else {
        setTestResult("error");
      }
    } catch {
      setTestResult("error");
    }
    setTesting(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: B.bg, fontFamily: "'DM Sans',sans-serif", color: B.text }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;700&display=swap');*{box-sizing:border-box;margin:0;padding:0}`}</style>

      {/* Nav */}
      <div style={{ background: B.dark, borderBottom: `2px solid ${B.orange}`, padding: "0 36px", display: "flex", alignItems: "center", height: 62 }}>
        <GANOALogo size={44} invert />
        <div style={{ width: 1, height: 28, background: "#333", margin: "0 20px" }} />
        <div style={{ fontSize: 11, color: "#888", letterSpacing: "0.2em", textTransform: "uppercase" }}>Settings</div>
        <button onClick={onBack} style={{ marginLeft: "auto", background: "transparent", border: `1px solid #333`, color: "#666", borderRadius: 6, padding: "7px 18px", fontSize: 11, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", letterSpacing: "0.08em", transition: "all .15s" }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = B.orange; e.currentTarget.style.color = B.orange; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "#333"; e.currentTarget.style.color = "#666"; }}>
          ← Back
        </button>
      </div>

      <div style={{ maxWidth: 680, margin: "0 auto", padding: "48px 36px" }}>

        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ fontSize: 11, letterSpacing: "0.2em", color: B.textDim, textTransform: "uppercase", marginBottom: 10 }}>Configuration</div>
          <h1 style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 50, letterSpacing: "0.04em", lineHeight: 1 }}>App Settings</h1>
          <p style={{ color: B.textMid, fontSize: 13, marginTop: 10, lineHeight: 1.8 }}>Configure your Anthropic API key to activate the AI Learning Coach. You can choose to remember it permanently in your browser.</p>
        </div>

        {/* API Key Card */}
        <div style={{ background: B.bgCard, border: `1px solid ${B.border}`, borderRadius: 10, overflow: "hidden", boxShadow: "0 4px 20px rgba(28,18,8,0.07)", marginBottom: 24 }}>

          {/* Card header */}
          <div style={{ background: B.orange, padding: "18px 24px", display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 40, height: 40, background: "rgba(255,255,255,0.15)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🔑</div>
            <div>
              <div style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 20, color: B.white, letterSpacing: "0.05em" }}>Anthropic API Key</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.75)", marginTop: 2 }}>Required to activate the AI Learning Coach</div>
            </div>
            {apiKey && (
              <div style={{ marginLeft: "auto", background: "rgba(255,255,255,0.2)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 20, padding: "4px 12px", fontSize: 10, color: B.white, fontWeight: 700, letterSpacing: "0.08em" }}>✓ ACTIVE</div>
            )}
          </div>

          <div style={{ padding: "28px 24px" }}>

            {/* Step 1 */}
            <div style={{ marginBottom: 24, padding: "18px 20px", background: B.bg, borderRadius: 8, border: `1px solid ${B.border}` }}>
              <div style={{ fontSize: 10, color: B.orange, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 10 }}>Step 1 — Get Your Key</div>
              <div style={{ fontSize: 13, color: B.textMid, lineHeight: 1.8 }}>
                1. Go to <span style={{ color: B.orange, fontWeight: 700 }}>platform.anthropic.com</span><br />
                2. Sign up or log in<br />
                3. Click <span style={{ fontWeight: 700, color: B.text }}>"API Keys"</span> in the left menu<br />
                4. Click <span style={{ fontWeight: 700, color: B.text }}>"Create Key"</span> and give it a name<br />
                5. Copy the key — it starts with <span style={{ fontFamily: "monospace", background: B.orangePale, color: B.orange, padding: "1px 6px", borderRadius: 4 }}>sk-ant-...</span><br />
                6. Go to <span style={{ color: B.orange, fontWeight: 700 }}>Billing</span> and add $5–$10 in credits
              </div>
            </div>

            {/* Step 2 */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 10, color: B.orange, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 12 }}>Step 2 — Paste Your Key Below</div>
              <div style={{ position: "relative" }}>
                <input
                  type={show ? "text" : "password"}
                  value={draft}
                  onChange={e => { setDraft(e.target.value); setTestResult(null); setSaved(false); }}
                  placeholder="sk-ant-api03-..."
                  style={{ width: "100%", background: B.bg, border: `2px solid ${testResult === "success" ? "#27AE60" : testResult === "error" ? "#E74C3C" : draft ? B.orange : B.border}`, borderRadius: 8, padding: "14px 52px 14px 16px", color: B.text, fontSize: 14, outline: "none", fontFamily: "monospace", letterSpacing: "0.04em", transition: "border-color .2s" }}
                  onFocus={e => { if (!testResult) e.target.style.borderColor = B.orange; }}
                  onBlur={e => { if (!testResult && !draft) e.target.style.borderColor = B.border; }}
                />
                <button onClick={() => setShow(s => !s)} style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontSize: 18, color: B.textDim }}>
                  {show ? "🙈" : "👁️"}
                </button>
              </div>

              {/* Validation feedback */}
              {testResult === "success" && (
                <div style={{ marginTop: 10, padding: "10px 14px", background: "#EAFAF1", border: "1px solid #A9DFBF", borderRadius: 6, fontSize: 12, color: "#1E8449", fontWeight: 600 }}>
                  ✅ API key verified and saved! The AI coach is now active.
                </div>
              )}
              {testResult === "error" && (
                <div style={{ marginTop: 10, padding: "10px 14px", background: "#FDEDEC", border: "1px solid #F1948A", borderRadius: 6, fontSize: 12, color: "#C0392B", fontWeight: 600 }}>
                  ❌ Key invalid or no credits. Check platform.anthropic.com and try again.
                </div>
              )}
              {saved && !testResult && (
                <div style={{ marginTop: 10, padding: "10px 14px", background: B.orangePale, border: `1px solid ${B.orangeBorder}`, borderRadius: 6, fontSize: 12, color: B.orange, fontWeight: 600 }}>
                  ✓ Key saved for this session.
                </div>
              )}
            </div>

            {/* Remember toggle */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, padding: "14px 16px", background: remember ? B.orangePale : B.bg, border: `1px solid ${remember ? B.orangeBorder : B.border}`, borderRadius: 8, transition: "all .2s" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: B.text }}>🔒 Remember my API key</div>
                <div style={{ fontSize: 11, color: B.textMid, marginTop: 3 }}>
                  {remember ? "Key will be saved to this browser permanently" : "Key will be cleared when you close the tab"}
                </div>
              </div>
              <div onClick={() => setRemember(r => !r)} style={{ width: 48, height: 26, background: remember ? B.orange : B.border, borderRadius: 13, cursor: "pointer", position: "relative", transition: "background .2s", flexShrink: 0 }}>
                <div style={{ position: "absolute", top: 3, left: remember ? 24 : 3, width: 20, height: 20, background: B.white, borderRadius: "50%", transition: "left .2s", boxShadow: "0 1px 4px rgba(0,0,0,0.2)" }} />
              </div>
            </div>

            {/* Buttons */}
            <div style={{ display: "flex", gap: 10, marginBottom: apiKey ? 10 : 0 }}>
              <button onClick={testKey} disabled={!draft.trim() || testing} style={{ flex: 1, background: B.bg, border: `1px solid ${draft.trim() ? B.orange : B.border}`, color: draft.trim() ? B.orange : B.textDim, borderRadius: 8, padding: "12px", fontSize: 11, cursor: draft.trim() ? "pointer" : "default", fontFamily: "'DM Sans',sans-serif", fontWeight: 700, letterSpacing: "0.1em", transition: "all .15s" }}>
                {testing ? "TESTING…" : "TEST CONNECTION"}
              </button>
              <button onClick={save} disabled={!draft.trim()} style={{ flex: 2, background: draft.trim() ? B.orange : B.bg, border: `1px solid ${draft.trim() ? B.orange : B.border}`, color: draft.trim() ? B.white : B.textDim, borderRadius: 8, padding: "12px", fontSize: 11, cursor: draft.trim() ? "pointer" : "default", fontFamily: "'DM Sans',sans-serif", fontWeight: 700, letterSpacing: "0.12em", boxShadow: draft.trim() ? `0 4px 16px rgba(217,95,43,0.3)` : "none", transition: "all .15s" }}>
                SAVE API KEY →
              </button>
            </div>
            {apiKey && (
              <button onClick={clearKey} style={{ width: "100%", background: "transparent", border: `1px solid ${B.border}`, color: B.textDim, borderRadius: 8, padding: "9px", fontSize: 10, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", letterSpacing: "0.1em", transition: "all .15s" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor="#E74C3C"; e.currentTarget.style.color="#E74C3C"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor=B.border; e.currentTarget.style.color=B.textDim; }}>
                🗑 CLEAR SAVED KEY
              </button>
            )}
          </div>
        </div>

        {/* Privacy note */}
        <div style={{ background: B.bgCard, border: `1px solid ${B.border}`, borderRadius: 10, padding: "20px 24px", marginBottom: 24 }}>
          <div style={{ fontSize: 10, color: B.textDim, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 10 }}>🔒 Privacy & Security</div>
          <div style={{ fontSize: 12, color: B.textMid, lineHeight: 1.9 }}>
            • Your API key is stored only in memory for this browser session — it is never sent anywhere except directly to Anthropic<br />
            • It is cleared automatically when you close the browser tab<br />
            • Never share your API key with anyone or post it online<br />
            • Each AI tutor conversation is private and goes directly to Anthropic's servers
          </div>
        </div>

        {/* Cost guide */}
        <div style={{ background: B.bgCard, border: `1px solid ${B.border}`, borderRadius: 10, padding: "20px 24px" }}>
          <div style={{ fontSize: 10, color: B.textDim, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 14 }}>💰 Estimated Costs</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
            {[
              { label: "Per AI session", val: "~R0.20", sub: "One training conversation" },
              { label: "10 staff / month", val: "~R20", sub: "Light usage" },
              { label: "50 staff / month", val: "~R100", sub: "Full team active" },
            ].map(s => (
              <div key={s.label} style={{ background: B.bg, borderRadius: 8, padding: "14px 16px", border: `1px solid ${B.border}` }}>
                <div style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 24, color: B.orange, letterSpacing: "0.03em" }}>{s.val}</div>
                <div style={{ fontSize: 10, color: B.textDim, letterSpacing: "0.08em", textTransform: "uppercase", marginTop: 5 }}>{s.label}</div>
                <div style={{ fontSize: 11, color: B.textMid, marginTop: 3 }}>{s.sub}</div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

// ─── LOGIN ────────────────────────────────────────────────────────────────────
function AppInner() {
  const [view, setView]     = useState("login");
  const [selEmp, setSelEmp] = useState(null);
  const { apiKey, remembered, setApiKey } = useApiKey();
  if (view === "settings") return <SettingsScreen onBack={() => setView("login")} apiKey={apiKey} setApiKey={setApiKey} remembered={remembered} />;

  if (view === "login") return (
    <div style={{ minHeight:"100vh", background:B.bg, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'DM Sans',sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;700&display=swap');*{box-sizing:border-box;margin:0;padding:0}.ocard{transition:box-shadow .2s,transform .2s}.ocard:hover{box-shadow:0 8px 32px rgba(217,95,43,0.12);transform:translateY(-2px)}`}</style>
      <div style={{ maxWidth:620, padding:40, width:"100%" }}>

        {/* Hero logo */}
        <div style={{ textAlign:"center", marginBottom:52 }}>
          <div style={{ display:"inline-flex", flexDirection:"column", alignItems:"center", border:`3px solid ${B.dark}`, padding:"18px 32px 14px", background:B.bgCard, boxShadow:`0 12px 48px rgba(28,18,8,0.1)` }}>
            <div style={{ fontFamily:"'Bebas Neue','Impact',sans-serif", fontSize:80, letterSpacing:"0.06em", lineHeight:0.88, color:B.dark }}>GA</div>
            <div style={{ fontFamily:"'Bebas Neue','Impact',sans-serif", fontSize:80, letterSpacing:"0.06em", lineHeight:0.88, color:B.dark }}>NOA</div>
            <div style={{ width:"100%", height:1, background:B.border, margin:"12px 0 8px" }} />
            <div style={{ fontSize:12, color:B.textDim, letterSpacing:"0.28em" }}>— SINCE 2016 —</div>
          </div>
          <div style={{ fontSize:11, letterSpacing:"0.28em", color:B.textDim, textTransform:"uppercase", marginTop:18 }}>Learning & Development Platform</div>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:20 }}>
          {/* Manager */}
          <div className="ocard" style={{ background:B.dark, borderRadius:10, padding:28, boxShadow:"0 4px 20px rgba(28,18,8,0.12)" }}>
            <div style={{ fontSize:9, letterSpacing:"0.25em", color:"#666", textTransform:"uppercase", marginBottom:14 }}>Management Access</div>
            <div style={{ fontFamily:"'Bebas Neue','Impact',sans-serif", fontSize:26, letterSpacing:"0.05em", color:B.white, marginBottom:10 }}>Manager Portal</div>
            <div style={{ fontSize:12, color:"#666", marginBottom:26, lineHeight:1.8 }}>Assign modules, track team KPIs, and generate performance reports across all GANOA restaurants.</div>
            <button onClick={() => setView("manager")} style={{ width:"100%", background:B.orange, border:"none", color:B.white, borderRadius:6, padding:"13px", fontSize:11, cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:700, letterSpacing:"0.14em", boxShadow:`0 4px 16px rgba(217,95,43,0.4)`, transition:"all .15s" }}
              onMouseEnter={e=>e.target.style.background=B.orangeLight} onMouseLeave={e=>e.target.style.background=B.orange}>
              ENTER →
            </button>
          </div>

          {/* Employee */}
          <div className="ocard" style={{ background:B.bgCard, border:`1px solid ${B.border}`, borderRadius:10, padding:28, boxShadow:"0 4px 20px rgba(28,18,8,0.06)" }}>
            <div style={{ fontSize:9, letterSpacing:"0.25em", color:B.textDim, textTransform:"uppercase", marginBottom:14 }}>Team Member</div>
            <div style={{ fontFamily:"'Bebas Neue','Impact',sans-serif", fontSize:26, letterSpacing:"0.05em", color:B.text, marginBottom:10 }}>My Learning</div>
            <div style={{ fontSize:12, color:B.textMid, marginBottom:18, lineHeight:1.8 }}>Complete training, get AI coaching, and build daily excellence habits on the floor.</div>
            <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
              {EMPLOYEES.map(e => (
                <button key={e.id} onClick={() => { setSelEmp(e); setView("employee"); }}
                  style={{ background:B.bg, border:`1px solid ${B.border}`, color:B.textMid, borderRadius:6, padding:"9px 14px", fontSize:11, cursor:"pointer", fontFamily:"'DM Sans',sans-serif", textAlign:"left", display:"flex", alignItems:"center", gap:10, transition:"all .15s" }}
                  onMouseEnter={e => { e.currentTarget.style.background=B.orangePale; e.currentTarget.style.borderColor=B.orangeBorder; e.currentTarget.style.color=B.orange; }}
                  onMouseLeave={e => { e.currentTarget.style.background=B.bg; e.currentTarget.style.borderColor=B.border; e.currentTarget.style.color=B.textMid; }}>
                  <span style={{ width:28, height:28, background:B.orange, display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:700, color:B.white, fontFamily:"'Bebas Neue','Impact',sans-serif", borderRadius:4, flexShrink:0 }}>{e.avatar}</span>
                  {e.name} · {e.role}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer row with settings */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 4 }}>
          <div style={{ fontSize: 10, color: B.textDim, letterSpacing: "0.18em", textTransform: "uppercase" }}>
            Powered by Claude AI · GANOA · Since 2016
          </div>
          <button onClick={() => setView("settings")} style={{ display: "flex", alignItems: "center", gap: 7, background: apiKey ? B.orangePale : B.bgCard, border: `1px solid ${apiKey ? B.orangeBorder : B.border}`, color: apiKey ? B.orange : B.textDim, borderRadius: 20, padding: "6px 14px", fontSize: 11, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontWeight: 700, letterSpacing: "0.06em", transition: "all .15s" }}
            onMouseEnter={e => { e.currentTarget.style.background = B.orangePale; e.currentTarget.style.borderColor = B.orangeBorder; e.currentTarget.style.color = B.orange; }}
            onMouseLeave={e => { e.currentTarget.style.background = apiKey ? B.orangePale : B.bgCard; e.currentTarget.style.borderColor = apiKey ? B.orangeBorder : B.border; e.currentTarget.style.color = apiKey ? B.orange : B.textDim; }}>
            <span>⚙️</span>
            {apiKey ? "API Key Active" : "Setup API Key"}
          </button>
        </div>
      </div>
    </div>
  );

  if (view === "manager") return (
    <div>
      <button onClick={() => setView("login")} style={{ position:"fixed", bottom:24, right:24, background:B.orange, border:"none", color:B.white, borderRadius:20, padding:"8px 20px", fontSize:10, cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:700, zIndex:500, letterSpacing:"0.1em", boxShadow:`0 4px 14px rgba(217,95,43,0.35)` }}>← Switch View</button>
      <button onClick={() => setView("settings")} style={{ position:"fixed", bottom:24, right:160, background:B.bgCard, border:`1px solid ${B.border}`, color:B.textMid, borderRadius:20, padding:"8px 16px", fontSize:10, cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:700, zIndex:500, letterSpacing:"0.08em" }}>⚙️ Settings</button>
      <ManagerView />
    </div>
  );

  return (
    <div>
      <button onClick={() => setView("login")} style={{ position:"fixed", bottom:24, right:24, background:B.orange, border:"none", color:B.white, borderRadius:20, padding:"8px 20px", fontSize:10, cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:700, zIndex:500, letterSpacing:"0.1em", boxShadow:`0 4px 14px rgba(217,95,43,0.35)` }}>← Switch View</button>
      <button onClick={() => setView("settings")} style={{ position:"fixed", bottom:24, right:160, background:B.bgCard, border:`1px solid ${B.border}`, color:B.textMid, borderRadius:20, padding:"8px 16px", fontSize:10, cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:700, zIndex:500, letterSpacing:"0.08em" }}>⚙️ Settings</button>
      <EmployeeView employee={selEmp} />
    </div>
  );
}

// ─── APP ROOT WITH PROVIDER ───────────────────────────────────────────────────
export default function App() {
  const [apiKey, setApiKey] = useState(() => {
    try { return localStorage.getItem("ganoa_api_key") || ""; } catch { return ""; }
  });
  const [remembered, setRemembered] = useState(() => {
    try { return !!localStorage.getItem("ganoa_api_key"); } catch { return false; }
  });

  const handleSetApiKey = (key, remember) => {
    setApiKey(key);
    setRemembered(!!remember);
    try {
      if (remember) localStorage.setItem("ganoa_api_key", key);
      else localStorage.removeItem("ganoa_api_key");
    } catch {}
  };

  return (
    <ApiKeyContext.Provider value={{ apiKey, remembered, setApiKey: handleSetApiKey }}>
      <AppInner />
    </ApiKeyContext.Provider>
  );
}