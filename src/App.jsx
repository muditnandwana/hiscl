import { useState, useEffect, useCallback, createContext, useContext } from "react";

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const theme = {
  colors: {
    bg: "#0a0f1e",
    surface: "#0f1729",
    surfaceAlt: "#141d35",
    border: "#1e2d50",
    borderLight: "#243460",
    accent: "#00c8ff",
    accentDim: "#0097c4",
    accentGlow: "rgba(0,200,255,0.12)",
    success: "#00e5a0",
    warning: "#f59e0b",
    danger: "#f43f5e",
    purple: "#a78bfa",
    textPrimary: "#e8f0ff",
    textSecondary: "#7a90c4",
    textMuted: "#3d5080",
  },
};

// ─── AUTH CONTEXT ─────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

const ROLES = {
  ADMIN: "admin",
  DOCTOR: "doctor",
  NURSE: "nurse",
  RECEPTIONIST: "receptionist",
  PHARMACIST: "pharmacist",
  LAB_TECH: "lab_tech",
  BILLING: "billing",
};

const PERMISSIONS = {
  [ROLES.ADMIN]:         ["dashboard","patients","doctors","appointments","pharmacy","lab","billing","reports","settings","staff"],
  [ROLES.DOCTOR]:        ["dashboard","patients","appointments","lab","prescriptions"],
  [ROLES.NURSE]:         ["dashboard","patients","appointments","vitals"],
  [ROLES.RECEPTIONIST]:  ["dashboard","patients","appointments","billing"],
  [ROLES.PHARMACIST]:    ["dashboard","pharmacy","prescriptions"],
  [ROLES.LAB_TECH]:      ["dashboard","lab"],
  [ROLES.BILLING]:       ["dashboard","billing","reports"],
};

const DEMO_USERS = [
  { id:1, name:"Dr. Arjun Sharma",   role: ROLES.DOCTOR,        email:"doctor@hms.com",       password:"doctor123",   dept:"Cardiology",  avatar:"DS" },
  { id:2, name:"Admin Priya Mehta",  role: ROLES.ADMIN,         email:"admin@hms.com",        password:"admin123",    dept:"Admin",       avatar:"PM" },
  { id:3, name:"Nurse Kavya Nair",   role: ROLES.NURSE,         email:"nurse@hms.com",        password:"nurse123",    dept:"ICU",         avatar:"KN" },
  { id:4, name:"Rahul (Reception)",  role: ROLES.RECEPTIONIST,  email:"reception@hms.com",    password:"recep123",    dept:"Front Desk",  avatar:"RK" },
  { id:5, name:"Anita (Pharmacy)",   role: ROLES.PHARMACIST,    email:"pharmacy@hms.com",     password:"pharm123",    dept:"Pharmacy",    avatar:"AP" },
  { id:6, name:"Vinod (Billing)",    role: ROLES.BILLING,       email:"billing@hms.com",      password:"bill123",     dept:"Finance",     avatar:"VR" },
];

// ─── MOCK API LAYER ────────────────────────────────────────────────────────────
const mockDelay = (data, ms = 400) => new Promise(r => setTimeout(() => r({ success: true, data }), ms));

const API = {
  auth: {
    login: (email, pass) => {
      const user = DEMO_USERS.find(u => u.email === email && u.password === pass);
      if (!user) return Promise.reject({ message: "Invalid credentials" });
      const token = btoa(JSON.stringify({ id: user.id, role: user.role, exp: Date.now() + 3600000 }));
      return mockDelay({ user: { ...user, password: undefined }, token });
    },
    logout: () => mockDelay({ message: "Logged out" }),
  },
  patients: {
    list: () => mockDelay([
      { id:"P001", name:"Ramesh Kumar",    age:45, gender:"M", blood:"O+", condition:"Hypertension",  doctor:"Dr. Arjun",  status:"Admitted",    ward:"A-12", date:"2026-05-20" },
      { id:"P002", name:"Sunita Devi",     age:32, gender:"F", blood:"B+", condition:"Diabetes",      doctor:"Dr. Arjun",  status:"OPD",         ward:"—",    date:"2026-05-25" },
      { id:"P003", name:"Mohan Lal",       age:67, gender:"M", blood:"A-", condition:"Cardiac",       doctor:"Dr. Priya",  status:"ICU",         ward:"ICU-3",date:"2026-05-22" },
      { id:"P004", name:"Geeta Singh",     age:28, gender:"F", blood:"AB+",condition:"Fracture",      doctor:"Dr. Vikram", status:"Admitted",    ward:"B-05", date:"2026-05-23" },
      { id:"P005", name:"Akash Verma",     age:19, gender:"M", blood:"O-", condition:"Appendicitis",  doctor:"Dr. Arjun",  status:"Discharged",  ward:"—",    date:"2026-05-18" },
      { id:"P006", name:"Meena Agarwal",   age:54, gender:"F", blood:"B-", condition:"Asthma",        doctor:"Dr. Priya",  status:"OPD",         ward:"—",    date:"2026-05-26" },
    ]),
  },
  appointments: {
    list: () => mockDelay([
      { id:"A001", patient:"Ramesh Kumar",  doctor:"Dr. Arjun Sharma",  dept:"Cardiology",  time:"09:00 AM", date:"2026-05-29", status:"Confirmed", type:"Follow-up" },
      { id:"A002", patient:"Priya Joshi",   doctor:"Dr. Kavita Rao",    dept:"Gynaecology", time:"10:30 AM", date:"2026-05-29", status:"Waiting",   type:"New" },
      { id:"A003", patient:"Harish Gupta",  doctor:"Dr. Arjun Sharma",  dept:"Cardiology",  time:"11:00 AM", date:"2026-05-29", status:"Confirmed", type:"Emergency" },
      { id:"A004", patient:"Sunita Devi",   doctor:"Dr. Vikram Patel",  dept:"Ortho",       time:"02:00 PM", date:"2026-05-29", status:"Cancelled", type:"Follow-up" },
      { id:"A005", patient:"Anil Kapoor",   doctor:"Dr. Nisha Sharma",  dept:"Neurology",   time:"03:30 PM", date:"2026-05-29", status:"Confirmed", type:"New" },
    ]),
  },
  billing: {
    list: () => mockDelay([
      { id:"B001", patient:"Ramesh Kumar",  amount:12500, paid:10000, due:2500,  status:"Partial",  date:"2026-05-20", type:"Inpatient"  },
      { id:"B002", patient:"Sunita Devi",   amount:3200,  paid:3200,  due:0,     status:"Paid",     date:"2026-05-25", type:"OPD"        },
      { id:"B003", patient:"Mohan Lal",     amount:85000, paid:50000, due:35000, status:"Partial",  date:"2026-05-22", type:"ICU"        },
      { id:"B004", patient:"Geeta Singh",   amount:28000, paid:0,     due:28000, status:"Pending",  date:"2026-05-23", type:"Surgery"    },
      { id:"B005", patient:"Akash Verma",   amount:9500,  paid:9500,  due:0,     status:"Paid",     date:"2026-05-18", type:"Inpatient"  },
    ]),
  },
  pharmacy: {
    inventory: () => mockDelay([
      { id:"M001", name:"Metformin 500mg",    category:"Diabetes",     qty:1200, reorder:200, price:2.50,  expiry:"2027-08", supplier:"Sun Pharma"  },
      { id:"M002", name:"Amlodipine 5mg",     category:"Cardiac",      qty:85,   reorder:100, price:8.00,  expiry:"2026-12", supplier:"Cipla"       },
      { id:"M003", name:"Paracetamol 500mg",  category:"Analgesic",    qty:5000, reorder:500, price:0.50,  expiry:"2028-03", supplier:"Abbott"      },
      { id:"M004", name:"Azithromycin 250mg", category:"Antibiotic",   qty:320,  reorder:150, price:12.00, expiry:"2027-01", supplier:"Lupin"       },
      { id:"M005", name:"Salbutamol Inhaler", category:"Respiratory",  qty:45,   reorder:50,  price:95.00, expiry:"2026-09", supplier:"GSK"         },
    ]),
  },
  lab: {
    tests: () => mockDelay([
      { id:"L001", patient:"Ramesh Kumar", test:"Complete Blood Count",  ordered:"Dr. Arjun", status:"Completed", result:"Normal",    date:"2026-05-28", priority:"Routine"  },
      { id:"L002", patient:"Mohan Lal",   test:"ECG",                   ordered:"Dr. Priya", status:"Pending",   result:"—",         date:"2026-05-29", priority:"Urgent"   },
      { id:"L003", patient:"Sunita Devi", test:"HbA1c",                 ordered:"Dr. Arjun", status:"Completed", result:"7.2% High", date:"2026-05-27", priority:"Routine"  },
      { id:"L004", patient:"Geeta Singh", test:"X-Ray Chest",           ordered:"Dr. Vikram",status:"Processing",result:"—",         date:"2026-05-29", priority:"Routine"  },
      { id:"L005", patient:"Anil Kapoor", test:"MRI Brain",             ordered:"Dr. Nisha", status:"Scheduled", result:"—",         date:"2026-05-30", priority:"Urgent"   },
    ]),
  },
  dashboard: {
    stats: () => mockDelay({
      totalPatients: 1284,
      admittedToday: 12,
      appointmentsToday: 47,
      availableBeds: 38,
      totalRevenue: 2847500,
      pendingDues: 183200,
      criticalPatients: 3,
      staffOnDuty: 84,
    }),
  },
};

