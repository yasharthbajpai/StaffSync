'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, Typography, Box, Chip, Button, Stack, Avatar, Divider, Alert } from '@mui/material'
import { BeachAccess, Check, Close } from '@mui/icons-material'
import { createClient } from '@/lib/supabase'
import { Leave, Profile } from '@/types'

interface LeaveWithEmployee extends Leave { employee: Profile }

export default function LeaveApproval({ approverId }: { approverId: string }) {
  const [leaves, setLeaves] = useState<LeaveWithEmployee[]>([])
  const [loading, setLoading] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  useEffect(() => { fetchLeaves() }, [])

  async function fetchLeaves() {
    const supabase = createClient()
    const { data } = await supabase
      .from('leaves')
      .select('*, employee:employee_id(id, full_name, department, role, email, join_date, avatar_url)')
      .eq('status', 'pending')
      .order('created_at', { ascending: true })
    if (data) setLeaves(data as LeaveWithEmployee[])
  }

  async function handleDecision(leaveId: string, decision: 'approved' | 'rejected') {
    setLoading(leaveId)
    const supabase = createClient()
    const { error } = await supabase.from('leaves').update({ status: decision, approved_by: approverId }).eq('id', leaveId)
    if (!error) { setMessage(`Leave ${decision} successfully.`); setTimeout(() => setMessage(''), 3000); fetchLeaves() }
    setLoading(null)
  }

  const getDays = (from: string, to: string) => Math.ceil((new Date(to).getTime() - new Date(from).getTime()) / (1000 * 60 * 60 * 24)) + 1

  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <BeachAccess color="primary" />
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Pending Leave Requests</Typography>
          {leaves.length > 0 && <Chip label={leaves.length} color="warning" size="small" />}
        </Box>

        {message && <Alert severity="success" sx={{ mb: 2 }}>{message}</Alert>}

        {leaves.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
            No pending leave requests.
          </Typography>
        ) : (
          <Stack spacing={2} divider={<Divider />}>
            {leaves.map((leave) => (
              <Box key={leave.id}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                  <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: 13 }}>
                    {leave.employee?.full_name?.charAt(0)}
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{leave.employee?.full_name}</Typography>
                    <Typography variant="caption" color="text.secondary">{leave.employee?.department}</Typography>
                  </Box>
                  <Chip label={`${getDays(leave.from_date, leave.to_date)} day(s)`} size="small" variant="outlined" />
                </Box>

                <Box sx={{ pl: 5.5 }}>
                  <Typography variant="body2" color="text.secondary">{leave.from_date} → {leave.to_date}</Typography>
                  <Typography variant="body2" sx={{ my: 0.5 }}>{leave.reason}</Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                    <Button size="small" variant="contained" color="success" startIcon={<Check />} onClick={() => handleDecision(leave.id, 'approved')} disabled={loading === leave.id}>Approve</Button>
                    <Button size="small" variant="outlined" color="error" startIcon={<Close />} onClick={() => handleDecision(leave.id, 'rejected')} disabled={loading === leave.id}>Reject</Button>
                  </Stack>
                </Box>
              </Box>
            ))}
          </Stack>
        )}
      </CardContent>
    </Card>
  )
}
