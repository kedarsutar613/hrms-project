import React from 'react';
import { Card, CardContent, CardActions, Typography, Box, Button, Stack, Chip } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import WorkIcon from '@mui/icons-material/Work';
import PeopleIcon from '@mui/icons-material/People';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import StatusChip from './StatusChip';

export default function JobCard({ job, onView, onEdit, onDelete, showActions = true }) {
  const daysLeft = job.closeDate
    ? Math.max(0, Math.ceil((new Date(job.closeDate) - new Date()) / (1000 * 60 * 60 * 24)))
    : null;

  return (
    <Card variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
          <Typography variant="subtitle1" fontWeight={700} sx={{ lineHeight: 1.3 }}>
            {job.title}
          </Typography>
          <StatusChip status={job.status} />
        </Box>

        <Typography variant="caption" color="text.secondary" sx={{ mb: 1.5, display: 'block' }}>
          JOB-{job.jobId}
        </Typography>

        <Stack spacing={0.8}>
          {job.location && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <LocationOnIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary">{job.location}</Typography>
            </Box>
          )}
          {job.employmentType && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <WorkIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary">{job.employmentType}</Typography>
            </Box>
          )}
          {job.vacancies && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <PeopleIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary">{job.vacancies} {job.vacancies === 1 ? 'vacancy' : 'vacancies'}</Typography>
            </Box>
          )}
          {job.closeDate && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <CalendarTodayIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary">
                Closes: {new Date(job.closeDate).toLocaleDateString('en-IN')}
                {daysLeft !== null && job.status === 'Active' && ` (${daysLeft}d left)`}
              </Typography>
            </Box>
          )}
        </Stack>

        {job.salaryRange && (
          <Chip label={job.salaryRange} size="small" variant="outlined" sx={{ mt: 1.5 }} />
        )}
        {job.department?.name && (
          <Chip label={job.department.name} size="small" sx={{ mt: 1, ml: 0.5 }} />
        )}
      </CardContent>

      {showActions && (
        <CardActions sx={{ px: 2, pb: 1.5 }}>
          <Button size="small" onClick={() => onView?.(job)}>View</Button>
          {onEdit && <Button size="small" onClick={() => onEdit(job)}>Edit</Button>}
          {onDelete && <Button size="small" color="error" onClick={() => onDelete(job)}>Delete</Button>}
        </CardActions>
      )}
    </Card>
  );
}
