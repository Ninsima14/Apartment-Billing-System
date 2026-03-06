import { useState } from 'react'
import { DEMO_USERS } from '../constants/permissions'

// ─────────────────────────────────────────────────────────────────────
//  LoginScreen.jsx
//
//  Currently uses hardcoded DEMO_USERS for authentication.
//  To switch to Supabase Auth, replace the handleLogin function with:
//
//    import { signIn } from '../lib/supabase'
//    const user = await signIn(email, password)
//    onLogin(user)
// ─────────────────────────────────────────────────────────────────────

export default function LoginScreen({ onLogin }) {
  const [email,    setEmail]    = useState("")
  const [password, setPassword] = useState("")
  const [error,    setError]    = useState("")
  const [loading,  setLoading]  = useState(false)

  const handleLogin = () => {
    setError("")
    setLoading(true)
    setTimeout(() => {
      const user = DEMO_USERS.find(u => u.email === email.trim() && u.password === password)
      if (user) { onLogin(user) }
      else { setError("Invalid email or password. Please try again.") }
      setLoading(false)
    }, 600)
  }

  const fillDemo = (role) => {
    const u = DEMO_USERS.find(u => u.role === role)
    setEmail(u.email)
    setPassword(u.password)
    setError("")
  }

  return (
    <div style={{
      minHeight: "100vh", background: "#0A2F1F",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'IBM Plex Sans', sans-serif",
    }}>
      {/* Decorative background lines */}
      <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {[...Array(6)].map((_, i) => (
          <div key={i} style={{
            position: "absolute", left: `${i * 20 - 10}%`, top: "-20%",
            width: 1, height: "140%",
            background: "rgba(212,168,67,0.06)",
            transform: `rotate(${-15 + i * 3}deg)`,
          }} />
        ))}
      </div>

      <div className="fade-up" style={{
        background: "white", borderRadius: 20, padding: "48px 44px",
        width: 420, maxWidth: "92vw",
        boxShadow: "0 32px 80px rgba(0,0,0,0.35)",
        position: "relative", zIndex: 1,
      }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 14, background: "#0A2F1F",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 16px", fontSize: 22,
          }}>
            🏢
          </div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, color: "#0A2F1F", fontWeight: 700 }}>
            Jengo
          </div>
          <div style={{ fontSize: 12, color: "#9CA3AF", letterSpacing: 1.2, textTransform: "uppercase", marginTop: 3 }}>
            Billing Manager
          </div>
        </div>

        {/* Form */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email" value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="your@email.com"
              onKeyDown={e => e.key === "Enter" && handleLogin()}
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password" value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••••"
              onKeyDown={e => e.key === "Enter" && handleLogin()}
            />
          </div>

          {error && (
            <div style={{
              background: "#FEF2F2", border: "1px solid #FECACA",
              borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#DC2626",
            }}>
              {error}
            </div>
          )}

          <button
            className="btn btn-primary"
            onClick={handleLogin}
            style={{ padding: "12px", fontSize: 14, width: "100%", marginTop: 4, opacity: loading ? 0.7 : 1 }}
          >
            {loading ? "Signing in…" : "Sign In"}
          </button>
        </div>

        {/* Demo quick-fill */}
        <div style={{ marginTop: 28, paddingTop: 22, borderTop: "1px solid #F3F0EA" }}>
          <div style={{ fontSize: 11, color: "#9CA3AF", textAlign: "center", marginBottom: 12, textTransform: "uppercase", letterSpacing: 0.6 }}>
            Demo — Quick Fill
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => fillDemo("landlord")} style={{
              flex: 1, padding: "9px", borderRadius: 8,
              border: "1.5px solid #D4A843", background: "#FFFBEB",
              color: "#92400E", fontSize: 12, fontWeight: 600,
              cursor: "pointer", fontFamily: "'IBM Plex Sans', sans-serif",
            }}>
              👑 Landlord
            </button>
            <button onClick={() => fillDemo("caretaker")} style={{
              flex: 1, padding: "9px", borderRadius: 8,
              border: "1.5px solid #6EE7B7", background: "#F0FDF4",
              color: "#065F46", fontSize: 12, fontWeight: 600,
              cursor: "pointer", fontFamily: "'IBM Plex Sans', sans-serif",
            }}>
              🔑 Caretaker
            </button>
          </div>
          <div style={{ marginTop: 14, fontSize: 11, color: "#D1D5DB", textAlign: "center", lineHeight: 1.7 }}>
            Landlord: all 7 modules including Reports.<br />
            Caretaker: 6 modules — Reports is restricted.
          </div>
        </div>
      </div>
    </div>
  )
}