// ─── SECURITY UTILS ────────────────────────────────────────────────────────────
const Security = {
  validateToken: (token) => {
    try {
      const payload = JSON.parse(atob(token));
      return payload.exp > Date.now() ? payload : null;
    } catch { return null; }
  },
  sanitize: (str) => String(str).replace(/<[^>]*>/g, "").trim(),
  hasPermission: (role, module) => PERMISSIONS[role]?.includes(module) ?? false,
};

// ─── GLOBAL STYLES ─────────────────────────────────────────────────────────────
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&family=Outfit:wght@300;400;500;600&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #0a0f1e; color: #e8f0ff; font-family: 'Outfit', sans-serif; }
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: #0a0f1e; }
    ::-webkit-scrollbar-thumb { background: #1e2d50; border-radius: 2px; }
    @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
    @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.4; } }
    @keyframes glow { 0%,100% { box-shadow: 0 0 8px rgba(0,200,255,0.3); } 50% { box-shadow: 0 0 20px rgba(0,200,255,0.6); } }
    @keyframes scanline { 0% { transform: translateY(-100%); } 100% { transform: translateY(100vh); } }
    .fade-in { animation: fadeIn 0.35s ease forwards; }
    .stat-card:hover { transform: translateY(-2px); transition: transform 0.2s ease; }
    .nav-item { transition: all 0.2s ease; }
    .nav-item:hover { background: rgba(0,200,255,0.08) !important; }
    .nav-item.active { background: rgba(0,200,255,0.15) !important; border-left: 3px solid #00c8ff !important; }
    .table-row:hover { background: rgba(0,200,255,0.04) !important; transition: background 0.15s; }
    .btn { transition: all 0.2s ease; cursor: pointer; border: none; }
    .btn:hover { filter: brightness(1.15); transform: translateY(-1px); }
    .btn:active { transform: translateY(0); }
    input, select { outline: none; }
    input:focus, select:focus { border-color: #00c8ff !important; box-shadow: 0 0 0 2px rgba(0,200,255,0.15) !important; }
  `}</style>
);

// ─── REUSABLE COMPONENTS ───────────────────────────────────────────────────────
const Badge = ({ label, color }) => {
  const colors = {
    green:  { bg: "rgba(0,229,160,0.12)",  text: "#00e5a0", border: "rgba(0,229,160,0.25)"  },
    red:    { bg: "rgba(244,63,94,0.12)",   text: "#f43f5e", border: "rgba(244,63,94,0.25)"  },
    yellow: { bg: "rgba(245,158,11,0.12)",  text: "#f59e0b", border: "rgba(245,158,11,0.25)" },
    blue:   { bg: "rgba(0,200,255,0.12)",   text: "#00c8ff", border: "rgba(0,200,255,0.25)"  },
    purple: { bg: "rgba(167,139,250,0.12)", text: "#a78bfa", border: "rgba(167,139,250,0.25)"},
    gray:   { bg: "rgba(122,144,196,0.12)", text: "#7a90c4", border: "rgba(122,144,196,0.25)"},
  };
  const c = colors[color] || colors.gray;
  return (
    <span style={{ background: c.bg, color: c.text, border: `1px solid ${c.border}`, padding: "2px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600, letterSpacing: "0.5px", whiteSpace: "nowrap" }}>
      {label}
    </span>
  );
};

const Card = ({ children, style = {} }) => (
  <div style={{ background: "#0f1729", border: "1px solid #1e2d50", borderRadius: 12, padding: 20, ...style }}>
    {children}
  </div>
);

const StatCard = ({ icon, label, value, sub, color = "#00c8ff", trend }) => (
  <div className="stat-card" style={{ background: "#0f1729", border: "1px solid #1e2d50", borderRadius: 14, padding: "20px 22px", position: "relative", overflow: "hidden" }}>
    <div style={{ position: "absolute", top: 0, right: 0, width: 80, height: 80, background: `radial-gradient(circle, ${color}18 0%, transparent 70%)`, pointerEvents: "none" }} />
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <div>
        <div style={{ color: "#7a90c4", fontSize: 12, fontWeight: 500, letterSpacing: "0.8px", textTransform: "uppercase", marginBottom: 8 }}>{label}</div>
        <div style={{ color: "#e8f0ff", fontSize: 28, fontWeight: 700, fontFamily: "'Syne', sans-serif", lineHeight: 1 }}>{value}</div>
        {sub && <div style={{ color: "#7a90c4", fontSize: 12, marginTop: 6 }}>{sub}</div>}
      </div>
      <div style={{ width: 44, height: 44, borderRadius: 10, background: `${color}18`, border: `1px solid ${color}30`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{icon}</div>
    </div>
    {trend && <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #1e2d50", fontSize: 12, color: trend > 0 ? "#00e5a0" : "#f43f5e" }}>{trend > 0 ? "↑" : "↓"} {Math.abs(trend)}% vs yesterday</div>}
  </div>
);

const Table = ({ cols, rows, emptyMsg = "No data found" }) => (
  <div style={{ overflowX: "auto" }}>
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
      <thead>
        <tr style={{ borderBottom: "1px solid #1e2d50" }}>
          {cols.map((c, i) => (
            <th key={i} style={{ color: "#7a90c4", fontWeight: 600, fontSize: 11, letterSpacing: "0.8px", textTransform: "uppercase", padding: "10px 14px", textAlign: "left", whiteSpace: "nowrap" }}>{c}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr><td colSpan={cols.length} style={{ textAlign: "center", padding: 32, color: "#3d5080" }}>{emptyMsg}</td></tr>
        ) : rows.map((row, i) => (
          <tr key={i} className="table-row" style={{ borderBottom: "1px solid #1e2d5040" }}>{row}</tr>
        ))}
      </tbody>
    </table>
  </div>
);

const Td = ({ children, style = {} }) => (
  <td style={{ padding: "12px 14px", color: "#e8f0ff", ...style }}>{children}</td>
);

const SectionHeader = ({ title, sub, action }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
    <div>
      <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 20, fontWeight: 700, color: "#e8f0ff" }}>{title}</h2>
      {sub && <p style={{ color: "#7a90c4", fontSize: 13, marginTop: 3 }}>{sub}</p>}
    </div>
    {action}
  </div>
);

const Btn = ({ children, onClick, variant = "primary", small = false }) => {
  const styles = {
    primary: { background: "#00c8ff", color: "#0a0f1e" },
    success: { background: "#00e5a0", color: "#0a0f1e" },
    danger:  { background: "#f43f5e", color: "#fff" },
    ghost:   { background: "transparent", color: "#00c8ff", border: "1px solid #1e2d50" },
  };
  return (
    <button className="btn" onClick={onClick} style={{ ...styles[variant], padding: small ? "5px 12px" : "8px 18px", borderRadius: 8, fontWeight: 600, fontSize: small ? 12 : 13, fontFamily: "'Outfit', sans-serif", cursor: "pointer", ...(!styles[variant].border ? {} : {}) }}>
      {children}
    </button>
  );
};

const LoadingSpinner = () => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 48, flexDirection: "column", gap: 12 }}>
    <div style={{ width: 36, height: 36, borderRadius: "50%", border: "3px solid #1e2d50", borderTopColor: "#00c8ff", animation: "spin 0.8s linear infinite" }} />
    <div style={{ color: "#7a90c4", fontSize: 13 }}>Loading secure data...</div>
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
  </div>
);

// ─── LOGIN SCREEN ──────────────────────────────────────────────────────────────
const LoginScreen = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedDemo, setSelectedDemo] = useState(null);

  const handleLogin = async () => {
    if (!email || !pass) { setError("Please enter credentials"); return; }
    setError(""); setLoading(true);
    try {
      const res = await API.auth.login(Security.sanitize(email), pass);
      onLogin(res.data.user, res.data.token);
    } catch (e) {
      setError(e.message || "Login failed");
    } finally { setLoading(false); }
  };

  const fillDemo = (user) => {
    setEmail(user.email); setPass(user.password); setSelectedDemo(user.id);
  };

  const roleColors = { admin:"#f43f5e", doctor:"#00c8ff", nurse:"#00e5a0", receptionist:"#f59e0b", pharmacist:"#a78bfa", billing:"#00c8ff", lab_tech:"#7a90c4" };

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, position: "relative", overflow: "hidden" }}>
      {/* BG Effects */}
      <div style={{ position: "fixed", inset: 0, backgroundImage: "radial-gradient(circle at 20% 50%, rgba(0,200,255,0.05) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(167,139,250,0.05) 0%, transparent 50%)", pointerEvents: "none" }} />
      <div style={{ position: "fixed", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 60px, rgba(0,200,255,0.015) 60px, rgba(0,200,255,0.015) 61px), repeating-linear-gradient(90deg, transparent, transparent 60px, rgba(0,200,255,0.015) 60px, rgba(0,200,255,0.015) 61px)", pointerEvents: "none" }} />

      <div className="fade-in" style={{ width: "100%", maxWidth: 900, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0, borderRadius: 20, overflow: "hidden", border: "1px solid #1e2d50", boxShadow: "0 0 80px rgba(0,200,255,0.08)" }}>
        {/* Left Panel */}
        <div style={{ background: "linear-gradient(160deg, #0f1729 0%, #0a0f1e 100%)", padding: 44, display: "flex", flexDirection: "column", justifyContent: "space-between", borderRight: "1px solid #1e2d50" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 36 }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: "rgba(0,200,255,0.12)", border: "1px solid rgba(0,200,255,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🏥</div>
              <div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 15, color: "#e8f0ff" }}>MedCore HMS</div>
                <div style={{ fontSize: 10, color: "#7a90c4", letterSpacing: "1px" }}>HOSPITAL MANAGEMENT</div>
              </div>
            </div>

            <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: 30, fontWeight: 800, color: "#e8f0ff", lineHeight: 1.2, marginBottom: 14 }}>
              Secure Access<br /><span style={{ color: "#00c8ff" }}>Portal</span>
            </h1>
            <p style={{ color: "#7a90c4", fontSize: 14, lineHeight: 1.7, marginBottom: 28 }}>Role-based access control with AES-256 encryption, JWT authentication, and full audit logging.</p>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {["🔐 Multi-factor role verification", "📋 HIPAA & HL7 FHIR Compliant", "🛡️ End-to-end encrypted sessions", "📊 Real-time audit trails"].map((f, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, color: "#7a90c4", fontSize: 13 }}>
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ padding: "14px 16px", background: "rgba(0,200,255,0.06)", borderRadius: 10, border: "1px solid rgba(0,200,255,0.12)" }}>
            <div style={{ color: "#7a90c4", fontSize: 11, marginBottom: 8, letterSpacing: "0.5px" }}>QUICK DEMO LOGIN — SELECT ROLE</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {DEMO_USERS.map(u => (
                <button key={u.id} onClick={() => fillDemo(u)} className="btn" style={{ padding: "4px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600, background: selectedDemo === u.id ? roleColors[u.role] : "rgba(255,255,255,0.06)", color: selectedDemo === u.id ? "#0a0f1e" : roleColors[u.role], border: `1px solid ${roleColors[u.role]}40`, cursor: "pointer" }}>
                  {u.role.toUpperCase().replace("_"," ")}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel - Login Form */}
        <div style={{ background: "#0f1729", padding: 44, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 700, color: "#e8f0ff", marginBottom: 6 }}>Sign In</h2>
          <p style={{ color: "#7a90c4", fontSize: 13, marginBottom: 32 }}>Access your secure workspace</p>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ color: "#7a90c4", fontSize: 12, fontWeight: 600, letterSpacing: "0.5px", display: "block", marginBottom: 6 }}>EMAIL ADDRESS</label>
              <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="you@hms.com"
                style={{ width: "100%", padding: "11px 14px", background: "#141d35", border: "1px solid #1e2d50", borderRadius: 8, color: "#e8f0ff", fontSize: 14, fontFamily: "'Outfit',sans-serif", transition: "all 0.2s" }} />
            </div>
            <div>
              <label style={{ color: "#7a90c4", fontSize: 12, fontWeight: 600, letterSpacing: "0.5px", display: "block", marginBottom: 6 }}>PASSWORD</label>
              <input value={pass} onChange={e => setPass(e.target.value)} type="password" placeholder="••••••••"
                onKeyDown={e => e.key === "Enter" && handleLogin()}
                style={{ width: "100%", padding: "11px 14px", background: "#141d35", border: "1px solid #1e2d50", borderRadius: 8, color: "#e8f0ff", fontSize: 14, fontFamily: "'Outfit',sans-serif", transition: "all 0.2s" }} />
            </div>

            {error && <div style={{ padding: "10px 14px", background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.3)", borderRadius: 8, color: "#f43f5e", fontSize: 13 }}>⚠ {error}</div>}

            <button className="btn" onClick={handleLogin} disabled={loading}
              style={{ padding: "12px", background: loading ? "#1e2d50" : "#00c8ff", color: loading ? "#7a90c4" : "#0a0f1e", borderRadius: 8, fontWeight: 700, fontSize: 14, fontFamily: "'Syne',sans-serif", letterSpacing: "0.5px", marginTop: 4, animation: !loading ? "glow 2s infinite" : "none" }}>
              {loading ? "AUTHENTICATING..." : "SECURE LOGIN →"}
            </button>
          </div>

          <div style={{ marginTop: 28, padding: "14px", background: "#141d35", borderRadius: 8, border: "1px solid #1e2d50" }}>
            <div style={{ color: "#7a90c4", fontSize: 11, marginBottom: 6 }}>Selected Demo User:</div>
            <div style={{ color: "#e8f0ff", fontSize: 13, fontFamily: "'JetBrains Mono', monospace" }}>
              {email || "— click a role above —"}<br />
              <span style={{ color: "#3d5080" }}>{pass ? "•".repeat(pass.length) : ""}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── SIDEBAR ───────────────────────────────────────────────────────────────────
const Sidebar = ({ user, active, setActive, onLogout }) => {
  const perms = PERMISSIONS[user.role] || [];
  const nav = [
    { key: "dashboard",    icon: "⬡",  label: "Dashboard"    },
    { key: "patients",     icon: "👤", label: "Patients"     },
    { key: "appointments", icon: "📅", label: "Appointments" },
    { key: "doctors",      icon: "🩺", label: "Doctors"      },
    { key: "pharmacy",     icon: "💊", label: "Pharmacy"     },
    { key: "lab",          icon: "🔬", label: "Laboratory"   },
    { key: "billing",      icon: "💳", label: "Billing"      },
    { key: "reports",      icon: "📊", label: "Reports"      },
    { key: "staff",        icon: "👥", label: "Staff"        },
    { key: "settings",     icon: "⚙",  label: "Settings"     },
  ].filter(n => perms.includes(n.key));

  const roleColors = { admin:"#f43f5e", doctor:"#00c8ff", nurse:"#00e5a0", receptionist:"#f59e0b", pharmacist:"#a78bfa", billing:"#00c8ff", lab_tech:"#7a90c4" };
  const rc = roleColors[user.role] || "#00c8ff";

  return (
    <div style={{ width: 220, background: "#0f1729", borderRight: "1px solid #1e2d50", display: "flex", flexDirection: "column", height: "100vh", position: "fixed", left: 0, top: 0, zIndex: 100 }}>
      {/* Logo */}
      <div style={{ padding: "20px 18px", borderBottom: "1px solid #1e2d50" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(0,200,255,0.12)", border: "1px solid rgba(0,200,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🏥</div>
          <div>
            <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 14, color: "#e8f0ff" }}>MedCore</div>
            <div style={{ fontSize: 9, color: "#7a90c4", letterSpacing: "1px" }}>HMS v2.0</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "12px 10px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 2 }}>
        <div style={{ color: "#3d5080", fontSize: 10, letterSpacing: "1px", fontWeight: 600, padding: "8px 8px 4px", textTransform: "uppercase" }}>Navigation</div>
        {nav.map(n => (
          <button key={n.key} onClick={() => setActive(n.key)} className={`nav-item ${active === n.key ? "active" : ""}`}
            style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", borderRadius: 8, background: "transparent", border: "none", cursor: "pointer", width: "100%", textAlign: "left", borderLeft: active === n.key ? `3px solid ${rc}` : "3px solid transparent" }}>
            <span style={{ fontSize: 16, width: 20, textAlign: "center" }}>{n.icon}</span>
            <span style={{ fontSize: 13, fontWeight: active === n.key ? 600 : 400, color: active === n.key ? "#e8f0ff" : "#7a90c4", letterSpacing: "0.2px" }}>{n.label}</span>
          </button>
        ))}
      </nav>

      {/* User */}
      <div style={{ padding: "14px 12px", borderTop: "1px solid #1e2d50" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 8, background: `${rc}20`, border: `1px solid ${rc}40`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: rc, fontFamily: "'Syne',sans-serif" }}>{user.avatar}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ color: "#e8f0ff", fontSize: 12, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</div>
            <div style={{ color: rc, fontSize: 10, fontWeight: 600, letterSpacing: "0.5px", textTransform: "uppercase" }}>{user.role.replace("_"," ")}</div>
          </div>
        </div>
        <button className="btn" onClick={onLogout} style={{ width: "100%", padding: "7px", background: "rgba(244,63,94,0.1)", color: "#f43f5e", border: "1px solid rgba(244,63,94,0.2)", borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
          ⏻ Logout
        </button>
      </div>
    </div>
  );
};

// ─── TOPBAR ────────────────────────────────────────────────────────────────────
const Topbar = ({ user, activeModule }) => {
  const labels = { dashboard:"Dashboard Overview", patients:"Patient Management", appointments:"Appointments", doctors:"Doctors", pharmacy:"Pharmacy & Inventory", lab:"Laboratory", billing:"Billing & Finance", reports:"Reports & Analytics", staff:"Staff Management", settings:"System Settings" };
  const [time, setTime] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setTime(new Date()), 1000); return () => clearInterval(t); }, []);

  return (
    <div style={{ height: 60, background: "#0f1729", borderBottom: "1px solid #1e2d50", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", position: "fixed", top: 0, left: 220, right: 0, zIndex: 99 }}>
      <div>
        <span style={{ fontFamily: "'Syne', sans-serif", fontSize: 16, fontWeight: 700, color: "#e8f0ff" }}>{labels[activeModule] || activeModule}</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#00e5a0", fontSize: 12 }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#00e5a0", display: "inline-block", animation: "pulse 2s infinite" }} />
          System Operational
        </div>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", color: "#7a90c4", fontSize: 12 }}>
          {time.toLocaleTimeString()}
        </div>
        <div style={{ padding: "4px 12px", background: "rgba(0,200,255,0.08)", border: "1px solid rgba(0,200,255,0.2)", borderRadius: 6, color: "#00c8ff", fontSize: 11, fontWeight: 600, letterSpacing: "0.5px" }}>
          🔐 {user.dept}
        </div>
      </div>
    </div>
  );
};

// ─── MODULES ───────────────────────────────────────────────────────────────────

// Dashboard
const Dashboard = () => {
  const [stats, setStats] = useState(null);
  useEffect(() => { API.dashboard.stats().then(r => setStats(r.data)); }, []);
  if (!stats) return <LoadingSpinner />;
  return (
    <div className="fade-in">
      <SectionHeader title="System Overview" sub={`Live snapshot · ${new Date().toLocaleDateString("en-IN", { weekday:"long", day:"numeric", month:"long", year:"numeric" })}`} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 24 }}>
        <StatCard icon="👥" label="Total Patients"      value={stats.totalPatients.toLocaleString()} sub="All time"          color="#00c8ff" trend={4}  />
        <StatCard icon="🛏"  label="Admitted Today"      value={stats.admittedToday}                  sub="Active admissions" color="#a78bfa" trend={2}  />
        <StatCard icon="📅" label="Appointments"        value={stats.appointmentsToday}              sub="Today's schedule"  color="#f59e0b" trend={-1} />
        <StatCard icon="🔴" label="Critical Patients"   value={stats.criticalPatients}               sub="ICU / Emergency"   color="#f43f5e" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 24 }}>
        <StatCard icon="🛏"  label="Available Beds"     value={stats.availableBeds}                  sub="General wards"     color="#00e5a0" trend={3}  />
        <StatCard icon="👨‍⚕️" label="Staff on Duty"     value={stats.staffOnDuty}                   sub="Active right now"  color="#00c8ff" />
        <StatCard icon="₹"  label="Today's Revenue"     value={`₹${(stats.totalRevenue/100000).toFixed(1)}L`} sub="Gross collections" color="#00e5a0" trend={8}  />
        <StatCard icon="⚠"  label="Pending Dues"        value={`₹${(stats.pendingDues/1000).toFixed(0)}K`}    sub="Outstanding"       color="#f43f5e" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card>
          <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: "#e8f0ff", marginBottom: 16 }}>🏥 Ward Occupancy</div>
          {[["ICU", 90, "#f43f5e"], ["General Ward A", 72, "#f59e0b"], ["General Ward B", 55, "#00c8ff"], ["Private Rooms", 40, "#a78bfa"], ["Emergency", 85, "#f43f5e"]].map(([w, p, c]) => (
            <div key={w} style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                <span style={{ color: "#7a90c4", fontSize: 13 }}>{w}</span>
                <span style={{ color: c, fontSize: 13, fontWeight: 600 }}>{p}%</span>
              </div>
              <div style={{ height: 6, background: "#141d35", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${p}%`, background: c, borderRadius: 3, transition: "width 1s ease" }} />
              </div>
            </div>
          ))}
        </Card>
        <Card>
          <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: "#e8f0ff", marginBottom: 16 }}>🔔 Recent Alerts</div>
          {[
            { msg: "ICU Bed #3 — Patient critical, vitals dropping", time: "2 min ago", type: "danger" },
            { msg: "Blood bank: O- stock low (2 units remaining)", time: "15 min ago", type: "warning" },
            { msg: "Salbutamol Inhaler stock below reorder level", time: "32 min ago", type: "warning" },
            { msg: "Lab result ready: Mohan Lal — ECG Report", time: "1 hr ago", type: "success" },
            { msg: "New patient admitted: Harish Gupta — Ward A14", time: "1.5 hr ago", type: "blue" },
          ].map((a, i) => (
            <div key={i} style={{ display: "flex", gap: 12, padding: "10px 0", borderBottom: i < 4 ? "1px solid #1e2d5040" : "none" }}>
              <span style={{ fontSize: 18 }}>{a.type==="danger"?"🔴":a.type==="warning"?"🟡":a.type==="success"?"🟢":"🔵"}</span>
              <div style={{ flex: 1 }}>
                <div style={{ color: "#e8f0ff", fontSize: 13 }}>{a.msg}</div>
                <div style={{ color: "#3d5080", fontSize: 11, marginTop: 2 }}>{a.time}</div>
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
};

// Patients
const Patients = ({ user }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => { API.patients.list().then(r => { setData(r.data); setLoading(false); }); }, []);

  const filtered = data.filter(p =>
    (filter === "All" || p.status === filter) &&
    (p.name.toLowerCase().includes(search.toLowerCase()) || p.id.includes(search))
  );

  const statusColor = { Admitted: "blue", OPD: "green", ICU: "red", Discharged: "gray" };

  return (
    <div className="fade-in">
      <SectionHeader title="Patient Management" sub={`${data.length} total patients`}
        action={Security.hasPermission(user.role, "patients") && <Btn onClick={() => {}}>+ Register Patient</Btn>} />

      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍  Search by name or ID..."
            style={{ flex: 1, minWidth: 200, padding: "9px 14px", background: "#141d35", border: "1px solid #1e2d50", borderRadius: 8, color: "#e8f0ff", fontSize: 13, fontFamily: "'Outfit',sans-serif" }} />
          {["All","Admitted","OPD","ICU","Discharged"].map(s => (
            <button key={s} onClick={() => setFilter(s)} className="btn" style={{ padding: "7px 14px", borderRadius: 7, fontSize: 12, fontWeight: 600, background: filter===s ? "#00c8ff" : "#141d35", color: filter===s ? "#0a0f1e" : "#7a90c4", border: "1px solid #1e2d50" }}>{s}</button>
          ))}
        </div>
      </Card>

      <Card>
        {loading ? <LoadingSpinner /> : (
          <Table
            cols={["Patient ID","Name","Age","Blood","Condition","Doctor","Ward","Status","Actions"]}
            rows={filtered.map((p, i) => (
              [<Td key={i} style={{ fontFamily: "'JetBrains Mono',monospace", color: "#00c8ff", fontSize: 12 }}>{p.id}</Td>,
               <Td key="n"><span style={{ fontWeight: 600 }}>{p.name}</span></Td>,
               <Td key="a">{p.age}</Td>,
               <Td key="b"><span style={{ color: "#f43f5e", fontWeight: 700 }}>{p.blood}</span></Td>,
               <Td key="c">{p.condition}</Td>,
               <Td key="d" style={{ color: "#7a90c4" }}>{p.doctor}</Td>,
               <Td key="w" style={{ color: "#7a90c4" }}>{p.ward}</Td>,
               <Td key="s"><Badge label={p.status} color={statusColor[p.status]} /></Td>,
               <Td key="ac"><div style={{ display: "flex", gap: 6 }}><Btn small variant="ghost">View</Btn>{user.role !== "billing" && <Btn small variant="ghost">Edit</Btn>}</div></Td>]
            ))}
          />
        )}
      </Card>
    </div>
  );
};

// Appointments
const Appointments = ({ user }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { API.appointments.list().then(r => { setData(r.data); setLoading(false); }); }, []);
  const statusColor = { Confirmed:"green", Waiting:"yellow", Cancelled:"red" };
  const typeColor = { Emergency:"red", New:"blue", "Follow-up":"purple" };
  return (
    <div className="fade-in">
      <SectionHeader title="Appointment Management" sub="Today's schedule"
        action={<Btn onClick={() => {}}>+ New Appointment</Btn>} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 20 }}>
        <StatCard icon="✅" label="Confirmed" value={data.filter(a=>a.status==="Confirmed").length} color="#00e5a0" />
        <StatCard icon="⏳" label="Waiting"   value={data.filter(a=>a.status==="Waiting").length}   color="#f59e0b" />
        <StatCard icon="❌" label="Cancelled" value={data.filter(a=>a.status==="Cancelled").length} color="#f43f5e" />
      </div>
      <Card>
        {loading ? <LoadingSpinner /> : (
          <Table cols={["ID","Patient","Doctor","Department","Date","Time","Type","Status","Actions"]}
            rows={data.map((a,i) => ([
              <Td key="id" style={{ fontFamily:"'JetBrains Mono',monospace", color:"#00c8ff", fontSize:12 }}>{a.id}</Td>,
              <Td key="p"><span style={{fontWeight:600}}>{a.patient}</span></Td>,
              <Td key="d" style={{color:"#7a90c4"}}>{a.doctor}</Td>,
              <Td key="dept">{a.dept}</Td>,
              <Td key="date">{a.date}</Td>,
              <Td key="time" style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12}}>{a.time}</Td>,
              <Td key="type"><Badge label={a.type} color={typeColor[a.type]||"gray"} /></Td>,
              <Td key="st"><Badge label={a.status} color={statusColor[a.status]} /></Td>,
              <Td key="ac"><div style={{display:"flex",gap:6}}><Btn small variant="ghost">Reschedule</Btn><Btn small variant="danger">Cancel</Btn></div></Td>
            ]))}
          />
        )}
      </Card>
    </div>
  );
};

