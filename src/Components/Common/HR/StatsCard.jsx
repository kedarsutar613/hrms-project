import React from 'react';
import { Paper, Box, Typography, Skeleton } from '@mui/material';

export default function StatsCard({
  title,
  value = 0,
  icon: Icon,
  color = '#1976d2',
  loading = false,
  trend,
  trendLabel,
}) {
  const iconBg = `${color}15`; // 6% opacity

  return (
    <Paper
      sx={{
        p: 2.5,
        borderRadius: 2.5,
        background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fb 100%)',
        border: '1px solid #e8ecf1',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
        '&:hover': {
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.12)',
          border: '1px solid #dae4eb',
          transform: 'translateY(-4px)',
        },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}
      >
        {/* Left Content */}
        <Box sx={{ flex: 1 }}>
          <Typography
            sx={{
              fontSize: 13,
              color: '#718096',
              fontWeight: 500,
              mb: 1,
            }}
          >
            {title}
          </Typography>

          {loading ? (
            <>
              <Skeleton width="60%" height={32} sx={{ mb: 1 }} />
              <Skeleton width="40%" height={16} />
            </>
          ) : (
            <>
              <Typography
                sx={{
                  fontSize: 28,
                  fontWeight: 800,
                  color: '#1a202c',
                  lineHeight: 1,
                  mb: 0.5,
                }}
              >
                {typeof value === 'number' ? value.toLocaleString() : value}
              </Typography>

              {trend && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Typography
                    sx={{
                      fontSize: 12,
                      color: trend > 0 ? '#16a34a' : '#dc2626',
                      fontWeight: 600,
                    }}
                  >
                    {trend > 0 ? '+' : ''}
                    {trend}%
                  </Typography>
                  {trendLabel && (
                    <Typography
                      sx={{
                        fontSize: 12,
                        color: '#718096',
                      }}
                    >
                      {trendLabel}
                    </Typography>
                  )}
                </Box>
              )}
            </>
          )}
        </Box>

        {/* Icon */}
        {Icon && (
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              background: iconBg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color,
              flexShrink: 0,
            }}
          >
            <Icon sx={{ fontSize: 24 }} />
          </Box>
        )}
      </Box>
    </Paper>
  );
}
