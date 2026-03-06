import { useState } from 'react'
import TopBar from '../components/TopBar'
import Modal  from '../components/Modal'
import { ROLE_PERMISSIONS } from '../constants/permissions'
import { insertTenant, updateUnit, deleteTenant } from '../lib/supabase'

export default function Tenants({ tenants, setTenants, units, setUnits, user }) {
  const perms = ROLE_PERMISSIONS[user.role]

  const [showModal, setShowModal] = useState(false)
  const [search,    setSearch]    = useState("")
  const [form, setForm] = useState({ name: "", phone: "", idNumber: "", email: "", unitId: "", moveIn: "" })
  const [saving, setSaving] = useState(false)

  const vacantUnits = units.filter(u => u.status === "vacant")

  const addTenant = async () => {
    if (!form.name || !form.phone || !form.unitId) return
    try {
      setSaving(true)
      const tenantData = { 
        name: form.name, 
        phone: form.phone, 
        id_number: form.idNumber, 
        email: form.email, 
        unit_id: Number(form.unitId),
        move_in_date: form.moveIn
      }
      const newTenant = await insertTenant(tenantData)
      
      // Update unit to occupied
      const targetUnit = units.find(u => u.id === Number(form.unitId))
      if (targetUnit) {
        await updateUnit(targetUnit.id, { status: "occupied" })
      }
      
      setTenants(prev => [...prev, newTenant])
      setUnits(prev => prev.map(u =>
        u.id === Number(form.unitId) ? { ...u, status: "occupied" } : u
      ))
      setForm({ name: "", phone: "", idNumber: "", email: "", unitId: "", moveIn: "" })
      setShowModal(false)
    } catch (error) {
      console.error('Error adding tenant:', error)
      alert('Failed to save tenant. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const removeTenant = async (t) => {
    if (!window.confirm(`Remove ${t.name}? This will mark Unit ${units.find(u=>u.id===t.unit_id)?.number} as vacant.`)) return
    try {
      setSaving(true)
      await deleteTenant(t.id)
      
      // Update unit to vacant
      const targetUnit = units.find(u => u.id === t.unit_id)
      if (targetUnit) {
        await updateUnit(targetUnit.id, { status: "vacant" })
      }
      
      setTenants(prev => prev.filter(x => x.id !== t.id))
      setUnits(prev => prev.map(u => u.id === t.unit_id ? { ...u, status: "vacant" } : u))
    } catch (error) {
      console.error('Error removing tenant:', error)
      alert('Failed to remove tenant. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const filtered = tenants.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase()) || t.phone.includes(search)
  )

  return (
    <div className="fade-up">
      <TopBar
        title="Tenants"
        subtitle={`${tenants.length} active tenants`}
        action={
          <>
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search name or phone…"
              style={{ width: 220 }}
            />
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Tenant</button>
          </>
        }
      />

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Tenant</th>
              <th>Phone</th>
              <th>National ID</th>
              <th>Unit</th>
              <th>Move-in Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(t => {
              const unit = units.find(u => u.id === t.unit_id)
              return (
                <tr key={t.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: "#0A2F1F" }}>{t.name}</div>
                    <div style={{ fontSize: 11, color: "#9CA3AF" }}>{t.email || "—"}</div>
                  </td>
                  <td>{t.phone}</td>
                  <td style={{ fontFamily: "monospace", fontSize: 12 }}>{t.id_number || "—"}</td>
                  <td><span className="badge badge-blue">Unit {unit?.number}</span></td>
                  <td>{t.move_in_date || "—"}</td>
                  <td>
                    {perms.canDeleteTenant
                      ? <button className="btn btn-danger" onClick={() => removeTenant(t)}>Remove</button>
                      : <span style={{ fontSize: 12, color: "#9CA3AF" }}>—</span>
                    }
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        </div>
      </div>

      {showModal && (
        <Modal title="Add New Tenant" onClose={() => setShowModal(false)}>
          <div className="form-grid">
            <div className="form-group full">
              <label htmlFor="tenant-name">Full Name</label>
              <input id="tenant-name" name="name" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Grace Wanjiku" />
            </div>
            <div className="form-group">
              <label htmlFor="tenant-phone">Phone Number</label>
              <input id="tenant-phone" name="phone" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="07XX XXX XXX" />
            </div>
            <div className="form-group">
              <label htmlFor="tenant-id">National ID</label>
              <input id="tenant-id" name="idNumber" value={form.idNumber} onChange={e => setForm(p => ({ ...p, idNumber: e.target.value }))} placeholder="e.g. 28473910" />
            </div>
            <div className="form-group">
              <label htmlFor="tenant-email">Email (optional)</label>
              <input id="tenant-email" name="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="email@mail.com" />
            </div>
            <div className="form-group">
              <label htmlFor="tenant-unit">Assign Unit</label>
              <select id="tenant-unit" name="unitId" value={form.unitId} onChange={e => setForm(p => ({ ...p, unitId: e.target.value }))}>
                <option value="">Select vacant unit…</option>
                {vacantUnits.map(u => (
                  <option key={u.id} value={u.id}>
                    Unit {u.number} — {u.type} (KSh {u.rent.toLocaleString()}/mo)
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="tenant-movein">Move-in Date</label>
              <input id="tenant-movein" name="moveIn" type="date" value={form.moveIn} onChange={e => setForm(p => ({ ...p, moveIn: e.target.value }))} />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
            <button className="btn btn-primary" onClick={addTenant} disabled={saving}>
              {saving ? "Saving…" : "Add Tenant"}
            </button>
            <button className="btn btn-secondary" onClick={() => setShowModal(false)} disabled={saving}>Cancel</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
