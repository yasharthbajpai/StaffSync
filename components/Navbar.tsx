'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AppBar, Toolbar, Typography, IconButton, Avatar, Menu, MenuItem, Box, Chip, Divider } from '@mui/material'
import { Logout, AccountCircle } from '@mui/icons-material'
import { createClient } from '@/lib/supabase'
import { Profile } from '@/types'

const roleColors: Record<string, 'default' | 'primary' | 'secondary' | 'warning'> = {
  employee: 'default', manager: 'primary', hr: 'secondary', ceo: 'warning',
}
const roleLabels: Record<string, string> = {
  employee: 'Employee', manager: 'Manager', hr: 'HR', ceo: 'CEO',
}

export default function Navbar({ profile }: { profile: Profile }) {
  const router = useRouter()
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <AppBar position="fixed" elevation={0} sx={{
      bgcolor: 'rgba(15,23,42,0.85)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
    }}>
      <Toolbar>
        <Typography sx={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', letterSpacing: '-0.5px', flexGrow: 1 }}>
          ⚡ <span style={{ background: 'linear-gradient(135deg, #6366f1, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>StaffSync</span>
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Chip
            label={roleLabels[profile.role] || profile.role}
            color={roleColors[profile.role] || 'default'}
            size="small"
            sx={{ fontWeight: 700, letterSpacing: '0.5px' }}
          />
          <Typography variant="body2" sx={{ color: '#94a3b8', display: { xs: 'none', sm: 'block' } }}>
            {profile.full_name}
          </Typography>
          <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} size="small">
            <Avatar sx={{ width: 34, height: 34, bgcolor: '#6366f1', fontSize: 14, fontWeight: 700 }}>
              {profile.full_name.charAt(0).toUpperCase()}
            </Avatar>
          </IconButton>
        </Box>

        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          slotProps={{ paper: { sx: { bgcolor: '#1e293b', color: '#e2e8f0', border: '1px solid rgba(255,255,255,0.08)' } } }}
        >
          <MenuItem disabled sx={{ color: '#94a3b8 !important' }}>
            <AccountCircle sx={{ mr: 1 }} fontSize="small" />
            {profile.email}
          </MenuItem>
          <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />
          <MenuItem onClick={handleLogout} sx={{ color: '#f87171' }}>
            <Logout sx={{ mr: 1 }} fontSize="small" />
            Sign Out
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  )
}
