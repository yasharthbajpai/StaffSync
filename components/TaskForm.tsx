'use client'

import { useState } from 'react'
import { Card, CardContent, Typography, TextField, Button, Box, Slider, Alert, Stack } from '@mui/material'
import { Task, Save } from '@mui/icons-material'
import { createClient } from '@/lib/supabase'
import { DailyTask } from '@/types'

interface TaskFormProps {
  employeeId: string
  initialTask: DailyTask | null
}

export default function TaskForm({ employeeId, initialTask }: TaskFormProps) {
  const [task, setTask] = useState({
    primary_task: initialTask?.primary_task || '',
    working_on: initialTask?.working_on || '',
    expected_free_time: initialTask?.expected_free_time || '',
    completion_percent: initialTask?.completion_percent || 0,
  })
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSave() {
    if (!task.primary_task.trim()) { setError('Primary task is required.'); return }
    setLoading(true); setError('')
    const supabase = createClient()
    const today = new Date().toISOString().split('T')[0]
    const { error: dbError } = await supabase.from('daily_tasks').upsert({ employee_id: employeeId, date: today, ...task, updated_at: new Date().toISOString() }, { onConflict: 'employee_id,date' })
    if (dbError) { setError(dbError.message) } else { setSaved(true); setTimeout(() => setSaved(false), 3000) }
    setLoading(false)
  }

  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
          <Task color="primary" />
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Today&apos;s Task Update</Typography>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {saved && <Alert severity="success" sx={{ mb: 2 }}>Task saved successfully!</Alert>}

        <Stack spacing={2.5}>
          <TextField label="Primary Task" placeholder="e.g. Fix login bug on mobile app" fullWidth value={task.primary_task} onChange={e => setTask({ ...task, primary_task: e.target.value })} required />
          <TextField label="Currently Working On" placeholder="What specifically are you doing right now?" fullWidth multiline rows={2} value={task.working_on} onChange={e => setTask({ ...task, working_on: e.target.value })} />
          <TextField
            label="Expected Free Time" type="time" fullWidth value={task.expected_free_time}
            onChange={e => setTask({ ...task, expected_free_time: e.target.value })}
            slotProps={{ inputLabel: { shrink: true } }}
            helperText="When do you expect to finish your main task today?"
          />
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Monthly Work Completion: <strong>{task.completion_percent}%</strong>
            </Typography>
            <Slider
              value={task.completion_percent}
              onChange={(_, value) => setTask({ ...task, completion_percent: value as number })}
              min={0} max={100} step={5}
              marks={[{ value: 0, label: '0%' }, { value: 25, label: '25%' }, { value: 50, label: '50%' }, { value: 75, label: '75%' }, { value: 100, label: '100%' }]}
              valueLabelDisplay="auto"
            />
          </Box>
          <Button variant="contained" size="large" startIcon={<Save />} onClick={handleSave} disabled={loading}>
            {loading ? 'Saving…' : 'Save Task Update'}
          </Button>
        </Stack>
      </CardContent>
    </Card>
  )
}
