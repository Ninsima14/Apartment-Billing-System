import { useState, useEffect } from 'react'
import LoginScreen from './auth/LoginScreen'
import Sidebar     from './components/Sidebar'
import Dashboard   from './pages/Dashboard'
import Units       from './pages/Units'
import Tenants     from './pages/Tenants'
import RentBilling from './pages/RentBilling'
import WaterBilling from './pages/WaterBilling'
import SMS         from './pages/SMS'
import Reports     from './pages/Reports'
import { ROLE_PERMISSIONS } from './constants/permissions'
import {
  fetchUnits, fetchTenants, fetchRentPayments, fetchWaterReadings
} from './lib/supabase'

export default function App() {
  // ── Auth ────────────────────────────────────────────────────────────
  const [user, setUser] = useState(null)

  const handleLogin  = (u) => { setUser(u); setActive("dashboard") }
  const handleLogout = () => { setUser(null) }

  // ── Navigation ───────────────────────────────────────────────────────
  const [active, setActive] = useState("dashboard")

  // ── App State (loaded from Supabase) ──────────────────────────────────
  const [units,        setUnits]        = useState([])
  const [tenants,      setTenants]      = useState([])
  const [rentPayments, setRentPayments] = useState([])
  const [water,        setWater]        = useState([])
  const [loading,      setLoading]      = useState(true)

  // ── Fetch data from Supabase on mount ────────────────────────────────
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        const [unitsData, tenantsData, rentData, waterData] = await Promise.all([
          fetchUnits(),
          fetchTenants(),
          fetchRentPayments('', ''),  // fetch all if no month/year filter
          fetchWaterReadings('', ''), // fetch all if no month/year filter
        ])
        setUnits(unitsData || [])
        setTenants(tenantsData || [])
        setRentPayments(rentData || [])
        setWater(waterData || [])
      } catch (error) {
        console.error('Error loading data from Supabase:', error)
        // Fall back silently — users can still use the app
      } finally {
        setLoading(false)
      }
    }

    if (user) loadData()
  }, [user])

  // ── Show login if not authenticated ──────────────────────────────────
  if (!user) return <LoginScreen onLogin={handleLogin} />

  // ── Guard active page against role permissions ────────────────────────
  const allowed    = ROLE_PERMISSIONS[user.role].nav
  const safeActive = allowed.includes(active) ? active : "dashboard"

  const sharedProps = {
    units, setUnits,
    tenants, setTenants,
    rentPayments, setRentPayments,
    water, setWater,
    user,
  }

  const views = {
    dashboard: <Dashboard {...sharedProps} />,
    units:     <Units     {...sharedProps} />,
    tenants:   <Tenants   {...sharedProps} />,
    rent:      <RentBilling  {...sharedProps} />,
    water:     <WaterBilling {...sharedProps} />,
    sms:       <SMS       {...sharedProps} />,
    reports:   <Reports   {...sharedProps} />,
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#F4F1EB", flexWrap: "wrap" }}>
      <Sidebar
        active={safeActive}
        setActive={setActive}
        user={user}
        onLogout={handleLogout}
      />
      <main style={{
        flex: 1,
        padding: "36px 40px",
        overflowY: "auto",
        minWidth: 0,
        width: "100%",
        position: "relative",
        zIndex: 1,
      }}>
        {loading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "400px" }}>
            <p style={{ color: "#6B7280", fontSize: 16 }}>Loading data…</p>
          </div>
        ) : (
          views[safeActive]
        )}
      </main>
      <style>{`
        @media (max-width: 1024px) {
          main {
            padding: 28px 30px;
          }
        }
        @media (max-width: 768px) {
          main {
            padding: 20px 20px;
            font-size: 14px;
          }
        }
        @media (max-width: 480px) {
          main {
            padding: 16px 16px;
          }
        }
      `}</style>
    </div>
  )
}
