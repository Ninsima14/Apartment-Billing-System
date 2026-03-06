import TopBar from '../components/TopBar'
import { CURRENT_MONTH, CURRENT_YEAR } from '../data/mockData'

const ksh = n => `KSh ${Number(n).toLocaleString()}`

function StatCard({ label, value, sub, accentColor }) {
  return (
    <div className="card card-hover" style={{ borderLeft: `4px solid ${accentColor}` }}>
      <div style={{ fontSize: 12, color: "#9CA3AF", fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 8 }}>
        {label}
      </div>
      <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, color: "#0A2F1F", fontWeight: 700 }}>
        {value}
      </div>
      {sub && <div style={{ fontSize: 12, color: "#6B7280", marginTop: 5 }}>{sub}</div>}
    </div>
  )
}

export default function Dashboard({ units, tenants, rentPayments }) {
  const occupied  = units.filter(u => u.status === "occupied")
  const vacant    = units.filter(u => u.status === "vacant")
  const totalRent = occupied.reduce((a, u) => a + u.rent, 0)

  const monthPayments = rentPayments.filter(p => p.month === CURRENT_MONTH && p.year === CURRENT_YEAR)
  const collected     = monthPayments.filter(p => p.status === "paid").reduce((a, p) => a + p.amount, 0)
  const partialCount  = monthPayments.filter(p => p.status === "partial").length
  const unpaidCount   = tenants.length - monthPayments.filter(p => ["paid","partial"].includes(p.status)).length
  const pct           = Math.round((occupied.length / units.length) * 100)

  const recent = [...rentPayments].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5)

  return (
    <div className="fade-up">
      <TopBar
        title={`Good morning 👋`}
        subtitle={`${CURRENT_MONTH} ${CURRENT_YEAR} — Here's your apartment overview`}
      />

      {/* Stat row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 }}>
        <StatCard label="Occupancy"      value={`${pct}%`}     sub={`${occupied.length} occupied · ${vacant.length} vacant`} accentColor="#D4A843" />
        <StatCard label="Expected Rent"  value={ksh(totalRent)} sub={`${CURRENT_MONTH} total`}                               accentColor="#0A2F1F" />
        <StatCard label="Collected"      value={ksh(collected)} sub={`${Math.round(collected / totalRent * 100)}% of expected`} accentColor="#059669" />
        <StatCard label="Outstanding"    value={unpaidCount + partialCount} sub={`${unpaidCount} unpaid · ${partialCount} partial`} accentColor="#DC2626" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Unit grid */}
        <div className="card">
          <div style={{ fontWeight: 600, color: "#0A2F1F", marginBottom: 18, fontSize: 14 }}>Unit Occupancy</div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {units.map(u => (
              <div key={u.id} style={{
                width: 56, height: 56, borderRadius: 10,
                display: "flex", alignItems: "center", justifyContent: "center",
                flexDirection: "column", fontSize: 11, fontWeight: 700,
                background: u.status === "occupied" ? "#D1FAE5" : "#FEF3C7",
                color:      u.status === "occupied" ? "#065F46"  : "#92400E",
                border:    `2px solid ${u.status === "occupied" ? "#6EE7B7" : "#FDE68A"}`,
              }}>
                <span style={{ fontSize: 13 }}>{u.number}</span>
                <span style={{ fontSize: 9, fontWeight: 400, marginTop: 1 }}>
                  {u.status === "occupied" ? "OCC" : "VAC"}
                </span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 16, marginTop: 16, fontSize: 12, color: "#6B7280" }}>
            <span>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#6EE7B7", display: "inline-block", marginRight: 5 }} />
              Occupied ({occupied.length})
            </span>
            <span>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#FDE68A", display: "inline-block", marginRight: 5 }} />
              Vacant ({vacant.length})
            </span>
          </div>
        </div>

        {/* Recent payments */}
        <div className="card">
          <div style={{ fontWeight: 600, color: "#0A2F1F", marginBottom: 16, fontSize: 14 }}>Recent Payments</div>
          {recent.map(p => {
            const tenant = tenants.find(t => t.id === p.tenantId)
            const unit   = units.find(u => u.tenantId === p.tenantId)
            return (
              <div key={p.id} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "10px 0", borderBottom: "1px solid #F3F0EA",
              }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#1A1A1A" }}>{tenant?.name}</div>
                  <div style={{ fontSize: 11, color: "#9CA3AF" }}>Unit {unit?.number} · {p.month}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#059669" }}>{ksh(p.amount)}</div>
                  <span className={`badge badge-${p.status === "paid" ? "green" : p.status === "partial" ? "yellow" : "red"}`}>
                    {p.status}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
