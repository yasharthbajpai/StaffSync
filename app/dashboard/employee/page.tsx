'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Box, Grid, Typography, Stack, CircularProgress } from '@mui/material'
import { createClient } from '@/lib/supabase'
import { Profile, Attendance, DailyTask, Feedback } from '@/types'
import Navbar from '@/components/Navbar'
import AttendanceCard from '@/components/AttendanceCard'
import TaskForm from '@/components/TaskForm'
import LeaveRequest from '@/components/LeaveRequest'
import FeedbackView from '@/components/FeedbackView'
import MonthlySummary from '@/components/MonthlySummary'

export default function EmployeeDashboard() {
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [todayAttendance, setTodayAttendance] = useState<Attendance | null>(null)
  const [todayTask, setTodayTask] = useState<DailyTask | null>(null)
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([])
  const [totalHours, setTotalHours] = useState(0)
  const [daysPresent, setDaysPresent] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function init() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }

      const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (!p) { router.push('/login'); return }
      if (p.role !== 'employee') { router.push('/dashboard/admin'); return }

      setProfile(p)

      const today = new Date().toISOString().split('T')[0]
      const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]

      const [att, task, fb, monthly] = await Promise.all([
        supabase.from('attendance').select('*').eq('employee_id', user.id).eq('date', today).maybeSingle(),
        supabase.from('daily_tasks').select('*').eq('employee_id', user.id).eq('date', today).maybeSingle(),
        supabase.from('feedback').select('*, reviewer:given_by(full_name, role)').eq('employee_id', user.id).order('date', { ascending: false }).limit(5),
        supabase.from('attendance').select('*').eq('employee_id', user.id).gte('date', startOfMonth),
      ])

      setTodayAttendance(att.data)
      setTodayTask(task.data)
      setFeedbacks((fb.data || []) as Feedback[])
      setTotalHours(monthly.data?.reduce((s: number, a: Attendance) => s + (a.hours_worked || 0), 0) || 0)
      setDaysPresent(monthly.data?.filter((a: Attendance) => a.status === 'present' || a.status === 'half-day').length || 0)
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

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : 'Evening'

  return (
    <Box sx={{ bgcolor: '#0f172a', minHeight: '100vh', color: '#e2e8f0' }}>
      <Navbar profile={profile} />
      <Box sx={{ pt: 10, px: { xs: 2, md: 4 }, pb: 4, maxWidth: 1200, mx: 'auto' }}>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h5" sx={{ fontWeight: 700, color: '#f1f5f9' }}>
            Good {greeting}, {profile.full_name.split(' ')[0]}!
          </Typography>
          <Typography variant="body2" sx={{ color: '#94a3b8' }}>
            {new Date().toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            {' · '}{profile.department}
          </Typography>
        </Box>

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Stack spacing={3}>
              <AttendanceCard employeeId={profile.id} initialAttendance={todayAttendance} />
              <TaskForm employeeId={profile.id} initialTask={todayTask} />
              <FeedbackView feedbacks={feedbacks} />
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Stack spacing={3}>
              <MonthlySummary totalHours={totalHours} daysPresent={daysPresent} />
              <LeaveRequest employeeId={profile.id} />
            </Stack>
          </Grid>
        </Grid>
      </Box>
    </Box>
  )
}
