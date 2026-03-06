import { useState } from 'react'
import TopBar from '../components/TopBar'
import Modal  from '../components/Modal'
import { insertUnit } from '../lib/supabase'

const ksh = n => `KSh ${Number(n).toLocaleString()}`

export default function Units({ units, setUnits, tenants }) {
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ number: "", floor: "", type: "1 Bedroom", rent: "" })
  const [saving, setSaving] = useState(false)

  const addUnit = async () => {
    if (!form.number || !form.rent) return
    try {
      setSaving(true)
      const newUnit = {
        number: form.number,
        floor: form.floor,
        type: form.type,
        rent: Number(form.rent),
        status: 'vacant'
      }
      const savedUnit = await insertUnit(newUnit)
      setUnits(prev => [...prev, savedUnit])
      setForm({ number: "", floor: "", type: "1 Bedroom", rent: "" })
      setShowModal(false)
    } catch (error) {
      console.error('Error adding unit:', error.message || error)
      alert(`Failed to save unit: ${error.message || 'Unknown error'}. Please try again.`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fade-up">
      <TopBar
        title="Units"
        subtitle={`${units.length} total · ${units.filter(u => u.status === "occupied").length} occupied · ${units.filter(u => u.status === "vacant").length} vacant`}
        action={<button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Unit</button>}
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px,1fr))", gap: 16 }}>
        {units.map(u => {
          const tenant = tenants.find(t => t.unit_id === u.id)
          return (
            <div key={u.id} className="card card-hover" style={{ borderTop: `4px solid ${u.status === "occupied" ? "#059669" : "#D97706"}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: "#0A2F1F", fontWeight: 700 }}>
                  Unit {u.number}
                </div>
                <span className={`badge badge-${u.status === "occupied" ? "green" : "yellow"}`}>
                  {u.status}
                </span>
              </div>
              <div style={{ marginTop: 10, fontSize: 13, color: "#6B7280" }}>{u.floor} Floor · {u.type}</div>
              <div style={{ marginTop: 12, fontWeight: 700, color: "#0A2F1F", fontSize: 16 }}>
                {ksh(u.rent)}
                <span style={{ fontWeight: 400, color: "#9CA3AF", fontSize: 12 }}>/mo</span>
              </div>
              {tenant && (
                <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #F3F0EA", fontSize: 12 }}>
                  <div style={{ fontWeight: 600, color: "#374151" }}>{tenant.name}</div>
                  <div style={{ color: "#9CA3AF" }}>{tenant.phone}</div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {showModal && (
        <Modal title="Add New Unit" onClose={() => setShowModal(false)}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="unit-number">Unit Number</label>
              <input id="unit-number" name="number" value={form.number} onChange={e => setForm(p => ({ ...p, number: e.target.value }))} placeholder="e.g. A4" />
            </div>
            <div className="form-group">
              <label htmlFor="unit-floor">Floor</label>
              <input id="unit-floor" name="floor" value={form.floor} onChange={e => setForm(p => ({ ...p, floor: e.target.value }))} placeholder="e.g. Ground" />
            </div>
            <div className="form-group">
              <label htmlFor="unit-type">Type</label>
              <select id="unit-type" name="type" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
                {["Bedsitter", "1 Bedroom", "2 Bedroom", "3 Bedroom"].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="unit-rent">Monthly Rent (KSh)</label>
              <input id="unit-rent" name="rent" type="number" value={form.rent} onChange={e => setForm(p => ({ ...p, rent: e.target.value }))} placeholder="12000" />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
            <button className="btn btn-primary" onClick={addUnit} disabled={saving}>
              {saving ? "Saving…" : "Save Unit"}
            </button>
            <button className="btn btn-secondary" onClick={() => setShowModal(false)} disabled={saving}>Cancel</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
