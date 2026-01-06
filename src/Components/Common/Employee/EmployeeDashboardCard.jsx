import React from 'react';
import { Paper, Typography, Divider, Box, Skeleton } from '@mui/material';

/**
 * EmployeeDashboardCard - Reusable chart card with loading skeleton support
 * Used for: Attendance Overview, Leave Balance, Timesheet Summary, Today Status
 */
export default function EmployeeDashboardCard({
  title,
  children,
  isLoading = false,
  height = 220,
}) {
  return (
    <Paper
      sx={{
        p: 2,
        borderRadius: 2.5,
        height: height,
        backgroundColor: '#fff',
        boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
        display: 'flex',
        flexDirection: 'column',
        border: '1px solid rgba(10, 54, 114, 0.08)',
        transition: 'all 0.3s ease',
        '&:hover': {
          boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
          transform: 'translateY(-2px)',
        },
      }}
    >
      {/* Header */}
      <Box sx={{ mb: 1.5 }}>
        <Typography
          sx={{
            fontSize: { xs: 13, sm: 14 },
            fontWeight: 700,
            color: '#0a3672',
            letterSpacing: '0.3px',
          }}
        >
          {title}
        </Typography>
        <Divider sx={{ mt: 1, opacity: 0.5 }} />
      </Box>

      {/* Content */}
      <Box sx={{ flex: 1, overflow: 'hidden' }}>
        {isLoading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Skeleton variant="rectangular" height={40} />
            <Skeleton variant="rectangular" height={40} />
            <Skeleton variant="rectangular" height={40} />
          </Box>
        ) : (
          children
        )}
      </Box>
    </Paper>
  );
}
