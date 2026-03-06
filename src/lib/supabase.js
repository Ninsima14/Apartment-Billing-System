// ─────────────────────────────────────────────────────────────────────
//  supabase.js
//  Supabase client — used for database queries and auth.
//
//  SETUP:
//  1. Copy .env.example to .env
//  2. Fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
//  3. Replace mock data imports in each page with these helper functions
// ─────────────────────────────────────────────────────────────────────

import { createClient } from '@supabase/supabase-js'

const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL
const supabaseKey  = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)

// ─────────────────────────────────────────────────────────────────────
//  AUTH HELPERS
//  Once you create users in Supabase Auth, replace the hardcoded
//  DEMO_USERS in permissions.js with these calls.
// ─────────────────────────────────────────────────────────────────────

export const signIn = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data.user
}

export const signOut = async () => {
  await supabase.auth.signOut()
}

export const getSession = async () => {
  const { data } = await supabase.auth.getSession()
  return data.session
}

// ─────────────────────────────────────────────────────────────────────
//  DATABASE HELPERS — Units
// ─────────────────────────────────────────────────────────────────────

export const fetchUnits = async () => {
  const { data, error } = await supabase.from('units').select('*').order('number')
  if (error) throw error
  return data
}

export const insertUnit = async (unit) => {
  const { data, error } = await supabase.from('units').insert(unit).select().single()
  if (error) {
    console.error('Supabase insertUnit error:', error.message, error.details, unit)
    throw error
  }
  return data
}

export const updateUnit = async (id, updates) => {
  const { data, error } = await supabase.from('units').update(updates).eq('id', id).select().single()
  if (error) throw error
  return data
}

// ─────────────────────────────────────────────────────────────────────
//  DATABASE HELPERS — Tenants
// ─────────────────────────────────────────────────────────────────────

export const fetchTenants = async () => {
  const { data, error } = await supabase.from('tenants').select('*').order('name')
  if (error) throw error
  return data
}

export const insertTenant = async (tenant) => {
  const { data, error } = await supabase.from('tenants').insert(tenant).select().single()
  if (error) throw error
  return data
}

export const deleteTenant = async (id) => {
  const { error } = await supabase.from('tenants').delete().eq('id', id)
  if (error) throw error
}

// ─────────────────────────────────────────────────────────────────────
//  DATABASE HELPERS — Rent Payments
// ─────────────────────────────────────────────────────────────────────

export const fetchRentPayments = async (month, year) => {
  let query = supabase.from('rent_payments').select('*')
  
  if (month && year) {
    query = query.eq('month', month).eq('year', year)
  }
  
  const { data, error } = await query
  if (error) throw error
  return data
}

export const insertRentPayment = async (payment) => {
  const { data, error } = await supabase.from('rent_payments').insert(payment).select().single()
  if (error) throw error
  return data
}

// ─────────────────────────────────────────────────────────────────────
//  DATABASE HELPERS — Water Readings
// ─────────────────────────────────────────────────────────────────────

export const fetchWaterReadings = async (month, year) => {
  let query = supabase.from('water_readings').select('*')
  
  if (month && year) {
    query = query.eq('month', month).eq('year', year)
  }
  
  const { data, error } = await query
  if (error) throw error
  return data
}

export const insertWaterReading = async (reading) => {
  const { data, error } = await supabase.from('water_readings').insert(reading).select().single()
  if (error) throw error
  return data
}
