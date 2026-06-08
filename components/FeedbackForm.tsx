'use client'

import { useState } from 'react'
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Typography, Box, Rating, TextField, Stack, Divider, Alert, Avatar, Chip,
} from '@mui/material'
import { Star } from '@mui/icons-material'
import { createClient } from '@/lib/supabase'
import { Profile } from '@/types'

const ratingFields = [
  { key: 'punctuality_rating', label: 'Punctuality & Attendance', desc: 'Timeliness and regularity' },
  { key: 'work_quality_rating', label: 'Work Quality', desc: 'Quality and accuracy of output' },
  { key: 'communication_rating', label: 'Communication', desc: 'Clarity and responsiveness' },
  { key: 'teamwork_rating', label: 'Teamwork', desc: 'Collaboration and support' },
  { key: 'initiative_rating', label: 'Initiative', desc: 'Proactiveness and ownership' },
]

interface FeedbackFormProps {
  open: boolean
  onClose: () => void
  employee: Profile
  reviewerId: string
  onSaved: () => void
}

export default function FeedbackForm({ open, onClose, employee, reviewerId, onSaved }: FeedbackFormProps) {
  const [ratings, setRatings] = useState<Record<string, number>>({
    punctuality_rating: 0, work_quality_rating: 0, communication_rating: 0, teamwork_rating: 0, initiative_rating: 0,
  })
  const [remarks, setRemarks] = useState('')
  const [goals, setGoals] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const overall = Object.values(ratings).every(v => v > 0)
    ? Number((Object.values(ratings).reduce((a, b) => a + b, 0) / 5).toFixed(1))
    : 0

  async function handleSubmit() {
    if (Object.values(ratings).some(v => v === 0)) {
      setError('Please fill in all rating fields.')
      return
    }
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { error: dbError } = await supabase.from('feedback').insert({
      employee_id: employee.id,
      given_by: reviewerId,
      date: new Date().toISOString().split('T')[0],
      ...ratings,
      overall_rating: overall,
      remarks,
      goals_next_month: goals,
    })
    if (dbError) { setError(dbError.message) } else { onSaved(); handleClose() }
    setLoading(false)
  }

  function handleClose() {
    setRatings({ punctuality_rating: 0, work_quality_rating: 0, communication_rating: 0, teamwork_rating: 0, initiative_rating: 0 })
    setRemarks(''); setGoals(''); setError(''); onClose()
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>Performance Feedback</Typography>
        <Typography variant="caption" color="text.secondary">HR Generic Template</Typography>
      </DialogTitle>

      <DialogContent dividers>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2.5, p: 2, bgcolor: 'action.hover', borderRadius: 2 }}>
          <Avatar sx={{ bgcolor: 'primary.main' }}>{employee.full_name.charAt(0)}</Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography sx={{ fontWeight: 600 }}>{employee.full_name}</Typography>
            <Typography variant="body2" sx={{ fontWeight: 400 }} color="text.secondary">{employee.department}</Typography>
          </Box>
          <Box sx={{ textAlign: 'right' }}>
            <Typography variant="caption" color="text.secondary">Date</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>{new Date().toLocaleDateString()}</Typography>
          </Box>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
          Performance Ratings (1 = Poor · 5 = Excellent)
        </Typography>
        <Stack spacing={2} sx={{ mb: 2.5 }}>
          {ratingFields.map(({ key, label, desc }) => (
            <Box key={key} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{label}</Typography>
                <Typography variant="caption" color="text.secondary">{desc}</Typography>
              </Box>
              <Rating value={ratings[key]} onChange={(_, val) => setRatings({ ...ratings, [key]: val || 0 })} size="large" />
            </Box>
          ))}
        </Stack>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5, p: 1.5, border: '2px solid', borderColor: 'primary.main', borderRadius: 2 }}>
          <Typography sx={{ fontWeight: 700, color: 'primary.main' }}>Overall Rating</Typography>
          <Chip icon={<Star />} label={overall > 0 ? `${overall} / 5` : 'Fill all ratings'} color={overall > 0 ? 'primary' : 'default'} />
        </Box>

        <Divider sx={{ mb: 2 }} />

        <Stack spacing={2}>
          <TextField label="Remarks" multiline rows={3} fullWidth placeholder="Overall performance observations, strengths, areas of improvement…" value={remarks} onChange={e => setRemarks(e.target.value)} />
          <TextField label="Goals for Next Month" multiline rows={2} fullWidth placeholder="Key targets and expectations for the coming month…" value={goals} onChange={e => setGoals(e.target.value)} />
        </Stack>
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={handleClose} variant="outlined">Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading}>{loading ? 'Submitting…' : 'Submit Feedback'}</Button>
      </DialogActions>
    </Dialog>
  )
}