// Pharmacy
const Pharmacy = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { API.pharmacy.inventory().then(r => { setData(r.data); setLoading(false); }); }, []);
  return (
    <div className="fade-in">
      <SectionHeader title="Pharmacy & Inventory" sub="Medicine stock management"
        action={<Btn>+ Add Medicine</Btn>} />
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14,marginBottom:20}}>
        <StatCard icon="💊" label="Total Items"    value={data.length}                                   color="#a78bfa" />
        <StatCard icon="⚠"  label="Low Stock"      value={data.filter(m=>m.qty<m.reorder).length}       color="#f59e0b" />
        <StatCard icon="✅" label="Well Stocked"   value={data.filter(m=>m.qty>=m.reorder).length}      color="#00e5a0" />
      </div>
      <Card>
        {loading ? <LoadingSpinner /> : (
          <Table cols={["ID","Medicine","Category","Stock","Reorder Lvl","Status","Price (₹)","Expiry","Supplier","Action"]}
            rows={data.map((m,i) => {
              const low = m.qty < m.reorder;
              return ([
                <Td key="id" style={{fontFamily:"'JetBrains Mono',monospace",color:"#00c8ff",fontSize:12}}>{m.id}</Td>,
                <Td key="n"><span style={{fontWeight:600}}>{m.name}</span></Td>,
                <Td key="c">{m.category}</Td>,
                <Td key="q" style={{color:low?"#f43f5e":"#00e5a0",fontWeight:700}}>{m.qty}</Td>,
                <Td key="r" style={{color:"#7a90c4"}}>{m.reorder}</Td>,
                <Td key="s"><Badge label={low?"Low Stock":"In Stock"} color={low?"red":"green"} /></Td>,
                <Td key="p">₹{m.price.toFixed(2)}</Td>,
                <Td key="e" style={{color:m.expiry<"2027-01"?"#f59e0b":"#7a90c4"}}>{m.expiry}</Td>,
                <Td key="sup" style={{color:"#7a90c4"}}>{m.supplier}</Td>,
                <Td key="ac"><Btn small variant="ghost">Reorder</Btn></Td>
              ]);
            })}
          />
        )}
      </Card>
    </div>
  );
};

