import React from 'react';
import { Chip } from '@mui/material';

const colorMap = {
  Applied: { bg: '#e3f2fd', color: '#1565c0' },
  Screening: { bg: '#fff3e0', color: '#e65100' },
  Shortlisted: { bg: '#e8f5e9', color: '#2e7d32' },
  Interview: { bg: '#f3e5f5', color: '#7b1fa2' },
  Offered: { bg: '#e0f7fa', color: '#00695c' },
  Hired: { bg: '#c8e6c9', color: '#1b5e20' },
  Rejected: { bg: '#ffebee', color: '#c62828' },
  Withdrawn: { bg: '#efebe9', color: '#4e342e' },
  Active: { bg: '#e8f5e9', color: '#2e7d32' },
  Closed: { bg: '#ffebee', color: '#c62828' },
  Draft: { bg: '#f5f5f5', color: '#616161' },
  'On-Hold': { bg: '#fff8e1', color: '#f57f17' },
  Passed: { bg: '#e8f5e9', color: '#2e7d32' },
  Failed: { bg: '#ffebee', color: '#c62828' },
};

export default function StatusChip({ status, size = 'small', ...props }) {
  const colors = colorMap[status] || { bg: '#f5f5f5', color: '#616161' };
  return (
    <Chip
      label={status}
      size={size}
      sx={{
        backgroundColor: colors.bg,
        color: colors.color,
        fontWeight: 600,
        fontSize: '0.75rem',
        ...props.sx,
      }}
      {...props}
    />
  );
}
