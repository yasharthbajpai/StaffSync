'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Box, Typography, CircularProgress } from '@mui/material'
import { createClient } from '@/lib/supabase'
import { Profile } from '@/types'
import Navbar from '@/components/Navbar'
import AdminDashboardClient from '@/components/AdminDashboardClient'

export default function AdminDashboard() {
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [employees, setEmployees] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function init() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) { router.push('/login'); return }

      const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (!p) { router.push('/login'); return }
      if (p.role === 'employee') { router.push('/dashboard/employee'); return }

      setProfile(p)

      const { data: emps } = await supabase.from('profiles').select('*').order('full_name', { ascending: true })
      setEmployees(emps || [])
      setLoading(false)
    }
    init()
  }, [router])

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#0f172a' }}>
        <CircularProgress sx={{ color: '#6366f1' }} />
      </Box>
    )
  }

  if (!profile) return null

  return (
    <Box sx={{ bgcolor: '#0f172a', minHeight: '100vh', color: '#e2e8f0' }}>
      <Navbar profile={profile} />
      <Box sx={{ pt: 10, px: { xs: 2, md: 4 }, pb: 4, maxWidth: 1400, mx: 'auto' }}>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h5" sx={{ fontWeight: 700, color: '#f1f5f9' }}>
            Admin Dashboard
          </Typography>
          <Typography variant="body2" sx={{ color: '#94a3b8' }}>
            {profile.full_name} · {profile.role.toUpperCase()} · {new Date().toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </Typography>
        </Box>
        <AdminDashboardClient employees={employees} currentUser={profile} />
      </Box>
    </Box>
  )
}