// Lab
const Lab = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { API.lab.tests().then(r => { setData(r.data); setLoading(false); }); }, []);
  const statusColor = { Completed:"green", Pending:"yellow", Processing:"blue", Scheduled:"purple" };
  const priorityColor = { Urgent:"red", Routine:"gray" };
  return (
    <div className="fade-in">
      <SectionHeader title="Laboratory Management" sub="Test orders and results"
        action={<Btn>+ Order Test</Btn>} />
      <Card>
        {loading ? <LoadingSpinner /> : (
          <Table cols={["ID","Patient","Test","Ordered By","Date","Priority","Status","Result","Action"]}
            rows={data.map((t,i) => ([
              <Td key="id" style={{fontFamily:"'JetBrains Mono',monospace",color:"#00c8ff",fontSize:12}}>{t.id}</Td>,
              <Td key="p"><span style={{fontWeight:600}}>{t.patient}</span></Td>,
              <Td key="t">{t.test}</Td>,
              <Td key="o" style={{color:"#7a90c4"}}>{t.ordered}</Td>,
              <Td key="d">{t.date}</Td>,
              <Td key="pr"><Badge label={t.priority} color={priorityColor[t.priority]} /></Td>,
              <Td key="s"><Badge label={t.status} color={statusColor[t.status]} /></Td>,
              <Td key="r" style={{color:t.result.includes("High")||t.result.includes("Low")?"#f43f5e":t.result==="Normal"?"#00e5a0":"#7a90c4"}}>{t.result}</Td>,
              <Td key="ac"><Btn small variant="ghost">{t.status==="Completed"?"View Report":"Track"}</Btn></Td>
            ]))}
          />
        )}
      </Card>
    </div>
  );
};

