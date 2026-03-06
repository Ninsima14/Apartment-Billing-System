import { useState } from 'react'
import { ROLE_PERMISSIONS } from '../constants/permissions'

const ALL_NAV = [
  { id: "dashboard", label: "Dashboard",    icon: "⊞" },
  { id: "units",     label: "Units",         icon: "⬡" },
  { id: "tenants",   label: "Tenants",       icon: "◎" },
  { id: "rent",      label: "Rent Billing",  icon: "₂" },
  { id: "water",     label: "Water Billing", icon: "◈" },
  { id: "sms",       label: "SMS Reminders", icon: "◷" },
  { id: "reports",   label: "Reports",       icon: "⊟" },
]

export default function Sidebar({ active, setActive, user, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const perms      = ROLE_PERMISSIONS[user.role]
  const visibleNav = ALL_NAV.filter(n => perms.nav.includes(n.id))
  const lockedNav  = ALL_NAV.filter(n => !perms.nav.includes(n.id))

  return (
    <>
      {/* Mobile hamburger menu */}
      <div className="sidebar-mobile-header" style={{ position: "fixed", top: 0, left: 0, right: 0, background: "#0A2F1F", padding: "12px 16px", zIndex: 50, alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ color: "#D4A843", fontSize: 14, fontWeight: 700 }}>Jengo</div>
        <button onClick={() => setMobileOpen(!mobileOpen)} style={{ background: "none", border: "none", color: "#9BC4AE", fontSize: 24, cursor: "pointer" }}>
          {mobileOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile overlay */}
      <div
        className="sidebar-mobile-overlay"
        onClick={() => setMobileOpen(false)}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.5)",
          zIndex: 99,
        }}
      />

      {/* Sidebar */}
      <aside className={`sidebar-main ${mobileOpen ? 'open' : ''}`}>
        {/* Logo */}
        <div style={{ padding: "28px 24px 20px" }}>
          <div style={{ fontFamily: "'Playfair Display', serif", color: "#D4A843", fontSize: 17, fontWeight: 700, lineHeight: 1.2 }}>
            Jengo
            <br />
            <span style={{ fontSize: 11, fontWeight: 400, color: "#6CA882", letterSpacing: 1.2, textTransform: "uppercase" }}>
              Billing Manager
            </span>
          </div>
        </div>

        <div style={{ height: 1, background: "rgba(255,255,255,0.06)", margin: "0 20px 16px" }} />

        {/* Navigation */}
        <nav style={{ flex: 1, padding: "0 12px" }}>
          {visibleNav.map(n => (
            <button
              key={n.id}
              onClick={() => {
                setActive(n.id)
                setMobileOpen(false)
              }}
              style={{
                display: "flex", alignItems: "center", gap: 11, width: "100%",
                padding: "10px 12px", borderRadius: 9, border: "none", cursor: "pointer",
                marginBottom: 2, textAlign: "left", fontFamily: "'IBM Plex Sans', sans-serif",
                fontSize: 13, letterSpacing: 0.2,
                fontWeight: active === n.id ? 600 : 400,
                background: active === n.id ? "rgba(212,168,67,0.13)" : "transparent",
                color: active === n.id ? "#D4A843" : "#9BC4AE",
                transition: "all 0.15s",
              }}
            >
              <span style={{ fontSize: 15, opacity: 0.85 }}>{n.icon}</span>
              {n.label}
            </button>
          ))}

          {/* Locked items shown greyed-out for caretaker */}
          {lockedNav.map(n => (
            <div
              key={n.id}
              title="Only accessible by the Landlord"
              style={{
                display: "flex", alignItems: "center", gap: 11,
                padding: "10px 12px", borderRadius: 9, marginBottom: 2,
                color: "rgba(155,196,174,0.3)", fontSize: 13, cursor: "not-allowed", userSelect: "none",
              }}
            >
              <span style={{ fontSize: 15 }}>{n.icon}</span>
              {n.label}
              <span style={{
                marginLeft: "auto", fontSize: 10,
                background: "rgba(255,255,255,0.07)", padding: "2px 6px",
                borderRadius: 4, color: "rgba(255,255,255,0.25)",
              }}>
                Owner only
              </span>
            </div>
          ))}
        </nav>

        {/* User profile + logout */}
        <div style={{ padding: "16px 20px 24px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8, flexShrink: 0,
              background: user.role === "landlord" ? "rgba(212,168,67,0.2)" : "rgba(110,231,183,0.15)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15,
            }}>
              {user.role === "landlord" ? "👑" : "🔑"}
            </div>
            <div>
              <div style={{ fontSize: 12, color: "#C8E6D3", fontWeight: 600, lineHeight: 1.2 }}>
                {user.name.split(" ")[0]}
              </div>
              <div style={{
                fontSize: 10, fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase",
                color: user.role === "landlord" ? "#D4A843" : "#6EE7B7",
              }}>
                {user.role}
              </div>
            </div>
          </div>

          <button
            onClick={onLogout}
            style={{
              width: "100%", padding: "8px", borderRadius: 7,
              border: "1px solid rgba(255,255,255,0.1)",
              background: "transparent", color: "rgba(155,196,174,0.6)",
              fontSize: 12, fontFamily: "'IBM Plex Sans', sans-serif",
              cursor: "pointer", transition: "all 0.2s",
            }}
            onMouseEnter={e => {
              e.target.style.background = "rgba(220,38,38,0.15)"
              e.target.style.color = "#FCA5A5"
              e.target.style.borderColor = "rgba(220,38,38,0.3)"
            }}
            onMouseLeave={e => {
              e.target.style.background = "transparent"
              e.target.style.color = "rgba(155,196,174,0.6)"
              e.target.style.borderColor = "rgba(255,255,255,0.1)"
            }}
          >
            Sign Out
          </button>
        </div>
      </aside>

      <style>{`
        @media (max-width: 768px) {
          aside {
            position: fixed;
            left: 0;
            top: 52px;
            width: 100%;
            max-width: 280px;
            height: calc(100vh - 52px);
            z-index: 500;
            transform: translateX(-100%);
            transition: transform 0.3s ease;
          }
          aside.open {
            transform: translateX(0);
          }
        }
      `}</style>
    </>
  )
}
