'use client'

import { useState, useEffect } from 'react'
import {
  Card, CardContent, Typography, Button, Box, Chip, Divider, Stack,
} from '@mui/material'
import { AccessTime, Login, Logout } from '@mui/icons-material'
import { createClient } from '@/lib/supabase'
import { Attendance } from '@/types'

interface AttendanceCardProps {
  employeeId: string
  initialAttendance: Attendance | null
}

export default function AttendanceCard({ employeeId, initialAttendance }: AttendanceCardProps) {
  const [attendance, setAttendance] = useState<Attendance | null>(initialAttendance)
  const [loading, setLoading] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  async function handleCheckIn() {
    setLoading(true)
    const supabase = createClient()
    const now = new Date().toISOString()
    const today = new Date().toISOString().split('T')[0]
    const { data, error } = await supabase
      .from('attendance')
      .upsert({ employee_id: employeeId, date: today, check_in: now, status: 'present' }, { onConflict: 'employee_id,date' })
      .select()
      .single()
    if (!error && data) setAttendance(data)
    setLoading(false)
  }

  async function handleCheckOut() {
    if (!attendance) return
    setLoading(true)
    const supabase = createClient()
    const now = new Date()
    const hoursWorked = (now.getTime() - new Date(attendance.check_in!).getTime()) / (1000 * 60 * 60)
    const { data, error } = await supabase
      .from('attendance')
      .update({ check_out: now.toISOString(), hours_worked: Math.round(hoursWorked * 100) / 100 })
      .eq('id', attendance.id)
      .select()
      .single()
    if (!error && data) setAttendance(data)
    setLoading(false)
  }

  const fmt = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  const isCheckedIn = !!attendance?.check_in
  const isCheckedOut = !!attendance?.check_out

  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Today&apos;s Attendance</Typography>
          <Chip label={attendance?.status || 'Not marked'} color={attendance?.status === 'present' ? 'success' : 'default'} size="small" />
        </Box>

        <Typography variant="h4" sx={{ fontWeight: 700, color: 'primary.main', mb: 0.5 }}>
          {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {currentTime.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </Typography>

        <Divider sx={{ mb: 2 }} />

        <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
          {[
            { label: 'Check In', value: attendance?.check_in ? fmt(attendance.check_in) : '—' },
            { label: 'Check Out', value: attendance?.check_out ? fmt(attendance.check_out) : '—' },
            { label: 'Hours Worked', value: attendance?.hours_worked ? `${attendance.hours_worked}h` : '—' },
          ].map(({ label, value }) => (
            <Box key={label} sx={{ flex: 1, p: 1.5, bgcolor: 'action.hover', borderRadius: 2 }}>
              <Typography variant="caption" color="text.secondary">{label}</Typography>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>{value}</Typography>
            </Box>
          ))}
        </Stack>

        {!isCheckedIn && (
          <Button variant="contained" fullWidth size="large" startIcon={<Login />} onClick={handleCheckIn} disabled={loading} color="success">
            Check In
          </Button>
        )}
        {isCheckedIn && !isCheckedOut && (
          <Button variant="contained" fullWidth size="large" startIcon={<Logout />} onClick={handleCheckOut} disabled={loading} color="error">
            Check Out
          </Button>
        )}
        {isCheckedIn && isCheckedOut && (
          <Box sx={{ textAlign: 'center', p: 1.5, bgcolor: 'success.light', borderRadius: 2, opacity: 0.85 }}>
            <AccessTime sx={{ color: 'success.dark', mr: 1, verticalAlign: 'middle' }} />
            <Typography variant="body2" component="span" sx={{ color: 'success.dark', fontWeight: 600 }}>
              Day completed — {attendance?.hours_worked}h worked
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  )
}