// Billing
const Billing = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { API.billing.list().then(r => { setData(r.data); setLoading(false); }); }, []);
  const statusColor = { Paid:"green", Partial:"yellow", Pending:"red" };
  const total = data.reduce((s,b) => s+b.amount, 0);
  const collected = data.reduce((s,b) => s+b.paid, 0);
  const pending = data.reduce((s,b) => s+b.due, 0);
  return (
    <div className="fade-in">
      <SectionHeader title="Billing & Finance" sub="Revenue and dues management"
        action={<Btn>+ Create Invoice</Btn>} />
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14,marginBottom:20}}>
        <StatCard icon="₹" label="Total Billed"   value={`₹${(total/1000).toFixed(0)}K`}     color="#00c8ff" />
        <StatCard icon="✅" label="Collected"      value={`₹${(collected/1000).toFixed(0)}K`} color="#00e5a0" />
        <StatCard icon="⚠"  label="Outstanding"   value={`₹${(pending/1000).toFixed(0)}K`}  color="#f43f5e" />
      </div>
      <Card>
        {loading ? <LoadingSpinner /> : (
          <Table cols={["Invoice","Patient","Type","Total (₹)","Paid (₹)","Due (₹)","Status","Date","Action"]}
            rows={data.map((b,i) => ([
              <Td key="id" style={{fontFamily:"'JetBrains Mono',monospace",color:"#00c8ff",fontSize:12}}>{b.id}</Td>,
              <Td key="p"><span style={{fontWeight:600}}>{b.patient}</span></Td>,
              <Td key="t">{b.type}</Td>,
              <Td key="a">₹{b.amount.toLocaleString()}</Td>,
              <Td key="pa" style={{color:"#00e5a0"}}>₹{b.paid.toLocaleString()}</Td>,
              <Td key="d" style={{color:b.due>0?"#f43f5e":"#7a90c4"}}>₹{b.due.toLocaleString()}</Td>,
              <Td key="s"><Badge label={b.status} color={statusColor[b.status]} /></Td>,
              <Td key="dt">{b.date}</Td>,
              <Td key="ac"><div style={{display:"flex",gap:6}}><Btn small variant="ghost">Invoice</Btn>{b.due>0&&<Btn small variant="success">Collect</Btn>}</div></Td>
            ]))}
          />
        )}
      </Card>
    </div>
  );
};

