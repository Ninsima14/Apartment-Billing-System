import { useState } from 'react'
import TopBar from '../components/TopBar'
import { CURRENT_MONTH } from '../data/mockData'

const ksh = n => `KSh ${Number(n).toLocaleString()}`

// ─────────────────────────────────────────────────────────────────────
//  SMS.jsx
//
//  Currently simulates sending. To send real SMS via Africa's Talking:
//  1. Sign up at https://africastalking.com
//  2. Add VITE_AT_USERNAME and VITE_AT_API_KEY to your .env
//  3. Create a backend endpoint (Node/Express) that calls the AT SDK
//     because the AT API key must not be exposed in the frontend.
//  4. Replace the setTimeout simulation below with a fetch() to your backend.
// ─────────────────────────────────────────────────────────────────────

export default function SMS({ tenants, units, rentPayments }) {
  const [sent,        setSent]        = useState([])
  const [selected,    setSelected]    = useState([])
  const [template,    setTemplate]    = useState(
    "Dear {name}, your rent for {month} is due. Please pay KSh {amount} to the apartment M-PESA Paybill. Thank you."
  )

  const paymentMap = Object.fromEntries(
    rentPayments.filter(p => p.month === CURRENT_MONTH).map(p => [p.tenantId, p])
  )

  const unpaidTenants = tenants.filter(t => {
    const unit = units.find(u => u.id === t.unitId && u.status === "occupied")
    if (!unit) return false
    const payment = paymentMap[t.id]
    return !payment || payment.status !== "paid"
  })

  const toggle    = (id) => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  const selectAll = () => setSelected(unpaidTenants.map(t => t.id))

  const sendSMS = () => {
    const time   = new Date().toLocaleTimeString()
    const newLog = selected.map(id => {
      const tenant  = tenants.find(t => t.id === id)
      const unit    = units.find(u => u.id === tenant.unitId)
      const payment = paymentMap[id]
      const balance = (unit?.rent || 0) - (payment?.amount || 0)
      const message = template
        .replace("{name}",   tenant.name.split(" ")[0])
        .replace("{month}",  CURRENT_MONTH)
        .replace("{amount}", balance.toLocaleString())

      return { id: Date.now() + id, to: tenant.name, phone: tenant.phone, message, time, status: "sent" }
    })

    setSent(prev => [...newLog, ...prev])
    setSelected([])
    alert(`✓ ${newLog.length} SMS sent via Africa's Talking`)
  }

  return (
    <div className="fade-up">
      <TopBar
        title="SMS Reminders"
        subtitle={`${unpaidTenants.length} tenants with outstanding balances in ${CURRENT_MONTH}`}
      />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Left: compose & select */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Template editor */}
          <div className="card">
            <div style={{ fontWeight: 600, color: "#0A2F1F", marginBottom: 12, fontSize: 14 }}>Message Template</div>
            <textarea value={template} onChange={e => setTemplate(e.target.value)} rows={4} style={{ resize: "vertical", lineHeight: 1.6 }} />
            <div style={{ fontSize: 11, color: "#9CA3AF", marginTop: 6 }}>
              Variables: {" "}
              {["{name}", "{month}", "{amount}"].map(v => (
                <code key={v} style={{ background: "#F3F0EA", padding: "1px 6px", borderRadius: 4, marginRight: 6 }}>{v}</code>
              ))}
            </div>
          </div>

          {/* Recipient selector */}
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ fontWeight: 600, color: "#0A2F1F", fontSize: 14 }}>Select Recipients</div>
              <button className="btn btn-secondary" onClick={selectAll} style={{ padding: "5px 12px", fontSize: 12 }}>
                Select All
              </button>
            </div>

            {unpaidTenants.length === 0 && (
              <div style={{ color: "#059669", fontSize: 13 }}>✓ All tenants have paid for {CURRENT_MONTH}!</div>
            )}

            {unpaidTenants.map(t => {
              const unit    = units.find(u => u.id === t.unitId)
              const payment = paymentMap[t.id]
              const balance = (unit?.rent || 0) - (payment?.amount || 0)
              const checked = selected.includes(t.id)

              return (
                <div key={t.id} onClick={() => toggle(t.id)} style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "10px 12px", borderRadius: 8, cursor: "pointer", marginBottom: 6,
                  background: checked ? "#D1FAE5" : "#FAF8F4",
                  border: `1.5px solid ${checked ? "#6EE7B7" : "#EDE9E0"}`,
                  transition: "all 0.15s",
                }}>
                  <div style={{
                    width: 18, height: 18, borderRadius: 4, flexShrink: 0,
                    border: `2px solid ${checked ? "#059669" : "#D1D5DB"}`,
                    background: checked ? "#059669" : "transparent",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    {checked && <span style={{ color: "white", fontSize: 12 }}>✓</span>}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13, color: "#0A2F1F" }}>{t.name}</div>
                    <div style={{ fontSize: 11, color: "#9CA3AF" }}>{t.phone} · Unit {unit?.number}</div>
                  </div>
                  <span className="badge badge-red">Owes {ksh(balance)}</span>
                </div>
              )
            })}

            {selected.length > 0 && (
              <button className="btn btn-primary" onClick={sendSMS}
                style={{ width: "100%", marginTop: 12, padding: "11px" }}>
                Send SMS to {selected.length} tenant{selected.length > 1 ? "s" : ""}
              </button>
            )}
          </div>
        </div>

        {/* Right: SMS log */}
        <div className="card">
          <div style={{ fontWeight: 600, color: "#0A2F1F", marginBottom: 16, fontSize: 14 }}>SMS Log</div>
          {sent.length === 0 && (
            <div style={{ fontSize: 13, color: "#9CA3AF" }}>No messages sent yet this session.</div>
          )}
          {sent.map(s => (
            <div key={s.id} style={{ padding: "12px 0", borderBottom: "1px solid #F3F0EA" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ fontWeight: 600, fontSize: 13, color: "#0A2F1F" }}>{s.to}</div>
                <span className="badge badge-green" style={{ fontSize: 10 }}>✓ Sent {s.time}</span>
              </div>
              <div style={{ fontSize: 11, color: "#9CA3AF", marginBottom: 5 }}>{s.phone}</div>
              <div style={{ fontSize: 12, color: "#374151", background: "#F8F6F1", padding: "8px 10px", borderRadius: 6, lineHeight: 1.5 }}>
                {s.message}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="alert-info" style={{ marginTop: 18 }}>
        📱 <strong>Requires:</strong> Africa's Talking API key and a backend endpoint.
        SMS cost ≈ KSh 1–2 per message. See <code>src/lib/supabase.js</code> comments for integration steps.
        <a href="https://africastalking.com" target="_blank" rel="noreferrer" style={{ color: "#1D4ED8", marginLeft: 8 }}>
          Create free account →
        </a>
      </div>
    </div>
  )
}
