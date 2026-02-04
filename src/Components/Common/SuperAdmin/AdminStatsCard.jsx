import React from 'react';
import { Paper, Typography, Box, Skeleton } from '@mui/material';

/**
 * AdminStatsCard - Reusable stats card with icon support
 * Used for: Invoices, Quotations, Clients, Payments, Payroll Entries
 */
export default function AdminStatsCard({
  title,
  value,
  icon: Icon,
  color = '#0a3672',
  isLoading = false,
  onClick,
}) {
  return (
  <Paper
  onClick={onClick}
  sx={{
    p: 2,
    height: '100%',
    borderRadius: 2.5,
    backgroundColor: '#fff',
    boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    border: `1px solid rgba(${color === '#0a3672' ? '10, 54, 114' : '16, 185, 129'}, 0.15)`,
    transition: 'all 0.3s ease',

    cursor: onClick ? 'pointer' : 'default',

    '&:hover': {
      boxShadow: onClick ? '0 8px 24px rgba(0,0,0,0.12)' : undefined,
      transform: onClick ? 'translateY(-4px)' : 'none',
      borderColor: onClick ? color : undefined,
    },
  }}
>

      {/* Icon + Label */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          mb: 1.5,
        }}
      >
        <Typography
          sx={{
            fontSize: { xs: 11, sm: 12 },
            fontWeight: 600,
            color: 'rgba(0,0,0,0.6)',
            letterSpacing: '0.3px',
            flex: 1,
            pr: 1,
            lineHeight: 1.3,
          }}
        >
          {title}
        </Typography>
        {Icon && (
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 1.5,
              background: `${color}15`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Icon sx={{ fontSize: 20, color }} />
          </Box>
        )}
      </Box>

      {/* Value */}
      {isLoading ? (
        <Skeleton variant="text" width="60%" height={32} />
      ) : (
        <Typography
          sx={{
            fontSize: { xs: 20, sm: 24 },
            fontWeight: 800,
            color: color,
            lineHeight: 1,
          }}
        >
          {value ?? 0}
        </Typography>
      )}
    </Paper>
  );
}
