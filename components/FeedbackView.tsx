'use client'

import { Card, CardContent, Typography, Box, Rating, Divider, Stack, Chip, Avatar } from '@mui/material'
import { Feedback, Star } from '@mui/icons-material'
import { Feedback as FeedbackType } from '@/types'

const ratingLabels: Record<string, string> = {
  punctuality_rating: 'Punctuality',
  work_quality_rating: 'Work Quality',
  communication_rating: 'Communication',
  teamwork_rating: 'Teamwork',
  initiative_rating: 'Initiative',
}

export default function FeedbackView({ feedbacks }: { feedbacks: FeedbackType[] }) {
  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
          <Feedback color="primary" />
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Feedback Received</Typography>
        </Box>

        {feedbacks.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
            No feedback received yet.
          </Typography>
        ) : (
          <Stack spacing={2}>
            {feedbacks.map((fb) => (
              <Box key={fb.id} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ width: 28, height: 28, bgcolor: 'secondary.main', fontSize: 12 }}>
                      {fb.reviewer?.full_name?.charAt(0) || '?'}
                    </Avatar>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{fb.reviewer?.full_name || 'Admin'}</Typography>
                      <Typography variant="caption" color="text.secondary">{fb.reviewer?.role?.toUpperCase()}</Typography>
                    </Box>
                  </Box>
                  <Box sx={{ textAlign: 'right' }}>
                    <Chip icon={<Star sx={{ fontSize: '14px !important' }} />} label={`${fb.overall_rating}/5`} color="primary" size="small" />
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      {new Date(fb.date).toLocaleDateString()}
                    </Typography>
                  </Box>
                </Box>

                <Divider sx={{ mb: 1.5 }} />

                <Stack spacing={0.75} sx={{ mb: 1.5 }}>
                  {(Object.keys(ratingLabels) as Array<keyof typeof ratingLabels>).map((key) => (
                    <Box key={key} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="caption" color="text.secondary">{ratingLabels[key]}</Typography>
                      <Rating value={fb[key as keyof FeedbackType] as number} readOnly size="small" />
                    </Box>
                  ))}
                </Stack>

                {fb.remarks && (
                  <Box sx={{ mt: 1, p: 1.5, bgcolor: 'action.hover', borderRadius: 1.5 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>Remarks</Typography>
                    <Typography variant="body2">{fb.remarks}</Typography>
                  </Box>
                )}
                {fb.goals_next_month && (
                  <Box sx={{ mt: 1, p: 1.5, bgcolor: 'action.selected', borderRadius: 1.5 }}>
                    <Typography variant="caption" color="primary.main" sx={{ fontWeight: 600 }}>Goals for Next Month</Typography>
                    <Typography variant="body2">{fb.goals_next_month}</Typography>
                  </Box>
                )}
              </Box>
            ))}
          </Stack>
        )}
      </CardContent>
    </Card>
  )
}