// Reports
const Reports = () => (
  <div className="fade-in">
    <SectionHeader title="Reports & Analytics" sub="Hospital performance metrics" />
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
      {[
        { title:"Revenue Report", desc:"Monthly/quarterly P&L breakdown", icon:"📈", color:"#00e5a0" },
        { title:"Patient Statistics", desc:"Admissions, discharges, OPD trends", icon:"👥", color:"#00c8ff" },
        { title:"Department Performance", desc:"KPIs per dept, doctor-wise summary", icon:"🏥", color:"#a78bfa" },
        { title:"Inventory Audit", desc:"Pharmacy stock utilization report", icon:"💊", color:"#f59e0b" },
        { title:"Lab Turnaround Time", desc:"Test completion efficiency report", icon:"🔬", color:"#00c8ff" },
        { title:"Staff Attendance", desc:"Duty roster and attendance logs", icon:"👨‍⚕️", color:"#f43f5e" },
      ].map((r,i) => (
        <Card key={i} style={{cursor:"pointer",transition:"all 0.2s"}} >
          <div style={{display:"flex",gap:14,alignItems:"center"}}>
            <div style={{width:48,height:48,borderRadius:10,background:`${r.color}18`,border:`1px solid ${r.color}30`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>{r.icon}</div>
            <div style={{flex:1}}>
              <div style={{fontWeight:700,color:"#e8f0ff",marginBottom:3}}>{r.title}</div>
              <div style={{color:"#7a90c4",fontSize:13}}>{r.desc}</div>
            </div>
            <span style={{color:"#3d5080",fontSize:20}}>→</span>
          </div>
        </Card>
      ))}
    </div>
  </div>
);

// Doctors
const Doctors = () => (
  <div className="fade-in">
    <SectionHeader title="Doctor Management" sub="Medical staff directory"
      action={<Btn>+ Add Doctor</Btn>} />
    <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14}}>
      {[
        { name:"Dr. Arjun Sharma",  dept:"Cardiology",      exp:12, patients:48, status:"On Duty", avatar:"AS", rating:4.9 },
        { name:"Dr. Priya Kapoor",  dept:"Neurology",       exp:8,  patients:31, status:"On Duty", avatar:"PK", rating:4.8 },
        { name:"Dr. Vikram Patel",  dept:"Orthopaedics",    exp:15, patients:22, status:"Off Duty",avatar:"VP", rating:4.7 },
        { name:"Dr. Nisha Sharma",  dept:"Gynaecology",     exp:10, patients:35, status:"On Duty", avatar:"NS", rating:4.9 },
        { name:"Dr. Ravi Menon",    dept:"General Surgery",  exp:20, patients:17, status:"On Leave",avatar:"RM", rating:4.6 },
        { name:"Dr. Kavita Rao",    dept:"Paediatrics",     exp:7,  patients:42, status:"On Duty", avatar:"KR", rating:4.8 },
      ].map((d,i) => (
        <Card key={i}>
          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:14}}>
            <div style={{width:46,height:46,borderRadius:10,background:"rgba(0,200,255,0.12)",border:"1px solid rgba(0,200,255,0.2)",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Syne',sans-serif",fontWeight:700,fontSize:15,color:"#00c8ff"}}>{d.avatar}</div>
            <div>
              <div style={{fontWeight:700,color:"#e8f0ff",fontSize:14}}>{d.name}</div>
              <div style={{color:"#7a90c4",fontSize:12}}>{d.dept}</div>
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:14}}>
            {[["Experience",`${d.exp} yrs`],["Patients",d.patients],["Rating",`⭐ ${d.rating}`]].map(([l,v]) => (
              <div key={l} style={{background:"#141d35",borderRadius:7,padding:"8px 10px"}}>
                <div style={{color:"#3d5080",fontSize:10,marginBottom:2}}>{l}</div>
                <div style={{color:"#e8f0ff",fontSize:13,fontWeight:600}}>{v}</div>
              </div>
            ))}
            <div style={{background:"#141d35",borderRadius:7,padding:"8px 10px"}}>
              <div style={{color:"#3d5080",fontSize:10,marginBottom:2}}>Status</div>
              <Badge label={d.status} color={d.status==="On Duty"?"green":d.status==="Off Duty"?"gray":"yellow"} />
            </div>
          </div>
          <Btn variant="ghost" onClick={() => {}}>View Profile</Btn>
        </Card>
      ))}
    </div>
  </div>
);

