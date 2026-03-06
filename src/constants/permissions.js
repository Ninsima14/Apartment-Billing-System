// ─────────────────────────────────────────────────────────────────────
//  permissions.js
//  Defines what each role can see and do.
//  Add new permissions here as the app grows.
// ─────────────────────────────────────────────────────────────────────

export const ROLE_PERMISSIONS = {
  landlord: {
    nav: ["dashboard", "units", "tenants", "rent", "water", "sms", "reports"],
    canDeleteTenant:  true,
    canEditRent:      true,
    canViewReports:   true,
    canManageUsers:   true,
  },
  caretaker: {
    nav: ["dashboard", "units", "tenants", "rent", "water", "sms"],
    canDeleteTenant:  false,
    canEditRent:      true,
    canViewReports:   false,
    canManageUsers:   false,
  },
}

// ─────────────────────────────────────────────────────────────────────
//  Demo users — hardcoded for development only.
//  Replace with Supabase Auth when going live.
//  See src/lib/supabase.js for migration instructions.
// ─────────────────────────────────────────────────────────────────────
export const DEMO_USERS = [
  {
    id: 1,
    name:     "Samuel Kariuki",
    email:    "landlord@jengo.co.ke",
    password: "landlord123",
    role:     "landlord",
  },
  {
    id: 2,
    name:     "Peter Njoroge",
    email:    "caretaker@jengo.co.ke",
    password: "caretaker123",
    role:     "caretaker",
  },
]
