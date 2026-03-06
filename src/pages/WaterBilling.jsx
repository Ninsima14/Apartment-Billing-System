import { useState } from 'react'
import TopBar from '../components/TopBar'
import Modal  from '../components/Modal'
import { MONTHS, CURRENT_MONTH, CURRENT_YEAR } from '../data/mockData'
import { insertWaterReading } from '../lib/supabase'

const ksh = n => `KSh ${Number(n).toLocaleString()}`

export default function WaterBilling({ units, tenants, water, setWater }) {
  const [month, setMonth] = useState(CURRENT_MONTH)
  const [year,  setYear]  = useState(CURRENT_YEAR)
  const [rate,  setRate]  = useState(80)
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ unitId: "", amountPaid: "" })

  const occupiedUnits  = units.filter(u => u.status === "occupied")
  const monthReadings  = water.filter(w => w.month === month && w.year === year)
  const readingMap     = Object.fromEntries(monthReadings.map(w => [w.unit_id, w]))

  const addReading = async () => {
    if (!form.unitId || !form.amountPaid) return
    try {
      setSaving(true)
      const readingData = {
        unit_id: Number(form.unitId),
        month, year,
        amount_paid: Number(form.amountPaid),
        rate,
        status: "paid",
      }
      const savedReading = await insertWaterReading(readingData)
      setWater(prev => [...prev, savedReading])
      setForm({ unitId: "", amountPaid: "" })
      setShowModal(false)
    } catch (error) {
      console.error('Error adding water reading:', error)
      alert('Failed to save water reading. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const preview = form.amountPaid
    ? Number(form.amountPaid) / rate
    : null

  return (
    <div className="fade-up">
      <TopBar
        title="Water Billing"
        subtitle="Enter meter readings and auto-calculate bills"
        action={
          <>
            <select value={month} onChange={e => setMonth(e.target.value)} style={{ width: 130 }}>
              {MONTHS.map(m => <option key={m}>{m}</option>)}
            </select>
            <select value={year} onChange={e => setYear(Number(e.target.value))} style={{ width: 90 }}>
              {[2024, 2025, 2026].map(y => <option key={y}>{y}</option>)}
            </select>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Reading</button>
          </>
        }
      />

      {/* Rate banner */}
      <div className="alert-warning" style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
        <span style={{ fontWeight: 600 }}>💧 Rate per unit:</span>
        <span>KSh</span>
        <input
          type="number" value={rate}
          onChange={e => setRate(Number(e.target.value))}
          style={{ width: 80, background: "white" }}
        />
        <span style={{ fontSize: 12 }}>/ cubic metre</span>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Unit</th><th>Tenant</th>
              <th>Amount Paid</th><th>Units Used</th><th>Bill Amount</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {occupiedUnits.map(u => {
              const tenant  = tenants.find(t => t.unit_id === u.id)
              const reading = readingMap[u.id]
              const unitsUsed = reading ? (reading.amount_paid / rate) : null
              const bill    = reading ? reading.amount_paid : null

              return (
                <tr key={u.id}>
                  <td><span className="badge badge-blue">Unit {u.number}</span></td>
                  <td style={{ fontWeight: 600, color: "#0A2F1F" }}>{tenant?.name}</td>
                  <td style={{ fontFamily: "monospace" }}>{reading?.amount_paid ? ksh(reading.amount_paid) : "—"}</td>
                  <td style={{ fontFamily: "monospace", color: "#0A2F1F", fontWeight: 600 }}>
                    {unitsUsed !== null ? `${unitsUsed.toFixed(2)} m³` : "—"}
                  </td>
                  <td style={{ color: "#059669", fontWeight: 600 }}>
                    {bill !== null ? ksh(bill) : "—"}
                  </td>
                  <td>
                    <span className={`badge badge-${!reading ? "gray" : reading.status === "paid" ? "green" : "yellow"}`}>
                      {!reading ? "pending" : reading.status}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        </div>
      </div>

      {showModal && (
        <Modal title="Add Water Payment" onClose={() => setShowModal(false)}>
          <div className="form-grid">
            <div className="form-group full">
              <label htmlFor="water-unit">Unit</label>
              <select id="water-unit" name="unitId" value={form.unitId} onChange={e => setForm(p => ({ ...p, unitId: e.target.value }))}>
                <option value="">Select unit…</option>
                {occupiedUnits.map(u => {
                  const t = tenants.find(t => t.unit_id === u.id)
                  return <option key={u.id} value={u.id}>Unit {u.number} — {t?.name}</option>
                })}
              </select>
            </div>
            <div className="form-group full">
              <label htmlFor="water-amount">Amount Paid (KSh)</label>
              <input id="water-amount" name="amountPaid" type="number" value={form.amountPaid} onChange={e => setForm(p => ({ ...p, amountPaid: e.target.value }))} placeholder="e.g. 2400" />
            </div>

            {preview !== null && (
              <div className="form-group full">
                <div style={{ background: "#D1FAE5", padding: "10px 14px", borderRadius: 8, fontSize: 13, color: "#065F46" }}>
                  💧 <strong>{preview.toFixed(2)} m³</strong> used → Amount Paid: <strong>{ksh(Number(form.amountPaid))}</strong>
                </div>
              </div>
            )}
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
            <button className="btn btn-primary" onClick={addReading} disabled={saving}>
              {saving ? "Saving…" : "Save Payment"}
            </button>
            <button className="btn btn-secondary" onClick={() => setShowModal(false)} disabled={saving}>Cancel</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