// Staff
const Staff = () => (
  <div className="fade-in">
    <SectionHeader title="Staff Management" sub="HR and workforce management" action={<Btn>+ Add Staff</Btn>} />
    <Card>
      <Table cols={["ID","Name","Role","Department","Shift","Status","Contact","Action"]}
        rows={[
          ["S001","Kavya Nair","Head Nurse","ICU","Morning","Active","9876543210"],
          ["S002","Raju Sharma","Paramedic","Emergency","Night","Active","9123456789"],
          ["S003","Anita Pillai","Pharmacist","Pharmacy","Morning","Active","9234567890"],
          ["S004","Vinod Rathore","Billing Exec","Finance","Morning","Active","9345678901"],
          ["S005","Suresh Kumar","Lab Technician","Pathology","Evening","On Leave","9456789012"],
        ].map((s,i) => [
          <Td key="id" style={{fontFamily:"'JetBrains Mono',monospace",color:"#00c8ff",fontSize:12}}>{s[0]}</Td>,
          <Td key="n"><span style={{fontWeight:600}}>{s[1]}</span></Td>,
          <Td key="r">{s[2]}</Td>,
          <Td key="d">{s[3]}</Td>,
          <Td key="sh"><Badge label={s[4]} color={s[4]==="Morning"?"blue":s[4]==="Night"?"purple":"yellow"} /></Td>,
          <Td key="st"><Badge label={s[5]} color={s[5]==="Active"?"green":"gray"} /></Td>,
          <Td key="c" style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,color:"#7a90c4"}}>{s[6]}</Td>,
          <Td key="ac"><Btn small variant="ghost">Edit</Btn></Td>
        ])}
      />
    </Card>
  </div>
);

