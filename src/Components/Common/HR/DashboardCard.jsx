import React from 'react';
import { Paper, Box, Typography, Skeleton } from '@mui/material';

export default function DashboardCard({
  title,
  subtitle,
  children,
  loading = false,
  isEmpty = false,
  emptyMessage = 'No data available',
  height = 320,
}) {
  return (
    <Paper
      sx={{
        height,
        borderRadius: 3,
        background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fb 100%)',
        border: '1px solid #e8ecf1',
        display: 'flex',
        flexDirection: 'column',
        p: 3,
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.12)',
          border: '1px solid #dae4eb',
          transform: 'translateY(-4px)',
        },
      }}
    >
      {/* Header */}
      {(title || subtitle) && (
        <Box sx={{ mb: 2.5 }}>
          {title && (
            <Typography
              sx={{
                fontSize: { xs: 14, sm: 15, md: 16 },
                fontWeight: 700,
                color: '#1a202c',
                letterSpacing: '-0.3px',
              }}
            >
              {title}
            </Typography>
          )}
          {subtitle && (
            <Typography
              sx={{
                fontSize: 13,
                color: '#718096',
                mt: 0.5,
              }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>
      )}

      {/* Content */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'auto',
          '&::-webkit-scrollbar': {
            width: '6px',
          },
          '&::-webkit-scrollbar-track': {
            background: 'transparent',
          },
          '&::-webkit-scrollbar-thumb': {
            background: '#cbd5e1',
            borderRadius: '3px',
            '&:hover': {
              background: '#94a3b8',
            },
          },
        }}
      >
        {loading ? (
          <Box sx={{ width: '100%', height: '100%' }}>
            <Skeleton
              variant="rectangular"
              height="100%"
              sx={{ borderRadius: 2 }}
            />
          </Box>
        ) : isEmpty ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#cbd5e1',
              textAlign: 'center',
              gap: 1,
            }}
          >
            <Typography sx={{ fontSize: 14, color: '#94a3b8' }}>
              {emptyMessage}
            </Typography>
          </Box>
        ) : (
          children
        )}
      </Box>
    </Paper>
  );
}
