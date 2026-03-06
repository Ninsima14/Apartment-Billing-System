import { useState } from 'react'
import TopBar from '../components/TopBar'
import { MONTHS, CURRENT_MONTH, CURRENT_YEAR } from '../data/mockData'

const ksh = n => `KSh ${Number(n).toLocaleString()}`

export default function Reports({ units, tenants, rentPayments, water }) {
  const [month, setMonth] = useState(CURRENT_MONTH)
  const [year,  setYear]  = useState(CURRENT_YEAR)

  const occupied       = units.filter(u => u.status === "occupied")
  const totalRent      = occupied.reduce((a, u) => a + u.rent, 0)
  const monthPayments  = rentPayments.filter(p => p.month === month && p.year === year)
  const collected      = monthPayments.reduce((a, p) => a + p.amount, 0)
  const monthWater     = water.filter(w => w.month === month && w.year === year)
  const waterRevenue   = monthWater.reduce((a, w) => a + (w.currReading - w.prevReading) * w.rate, 0)

  // Build last 6 months for collection bar chart
  const last6 = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(year, MONTHS.indexOf(month) - i, 1)
    last6.push({ month: MONTHS[d.getMonth()], year: d.getFullYear() })
  }

  const paymentMap = Object.fromEntries(monthPayments.map(p => [p.tenantId, p]))

  return (
    <div className="fade-up">
      <TopBar
        title="Reports"
        subtitle="Monthly financial summary"
        action={
          <>
            <select value={month} onChange={e => setMonth(e.target.value)} style={{ width: 130 }}>
              {MONTHS.map(m => <option key={m}>{m}</option>)}
            </select>
            <select value={year} onChange={e => setYear(Number(e.target.value))} style={{ width: 90 }}>
              {[2024, 2025, 2026].map(y => <option key={y}>{y}</option>)}
            </select>
          </>
        }
      />

      {/* Summary stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 24 }}>
        {[
          { label: "Expected Rent",  val: ksh(totalRent),               color: "#0A2F1F" },
          { label: "Rent Collected", val: ksh(collected),               color: "#059669" },
          { label: "Water Revenue",  val: ksh(waterRevenue),            color: "#0891B2" },
          { label: "Total Revenue",  val: ksh(collected + waterRevenue), color: "#D4A843" },
        ].map(s => (
          <div key={s.label} className="card" style={{ borderBottom: `3px solid ${s.color}` }}>
            <div style={{ fontSize: 11, color: "#9CA3AF", fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>
              {s.label}
            </div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: s.color, fontWeight: 700 }}>
              {s.val}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Per-tenant breakdown */}
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", fontWeight: 600, color: "#0A2F1F", fontSize: 14, borderBottom: "1px solid #F3F0EA" }}>
            Tenant Summary — {month} {year}
          </div>
          <table>
            <thead>
              <tr><th>Tenant</th><th>Unit</th><th>Rent</th><th>Paid</th><th>Status</th></tr>
            </thead>
            <tbody>
              {occupied.map(u => {
                const tenant  = tenants.find(t => t.id === u.tenantId)
                const payment = paymentMap[tenant?.id]
                return (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 600, fontSize: 12 }}>{tenant?.name}</td>
                    <td><span className="badge badge-blue" style={{ fontSize: 10 }}>Unit {u.number}</span></td>
                    <td style={{ fontSize: 12 }}>{ksh(u.rent)}</td>
                    <td style={{ fontSize: 12, color: "#059669" }}>{payment ? ksh(payment.amount) : "—"}</td>
                    <td>
                      <span className={`badge badge-${!payment ? "red" : payment.status === "paid" ? "green" : "yellow"}`} style={{ fontSize: 10 }}>
                        {!payment ? "unpaid" : payment.status}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Collection rate bar chart */}
        <div className="card">
          <div style={{ fontWeight: 600, color: "#0A2F1F", marginBottom: 20, fontSize: 14 }}>
            Collection Rate — Last 6 Months
          </div>
          {last6.map(({ month: m, year: y }) => {
            const payments = rentPayments.filter(p => p.month === m && p.year === y)
            const col      = payments.reduce((a, p) => a + p.amount, 0)
            const exp      = occupied.reduce((a, u) => a + u.rent, 0)
            const pct      = exp > 0 ? Math.min(100, Math.round(col / exp * 100)) : 0
            const barColor = pct >= 90 ? "#059669" : pct >= 60 ? "#D97706" : "#DC2626"

            return (
              <div key={`${m}-${y}`} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 5 }}>
                  <span style={{ fontWeight: 600, color: "#374151" }}>{m} {y}</span>
                  <span style={{ color: barColor, fontWeight: 600 }}>{pct}%</span>
                </div>
                <div style={{ height: 8, background: "#F3F0EA", borderRadius: 4 }}>
                  <div style={{
                    height: "100%", width: `${pct}%`,
                    background: barColor, borderRadius: 4,
                    transition: "width 0.6s ease",
                  }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
