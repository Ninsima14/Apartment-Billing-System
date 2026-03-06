import { useState } from 'react'
import TopBar from '../components/TopBar'
import Modal  from '../components/Modal'
import { MONTHS, CURRENT_MONTH, CURRENT_YEAR } from '../data/mockData'
import { insertRentPayment } from '../lib/supabase'

const ksh = n => `KSh ${Number(n).toLocaleString()}`

export default function RentBilling({ units, tenants, rentPayments, setRentPayments }) {
  const [month, setMonth] = useState(CURRENT_MONTH)
  const [year,  setYear]  = useState(CURRENT_YEAR)
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  // mpesaRef field is retained for future Daraja integration but not used currently
  const [form, setForm] = useState({ tenantId: "", amount: "", mpesaRef: "", date: "" })

  const occupiedTenants = tenants.filter(t => units.find(u => u.id === t.unit_id && u.status === "occupied"))
  const monthPayments   = rentPayments.filter(p => p.month === month && p.year === year)
  const paymentMap      = Object.fromEntries(monthPayments.map(p => [p.tenant_id, p]))

  const addPayment = async () => {
    if (!form.tenantId || !form.amount) return
    try {
      setSaving(true)
      const unit     = units.find(u => u.id === t.unit_id)
      const expected = unit?.rent || 0
      const paid     = Number(form.amount)
      const status   = paid >= expected ? "paid" : "partial"

      const paymentData = {
        tenant_id: Number(form.tenantId),
        month, year,
        amount: paid,
        date: form.date || new Date().toISOString().slice(0, 10),
        status,
      }
      const savedPayment = await insertRentPayment(paymentData)
      
      setRentPayments(prev => [...prev, savedPayment])
      setForm({ tenantId: "", amount: "", mpesaRef: "", date: "" })
      setShowModal(false)
    } catch (error) {
      console.error('Error adding payment:', error)
      alert('Failed to save payment. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const totalExpected = occupiedTenants.reduce((a, t) => {
    const u = units.find(u => u.id === t.unit_id)
    return a + (u?.rent || 0)
  }, 0)
  const totalCollected = monthPayments.reduce((a, p) => a + p.amount, 0)
  const fullyPaid      = monthPayments.filter(p => p.status === "paid").length

  // helper to create or update a payment as fully paid
  const markPaid = (tenantId, expectedAmount) => {
    setRentPayments(prev => {
      // if there's already a record for this month/year/tenant update it
      const existing = prev.find(p => p.tenant_id === tenantId && p.month === month && p.year === year)
      if (existing) {
        return prev.map(p => p === existing ? { ...p, amount: expectedAmount, status: "paid" } : p)
      }
      // otherwise add a new payment
      return [...prev, {
        id: Date.now(),
        tenant_id: tenantId,
        month,
        year,
        amount: expectedAmount,
        date: new Date().toISOString().slice(0, 10),
        status: "paid",
      }]
    })
  }

  // remove payment record to mark as unpaid
  const markUnpaid = tenantId => {
    setRentPayments(prev => prev.filter(p => !(p.tenant_id === tenantId && p.month === month && p.year === year)))
  }

  return (
    <div className="fade-up">
      <TopBar
        title="Rent Billing"
        subtitle="Record and track monthly rent payments"
        action={
          <>
            <select value={month} onChange={e => setMonth(e.target.value)} style={{ width: 130 }}>
              {MONTHS.map(m => <option key={m}>{m}</option>)}
            </select>
            <select value={year} onChange={e => setYear(Number(e.target.value))} style={{ width: 90 }}>
              {[2024, 2025, 2026].map(y => <option key={y}>{y}</option>)}
            </select>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Record Payment</button>
          </>
        }
      />

      {/* Summary cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 22 }}>
        {[
          { label: "Total Expected", value: ksh(totalExpected),  color: "#0A2F1F" },
          { label: "Collected",      value: ksh(totalCollected), color: "#059669" },
          { label: "Fully Paid",     value: `${fullyPaid} tenants`, color: "#D4A843" },
        ].map(s => (
          <div key={s.label} className="card" style={{ borderBottom: `3px solid ${s.color}` }}>
            <div style={{ fontSize: 11, color: "#9CA3AF", fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, color: s.color, fontWeight: 700 }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Payments table */}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Tenant</th><th>Unit</th><th>Expected</th><th>Paid</th>
              <th>Balance</th>
              {/* <th>M-PESA Ref</th>  mpesa not used for now */}
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {occupiedTenants.map(t => {
              const unit     = units.find(u => u.id === t.unit_id)
              const payment  = paymentMap[t.id]
              const expected = unit?.rent || 0
              const paid     = payment?.amount || 0
              const balance  = expected - paid

              return (
                <tr key={t.id}>
                  <td style={{ fontWeight: 600, color: "#0A2F1F" }}>{t.name}</td>
                  <td><span className="badge badge-blue">Unit {unit?.number}</span></td>
                  <td>{ksh(expected)}</td>
                  <td style={{ color: "#059669", fontWeight: 600 }}>{payment ? ksh(paid) : "—"}</td>
                  <td style={{ color: balance > 0 ? "#DC2626" : "#059669", fontWeight: 600 }}>
                    {balance > 0 ? ksh(balance) : "✓ Clear"}
                  </td>
                  {/* mpesa reference not shown until Daraja integration is re-enabled */}
                  {/* <td style={{ fontFamily: "monospace", fontSize: 12, color: "#6B7280" }}>{payment?.mpesaRef || "—"}</td> */}
                  <td>
                    <span className={`badge badge-${!payment ? "red" : payment.status === "paid" ? "green" : "yellow"}`}>
                      {!payment ? "unpaid" : payment.status}
                    </span>
                  </td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    <button
                      className="btn btn-xs btn-primary"
                      onClick={() => markPaid(t.id, expected)}
                    >
                      Paid
                    </button>
                    <button
                      className="btn btn-xs btn-secondary"
                      onClick={() => markUnpaid(t.id)}
                    >
                      Unpaid
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        </div>
      </div>

      {showModal && (
        <Modal title="Record Rent Payment" onClose={() => setShowModal(false)}>
          <div className="form-grid">
            <div className="form-group full">
              <label htmlFor="rent-tenant">Tenant</label>
              <select id="rent-tenant" name="tenantId" value={form.tenantId} onChange={e => setForm(p => ({ ...p, tenantId: e.target.value }))}>
                <option value="">Select tenant…</option>
                {occupiedTenants.map(t => {
                  const u = units.find(u => u.id === t.unit_id)
                  return <option key={t.id} value={t.id}>{t.name} — Unit {u?.number}</option>
                })}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="rent-amount">Amount Paid (KSh)</label>
              <input id="rent-amount" name="amount" type="number" value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} placeholder="12000" />
            </div>
            <div className="form-group">
              <label htmlFor="rent-mpesa">M-PESA Reference</label>
              {/* kept for future use; currently ignored */}
              <input id="rent-mpesa" name="mpesaRef" value={form.mpesaRef} onChange={e => setForm(p => ({ ...p, mpesaRef: e.target.value }))} placeholder="e.g. QHK32JKL9" />
            </div>
            <div className="form-group full">
              <label htmlFor="rent-date">Payment Date</label>
              <input id="rent-date" name="date" type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
            <button className="btn btn-primary" onClick={addPayment} disabled={saving}>
              {saving ? "Saving…" : "Save Payment"}
            </button>
            <button className="btn btn-secondary" onClick={() => setShowModal(false)} disabled={saving}>Cancel</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
