import React from 'react';
import { Timeline, TimelineItem, TimelineSeparator, TimelineConnector, TimelineContent, TimelineDot, TimelineOppositeContent } from '@mui/lab';
import { Typography, Box, Rating } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import PauseCircleIcon from '@mui/icons-material/PauseCircle';

const iconMap = {
  Passed: <CheckCircleIcon sx={{ fontSize: 16 }} />,
  Failed: <CancelIcon sx={{ fontSize: 16 }} />,
  'On-Hold': <PauseCircleIcon sx={{ fontSize: 16 }} />,
};

const colorMap = {
  Passed: 'success',
  Failed: 'error',
  'On-Hold': 'warning',
};

export default function InterviewTimeline({ logs = [] }) {
  if (logs.length === 0) {
    return <Typography color="text.secondary" sx={{ py: 2 }}>No interview rounds completed yet.</Typography>;
  }

  return (
    <Timeline position="alternate">
      {logs.map((log, i) => (
        <TimelineItem key={i}>
          <TimelineOppositeContent color="text.secondary" sx={{ fontSize: '0.8rem', pt: 2 }}>
            {log.date ? new Date(log.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
          </TimelineOppositeContent>
          <TimelineSeparator>
            <TimelineDot color={colorMap[log.decision] || 'grey'}>
              {iconMap[log.decision] || null}
            </TimelineDot>
            {i < logs.length - 1 && <TimelineConnector />}
          </TimelineSeparator>
          <TimelineContent>
            <Box>
              <Typography variant="subtitle2" fontWeight={600}>
                {log.roundName || `Round ${log.roundOrder || i + 1}`}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {log.interviewer?.firstName
                  ? `${log.interviewer.firstName} ${log.interviewer.lastName || ''}`
                  : 'Unknown'}
              </Typography>
              {log.rating && <Rating value={log.rating} readOnly size="small" sx={{ mt: 0.5 }} />}
              {log.feedback && (
                <Typography variant="body2" sx={{ mt: 0.5, fontStyle: 'italic' }}>
                  "{log.feedback}"
                </Typography>
              )}
            </Box>
          </TimelineContent>
        </TimelineItem>
      ))}
    </Timeline>
  );
}
