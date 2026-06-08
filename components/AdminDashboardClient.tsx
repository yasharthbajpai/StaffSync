'use client'

import { useState } from 'react'
import {
  Grid, Box, TextField, InputAdornment, Button, Typography,
  Card, CardContent, Avatar, Chip, Stack, Drawer, IconButton, Divider,
} from '@mui/material'
import { Search, Add, Close, People, BeachAccess } from '@mui/icons-material'
import { Profile } from '@/types'
import EmployeeProfile from './EmployeeProfile'
import LeaveApproval from './LeaveApproval'
import AddEmployeeDialog from './AddEmployeeDialog'

const roleColor: Record<string, 'default' | 'primary' | 'secondary' | 'warning'> = {
  employee: 'default', manager: 'primary', hr: 'secondary', ceo: 'warning',
}

interface AdminDashboardClientProps {
  employees: Profile[]
  currentUser: Profile
}

export default function AdminDashboardClient({ employees: initialEmployees, currentUser }: AdminDashboardClientProps) {
  const [employees] = useState<Profile[]>(initialEmployees)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Profile | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  const [view, setView] = useState<'employees' | 'leaves'>('employees')

  const filtered = employees.filter(e =>
    e.full_name.toLowerCase().includes(search.toLowerCase()) ||
    e.department.toLowerCase().includes(search.toLowerCase()) ||
    e.role.toLowerCase().includes(search.toLowerCase())
  )

  function openProfile(emp: Profile) {
    setSelected(emp)
    setDrawerOpen(true)
  }

  const isHR = currentUser.role === 'hr' || currentUser.role === 'ceo'

  return (
    <>
      {/* Toolbar */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap', alignItems: 'center' }}>
        <Stack direction="row" spacing={1}>
          <Button variant={view === 'employees' ? 'contained' : 'outlined'} startIcon={<People />} onClick={() => setView('employees')}>
            Employees ({employees.length})
          </Button>
          <Button variant={view === 'leaves' ? 'contained' : 'outlined'} startIcon={<BeachAccess />} onClick={() => setView('leaves')}>
            Leave Requests
          </Button>
        </Stack>

        {view === 'employees' && (
          <TextField
            placeholder="Search by name, department, role…"
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ flex: 1, minWidth: 200 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />
        )}

        {isHR && view === 'employees' && (
          <Button variant="contained" startIcon={<Add />} onClick={() => setAddOpen(true)}>
            Add Employee
          </Button>
        )}
      </Box>

      {/* Employees grid */}
      {view === 'employees' && (
        <Grid container spacing={2}>
          {filtered.map((emp) => (
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={emp.id}>
              <Card
                sx={{ cursor: 'pointer', transition: 'all 0.15s', '&:hover': { transform: 'translateY(-2px)', boxShadow: 4 } }}
                onClick={() => openProfile(emp)}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                    <Avatar sx={{ bgcolor: 'primary.main', width: 42, height: 42 }}>
                      {emp.full_name.charAt(0)}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body1" sx={{ fontWeight: 700 }} noWrap>{emp.full_name}</Typography>
                      <Typography variant="caption" color="text.secondary" noWrap>{emp.email}</Typography>
                    </Box>
                  </Box>
                  <Divider sx={{ mb: 1.5 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="caption" color="text.secondary">{emp.department}</Typography>
                    <Chip label={emp.role.toUpperCase()} color={roleColor[emp.role]} size="small" />
                  </Box>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                    Joined {new Date(emp.join_date).toLocaleDateString()}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}

          {filtered.length === 0 && (
            <Grid size={{ xs: 12 }}>
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <Typography color="text.secondary">No employees found.</Typography>
              </Box>
            </Grid>
          )}
        </Grid>
      )}

      {/* Leave approvals */}
      {view === 'leaves' && (
        <Box sx={{ maxWidth: 700 }}>
          <LeaveApproval approverId={currentUser.id} />
        </Box>
      )}

      {/* Employee profile drawer */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        slotProps={{ paper: { sx: { width: { xs: '100vw', md: 700 }, p: 3, overflowY: 'auto' } } }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>Employee Profile</Typography>
          <IconButton onClick={() => setDrawerOpen(false)}><Close /></IconButton>
        </Box>
        <Divider sx={{ mb: 2 }} />
        {selected && <EmployeeProfile employee={selected} reviewerId={currentUser.id} />}
      </Drawer>

      {/* Add employee dialog */}
      <AddEmployeeDialog open={addOpen} onClose={() => setAddOpen(false)} onAdded={() => window.location.reload()} />
    </>
  )
}
