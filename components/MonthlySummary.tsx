import { Card, CardContent, Typography, Box, LinearProgress, Stack } from '@mui/material'
import { CalendarToday, AccessTime, TrendingUp } from '@mui/icons-material'

interface MonthlySummaryProps {
  totalHours: number
  daysPresent: number
}

function workingDaysThisMonth() {
  const now = new Date()
  let count = 0
  for (let d = 1; d <= now.getDate(); d++) {
    const day = new Date(now.getFullYear(), now.getMonth(), d).getDay()
    if (day !== 0 && day !== 6) count++
  }
  return count
}

export default function MonthlySummary({ totalHours, daysPresent }: MonthlySummaryProps) {
  const workingDays = workingDaysThisMonth()
  const attendancePercent = workingDays > 0 ? Math.round((daysPresent / workingDays) * 100) : 0
  const expectedHours = daysPresent * 8
  const hoursPercent = expectedHours > 0 ? Math.min(Math.round((totalHours / expectedHours) * 100), 100) : 0

  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
          <TrendingUp color="primary" />
          <Typography variant="h6" sx={{ fontWeight: 600 }}>This Month</Typography>
        </Box>

        <Stack spacing={2.5}>
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <CalendarToday sx={{ fontSize: 16, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">Days Present</Typography>
              </Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>{daysPresent} / {workingDays}</Typography>
            </Box>
            <LinearProgress variant="determinate" value={attendancePercent} color={attendancePercent >= 90 ? 'success' : attendancePercent >= 70 ? 'warning' : 'error'} sx={{ height: 8, borderRadius: 4 }} />
            <Typography variant="caption" color="text.secondary">{attendancePercent}% attendance</Typography>
          </Box>

          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <AccessTime sx={{ fontSize: 16, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">Hours Worked</Typography>
              </Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>{totalHours.toFixed(1)}h</Typography>
            </Box>
            <LinearProgress variant="determinate" value={hoursPercent} color="primary" sx={{ height: 8, borderRadius: 4 }} />
            <Typography variant="caption" color="text.secondary">{hoursPercent}% of expected hours</Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  )
}
