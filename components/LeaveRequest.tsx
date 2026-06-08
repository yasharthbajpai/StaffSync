'use client'

import { useState, useEffect } from 'react'
import {
  Card, CardContent, Typography, TextField, Button, Box, Alert,
  Stack, Chip, Divider, List, ListItem, ListItemText,
} from '@mui/material'
import { BeachAccess, Add } from '@mui/icons-material'
import { createClient } from '@/lib/supabase'
import { Leave } from '@/types'

const statusColor: Record<string, 'default' | 'warning' | 'success' | 'error'> = {
  pending: 'warning', approved: 'success', rejected: 'error',
}

export default function LeaveRequest({ employeeId }: { employeeId: string }) {
  const [leaves, setLeaves] = useState<Leave[]>([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ from_date: '', to_date: '', reason: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => { fetchLeaves() }, [])

  async function fetchLeaves() {
    const supabase = createClient()
    const { data } = await supabase.from('leaves').select('*').eq('employee_id', employeeId).order('created_at', { ascending: false }).limit(10)
    if (data) setLeaves(data)
  }

  async function handleSubmit() {
    if (!form.from_date || !form.to_date || !form.reason.trim()) { setError('All fields are required.'); return }
    if (new Date(form.from_date) > new Date(form.to_date)) { setError('End date must be after start date.'); return }
    setLoading(true); setError('')
    const supabase = createClient()
    const { error: dbError } = await supabase.from('leaves').insert({ employee_id: employeeId, ...form, status: 'pending' })
    if (dbError) { setError(dbError.message) } else {
      setSuccess('Leave request submitted!'); setForm({ from_date: '', to_date: '', reason: '' }); setShowForm(false); fetchLeaves(); setTimeout(() => setSuccess(''), 3000)
    }
    setLoading(false)
  }

  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <BeachAccess color="primary" />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>Leave Requests</Typography>
          </Box>
          <Button startIcon={<Add />} size="small" variant="outlined" onClick={() => setShowForm(!showForm)}>Apply</Button>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        {showForm && (
          <Box sx={{ mb: 2, p: 2, bgcolor: 'action.hover', borderRadius: 2 }}>
            <Stack spacing={2}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="From Date" type="date" fullWidth value={form.from_date}
                  onChange={e => setForm({ ...form, from_date: e.target.value })}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
                <TextField
                  label="To Date" type="date" fullWidth value={form.to_date}
                  onChange={e => setForm({ ...form, to_date: e.target.value })}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Stack>
              <TextField label="Reason" fullWidth multiline rows={2} value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} />
              <Button variant="contained" onClick={handleSubmit} disabled={loading}>{loading ? 'Submitting…' : 'Submit Request'}</Button>
            </Stack>
          </Box>
        )}

        <Divider sx={{ mb: 1 }} />

        {leaves.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>No leave requests yet.</Typography>
        ) : (
          <List dense disablePadding>
            {leaves.map((leave) => (
              <ListItem key={leave.id} disablePadding sx={{ py: 0.75 }}>
                <ListItemText primary={leave.reason} secondary={`${leave.from_date} → ${leave.to_date}`} />
                <Chip label={leave.status} color={statusColor[leave.status]} size="small" />
              </ListItem>
            ))}
          </List>
        )}
      </CardContent>
    </Card>
  )
}
