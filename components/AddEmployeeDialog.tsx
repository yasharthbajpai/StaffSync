'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack,
  Alert,
  Typography,
  MenuItem,
} from '@mui/material'
import { createClient } from '@/lib/supabase'

const DEPARTMENTS = ['Engineering', 'Design', 'Marketing', 'Sales', 'Operations', 'HR', 'Finance', 'General']

interface AddEmployeeDialogProps {
  open: boolean
  onClose: () => void
  onAdded: () => void
}

export default function AddEmployeeDialog({ open, onClose, onAdded }: AddEmployeeDialogProps) {
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'employee',
    department: 'General',
    join_date: new Date().toISOString().split('T')[0],
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit() {
    if (!form.full_name || !form.email || !form.password) {
      setError('Name, email and password are required.')
      return
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    setLoading(true)
    setError('')

    const supabase = createClient()

    // Create the user in Supabase Auth (admin API not available in browser — use signUp)
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          full_name: form.full_name,
          role: form.role,
        },
      },
    })

    if (signUpError) {
      setError(signUpError.message)
      setLoading(false)
      return
    }

    // Update the profile with correct details (trigger creates it automatically)
    if (data.user) {
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          full_name: form.full_name,
          role: form.role,
          department: form.department,
          join_date: form.join_date,
        })
        .eq('id', data.user.id)

      if (profileError) {
        setError(profileError.message)
        setLoading(false)
        return
      }
    }

    onAdded()
    handleClose()
    setLoading(false)
  }

  function handleClose() {
    setForm({ full_name: '', email: '', password: '', role: 'employee', department: 'General', join_date: new Date().toISOString().split('T')[0] })
    setError('')
    onClose()
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>Add New Employee</Typography>
      </DialogTitle>

      <DialogContent dividers>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Stack spacing={2.5} sx={{ pt: 1 }}>
          <TextField
            label="Full Name"
            fullWidth
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            required
          />
          <TextField
            label="Email Address"
            type="email"
            fullWidth
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <TextField
            label="Temporary Password"
            type="password"
            fullWidth
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
            helperText="Minimum 8 characters. Employee can change this after login."
          />
          <TextField
            label="Role"
            select
            fullWidth
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          >
            <MenuItem value="employee">Employee</MenuItem>
            <MenuItem value="manager">Manager</MenuItem>
            <MenuItem value="hr">HR</MenuItem>
            <MenuItem value="ceo">CEO</MenuItem>
          </TextField>
          <TextField
            label="Department"
            select
            fullWidth
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
          >
            {DEPARTMENTS.map((d) => (
              <MenuItem key={d} value={d}>{d}</MenuItem>
            ))}
          </TextField>
          <TextField
            label="Join Date"
            type="date"
            fullWidth
            value={form.join_date}
            onChange={(e) => setForm({ ...form, join_date: e.target.value })}
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </Stack>
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={handleClose} variant="outlined">Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading}>
          {loading ? 'Adding…' : 'Add Employee'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
