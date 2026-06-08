'use client'

import { useState, useEffect } from 'react'
import {
  Box, Typography, Avatar, Chip, Divider, Stack,
  Card, CardContent, Rating, LinearProgress, Tab, Tabs,
  Button, List, ListItem, ListItemText,
} from '@mui/material'
import { Feedback as FeedbackIcon, CalendarToday, AccessTime, Task } from '@mui/icons-material'
import { createClient } from '@/lib/supabase'
import { Profile, Attendance, DailyTask, Feedback, Leave } from '@/types'
import FeedbackForm from './FeedbackForm'

const roleColor: Record<string, 'default' | 'primary' | 'secondary' | 'warning'> = {
  employee: 'default', manager: 'primary', hr: 'secondary', ceo: 'warning',
}
const leaveStatusColor: Record<string, 'default' | 'warning' | 'success' | 'error'> = {
  pending: 'warning', approved: 'success', rejected: 'error',
}

interface EmployeeProfileProps {
  employee: Profile
  reviewerId: string
}

export default function EmployeeProfile({ employee, reviewerId }: EmployeeProfileProps) {
  const [tab, setTab] = useState(0)
  const [attendance, setAttendance] = useState<Attendance[]>([])
  const [tasks, setTasks] = useState<DailyTask[]>([])
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([])
  const [leaves, setLeaves] = useState<Leave[]>([])
  const [feedbackOpen, setFeedbackOpen] = useState(false)

  const startStr = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]

  useEffect(() => { fetchAll() }, [employee.id])

  async function fetchAll() {
    const supabase = createClient()
    const [a, t, f, l] = await Promise.all([
      supabase.from('attendance').select('*').eq('employee_id', employee.id).gte('date', startStr).order('date', { ascending: false }),
      supabase.from('daily_tasks').select('*').eq('employee_id', employee.id).order('date', { ascending: false }).limit(10),
      supabase.from('feedback').select('*, reviewer:given_by(full_name, role)').eq('employee_id', employee.id).order('date', { ascending: false }),
      supabase.from('leaves').select('*').eq('employee_id', employee.id).order('created_at', { ascending: false }),
    ])
    if (a.data) setAttendance(a.data)
    if (t.data) setTasks(t.data)
    if (f.data) setFeedbacks(f.data as Feedback[])
    if (l.data) setLeaves(l.data)
  }

  const totalHours = attendance.reduce((s, a) => s + (a.hours_worked || 0), 0)
  const daysPresent = attendance.filter(a => a.status === 'present' || a.status === 'half-day').length
  const latestTask = tasks[0]

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Avatar sx={{ width: 56, height: 56, bgcolor: 'primary.main', fontSize: 22 }}>
          {employee.full_name.charAt(0)}
        </Avatar>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>{employee.full_name}</Typography>
          <Typography variant="body2" color="text.secondary">{employee.email} · {employee.department}</Typography>
        </Box>
        <Box sx={{ textAlign: 'right' }}>
          <Chip label={employee.role.toUpperCase()} color={roleColor[employee.role]} size="small" sx={{ mb: 0.5, display: 'block' }} />
          <Typography variant="caption" color="text.secondary">
            Joined {new Date(employee.join_date).toLocaleDateString()}
          </Typography>
        </Box>
      </Box>

      {/* Stats row */}
      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        {[
          { icon: <CalendarToday fontSize="small" />, label: 'Days Present', value: `${daysPresent}` },
          { icon: <AccessTime fontSize="small" />, label: 'Hours This Month', value: `${totalHours.toFixed(1)}h` },
          { icon: <Task fontSize="small" />, label: 'Task Completion', value: latestTask ? `${latestTask.completion_percent}%` : '—' },
          { icon: <FeedbackIcon fontSize="small" />, label: 'Feedback Count', value: `${feedbacks.length}` },
        ].map(({ icon, label, value }) => (
          <Card key={label} variant="outlined" sx={{ flex: 1 }}>
            <CardContent sx={{ p: '12px !important', textAlign: 'center' }}>
              <Box sx={{ color: 'primary.main', mb: 0.5 }}>{icon}</Box>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>{value}</Typography>
              <Typography variant="caption" color="text.secondary">{label}</Typography>
            </CardContent>
          </Card>
        ))}
      </Stack>

      <Button variant="contained" startIcon={<FeedbackIcon />} onClick={() => setFeedbackOpen(true)} sx={{ mb: 2 }}>
        Give Feedback
      </Button>

      <Divider sx={{ mb: 2 }} />

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label="Attendance" />
        <Tab label="Daily Tasks" />
        <Tab label="Feedback" />
        <Tab label="Leaves" />
      </Tabs>

      {/* Attendance */}
      {tab === 0 && (
        <Stack spacing={1}>
          {attendance.length === 0
            ? <Typography variant="body2" color="text.secondary">No attendance records this month.</Typography>
            : attendance.map(a => (
              <Box key={a.id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.5, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{a.date}</Typography>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                  <Typography variant="caption" color="text.secondary">
                    {a.check_in ? new Date(a.check_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                    {' → '}
                    {a.check_out ? new Date(a.check_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                  </Typography>
                  <Typography variant="caption" sx={{ fontWeight: 600 }}>{a.hours_worked ? `${a.hours_worked}h` : '—'}</Typography>
                  <Chip label={a.status} size="small" color={a.status === 'present' ? 'success' : a.status === 'on-leave' ? 'warning' : 'default'} />
                </Box>
              </Box>
            ))}
        </Stack>
      )}

      {/* Tasks */}
      {tab === 1 && (
        <Stack spacing={1.5}>
          {tasks.length === 0
            ? <Typography variant="body2" color="text.secondary">No task records found.</Typography>
            : tasks.map(t => (
              <Box key={t.id} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{t.date}</Typography>
                  <Chip label={`${t.completion_percent}%`} size="small" color="primary" />
                </Box>
                <Typography variant="body2"><strong>Primary:</strong> {t.primary_task}</Typography>
                {t.working_on && <Typography variant="body2" color="text.secondary">Working on: {t.working_on}</Typography>}
                {t.expected_free_time && <Typography variant="caption" color="text.secondary">Free by: {t.expected_free_time}</Typography>}
                <LinearProgress variant="determinate" value={t.completion_percent} sx={{ mt: 1, height: 6, borderRadius: 3 }} />
              </Box>
            ))}
        </Stack>
      )}

      {/* Feedback */}
      {tab === 2 && (
        <Stack spacing={2}>
          {feedbacks.length === 0
            ? <Typography variant="body2" color="text.secondary">No feedback given yet.</Typography>
            : feedbacks.map(fb => (
              <Box key={fb.id} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {fb.reviewer?.full_name || 'Admin'} ({fb.reviewer?.role})
                  </Typography>
                  <Chip label={`⭐ ${fb.overall_rating}/5`} size="small" color="primary" />
                </Box>
                <Typography variant="caption" color="text.secondary">{fb.date}</Typography>
                {[['Punctuality', fb.punctuality_rating], ['Work Quality', fb.work_quality_rating], ['Communication', fb.communication_rating], ['Teamwork', fb.teamwork_rating], ['Initiative', fb.initiative_rating]].map(([label, val]) => (
                  <Box key={label as string} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.75 }}>
                    <Typography variant="caption" color="text.secondary">{label}</Typography>
                    <Rating value={val as number} readOnly size="small" />
                  </Box>
                ))}
                {fb.remarks && <Typography variant="body2" sx={{ mt: 1, p: 1, bgcolor: 'action.hover', borderRadius: 1 }}>{fb.remarks}</Typography>}
              </Box>
            ))}
        </Stack>
      )}

      {/* Leaves */}
      {tab === 3 && (
        <List disablePadding>
          {leaves.length === 0
            ? <Typography variant="body2" color="text.secondary">No leave requests.</Typography>
            : leaves.map(l => (
              <ListItem key={l.id} disablePadding sx={{ py: 0.75, borderBottom: '1px solid', borderColor: 'divider' }}>
                <ListItemText primary={l.reason} secondary={`${l.from_date} → ${l.to_date}`} />
                <Chip label={l.status} color={leaveStatusColor[l.status]} size="small" />
              </ListItem>
            ))}
        </List>
      )}

      <FeedbackForm
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        employee={employee}
        reviewerId={reviewerId}
        onSaved={fetchAll}
      />
    </Box>
  )
}
