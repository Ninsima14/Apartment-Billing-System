// ─────────────────────────────────────────────────────────────────────
//  mockData.js
//  All sample data used during development.
//  When you connect Supabase, fetch from the DB instead of importing this.
// ─────────────────────────────────────────────────────────────────────

export const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
]

export const CURRENT_MONTH = MONTHS[new Date().getMonth()]
export const CURRENT_YEAR  = new Date().getFullYear()

export const MOCK_UNITS = [
  { id: 1, number: "A1", floor: "Ground", type: "1 Bedroom", rent: 12000, status: "occupied", tenantId: 1 },
  { id: 2, number: "A2", floor: "Ground", type: "1 Bedroom", rent: 12000, status: "occupied", tenantId: 2 },
  { id: 3, number: "A3", floor: "Ground", type: "2 Bedroom", rent: 18000, status: "vacant",   tenantId: null },
  { id: 4, number: "B1", floor: "1st",    type: "1 Bedroom", rent: 13000, status: "occupied", tenantId: 3 },
  { id: 5, number: "B2", floor: "1st",    type: "2 Bedroom", rent: 19000, status: "occupied", tenantId: 4 },
  { id: 6, number: "B3", floor: "1st",    type: "Bedsitter", rent:  8000, status: "vacant",   tenantId: null },
  { id: 7, number: "C1", floor: "2nd",    type: "1 Bedroom", rent: 14000, status: "occupied", tenantId: 5 },
  { id: 8, number: "C2", floor: "2nd",    type: "2 Bedroom", rent: 20000, status: "occupied", tenantId: 6 },
]

export const MOCK_TENANTS = [
  { id: 1, name: "Grace Wanjiku",  phone: "0712345678", idNumber: "28473910", unitId: 1, moveIn: "2023-03-01", email: "grace@mail.com" },
  { id: 2, name: "Brian Otieno",   phone: "0723456789", idNumber: "31245678", unitId: 2, moveIn: "2022-11-15", email: "brian@mail.com" },
  { id: 3, name: "Fatuma Hassan",  phone: "0734567890", idNumber: "29876543", unitId: 4, moveIn: "2024-01-10", email: "" },
  { id: 4, name: "James Kamau",    phone: "0745678901", idNumber: "27654321", unitId: 5, moveIn: "2023-07-20", email: "james@mail.com" },
  { id: 5, name: "Amina Cherono",  phone: "0756789012", idNumber: "33219876", unitId: 7, moveIn: "2024-05-01", email: "" },
  { id: 6, name: "David Mwangi",   phone: "0767890123", idNumber: "25431098", unitId: 8, moveIn: "2022-06-01", email: "david@mail.com" },
]

export const MOCK_RENT_PAYMENTS = [
  { id: 1, tenantId: 1, month: "February", year: 2025, amount: 12000, mpesaRef: "QHK32JKL9", date: "2025-02-03", status: "paid" },
  { id: 2, tenantId: 2, month: "February", year: 2025, amount: 12000, mpesaRef: "RKL89MNP2", date: "2025-02-05", status: "paid" },
  { id: 3, tenantId: 3, month: "February", year: 2025, amount:  6500, mpesaRef: "SJK22XYZ1", date: "2025-02-10", status: "partial" },
  { id: 4, tenantId: 4, month: "February", year: 2025, amount: 19000, mpesaRef: "TKP44ABD3", date: "2025-02-02", status: "paid" },
  { id: 5, tenantId: 5, month: "February", year: 2025, amount: 14000, mpesaRef: "ULP67GHI8", date: "2025-02-08", status: "paid" },
]

export const MOCK_WATER = [
  { id: 1, unitId: 1, month: "February", year: 2025, prevReading: 142, currReading: 157, rate: 80, status: "billed" },
  { id: 2, unitId: 2, month: "February", year: 2025, prevReading: 88,  currReading:  99, rate: 80, status: "billed" },
  { id: 3, unitId: 4, month: "February", year: 2025, prevReading: 210, currReading: 228, rate: 80, status: "paid"   },
  { id: 4, unitId: 5, month: "February", year: 2025, prevReading: 67,  currReading:  74, rate: 80, status: "billed" },
]