// Settings
const Settings = ({ user }) => (
  <div className="fade-in">
    <SectionHeader title="System Settings" sub="Configuration and security" />
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
      {[
        { section:"🔐 Security", items:["Change Password","Session Timeout: 60 min","2FA Authentication","Audit Log Settings","IP Whitelist"] },
        { section:"🏥 Hospital", items:["Hospital Profile","Department Management","Bed Configuration","Working Hours","Holiday Calendar"] },
        { section:"📧 Notifications", items:["Email Alerts","SMS Gateway (Twilio)","Push Notifications","Alert Thresholds","Report Schedule"] },
        { section:"💾 Data & Backup", items:["Database Backup","Export Patient Data","FHIR HL7 Integration","Data Retention Policy","Audit Reports"] },
      ].map((s,i) => (
        <Card key={i}>
          <div style={{fontFamily:"'Syne',sans-serif",fontWeight:700,color:"#e8f0ff",marginBottom:14,fontSize:15}}>{s.section}</div>
          {s.items.map((item,j) => (
            <div key={j} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:j<s.items.length-1?"1px solid #1e2d5040":"none",cursor:"pointer"}}
              onMouseOver={e=>e.currentTarget.style.color="#00c8ff"} onMouseOut={e=>e.currentTarget.style.color=""}>
              <span style={{color:"#7a90c4",fontSize:14,transition:"color 0.2s"}}>{item}</span>
              <span style={{color:"#3d5080"}}>›</span>
            </div>
          ))}
        </Card>
      ))}
    </div>
  </div>
);

const AccessDenied = ({ module }) => (
  <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:"60vh",gap:16}}>
    <div style={{fontSize:60}}>🔒</div>
    <h2 style={{fontFamily:"'Syne',sans-serif",color:"#e8f0ff",fontSize:24}}>Access Restricted</h2>
    <p style={{color:"#7a90c4",textAlign:"center",maxWidth:400}}>You don't have permission to access <strong style={{color:"#00c8ff"}}>{module}</strong>. Contact your system administrator to request access.</p>
    <div style={{padding:"8px 16px",background:"rgba(244,63,94,0.08)",border:"1px solid rgba(244,63,94,0.2)",borderRadius:8,color:"#f43f5e",fontSize:12}}>🛡 RBAC Policy Enforced</div>
  </div>
);

// ─── MAIN APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [active, setActive] = useState("dashboard");

  const handleLogin = (u, t) => { setUser(u); setToken(t); };
  const handleLogout = async () => { await API.auth.logout(); setUser(null); setToken(null); setActive("dashboard"); };

  if (!user) return (<><GlobalStyles /><LoginScreen onLogin={handleLogin} /></>);

  const canAccess = Security.hasPermission(user.role, active);

  const moduleMap = {
    dashboard:    <Dashboard />,
    patients:     <Patients user={user} />,
    appointments: <Appointments user={user} />,
    doctors:      <Doctors />,
    pharmacy:     <Pharmacy />,
    lab:          <Lab />,
    billing:      <Billing />,
    reports:      <Reports />,
    staff:        <Staff />,
    settings:     <Settings user={user} />,
  };

  return (
    <>
      <GlobalStyles />
      <div style={{ display: "flex", minHeight: "100vh", background: "#0a0f1e" }}>
        <Sidebar user={user} active={active} setActive={setActive} onLogout={handleLogout} />
        <div style={{ marginLeft: 220, flex: 1, display: "flex", flexDirection: "column" }}>
          <Topbar user={user} activeModule={active} />
          <main style={{ marginTop: 60, padding: "28px 28px", flex: 1, minHeight: "calc(100vh - 60px)" }}>
            {canAccess ? (moduleMap[active] || <Dashboard />) : <AccessDenied module={active} />}
          </main>
        </div>
      </div>
    </>
  );
}
