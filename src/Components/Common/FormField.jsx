import React from 'react';
import { Grid, Box, Typography } from '@mui/material';

const FormField = ({
  label,
  required,
  children,
  xs = 12,
  sm = 6,
  md = 4,
  lg = 4,
  helperText,
  error = false,
}) => (
  <Grid item xs={xs} sm={sm} md={md} lg={lg}>
    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
      {label && (
        <Typography
          variant="body2"
          sx={{
            color: error ? '#dc2626' : '#444',
            mb: 1,
            fontSize: { xs: '0.75rem', sm: '0.875rem', md: '0.875rem' },
            fontWeight: 500,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {label}
          {required && (
            <span style={{ color: '#dc2626', marginLeft: '4px' }}>*</span>
          )}
        </Typography>
      )}
      {children}
      {helperText && (
        <Typography
          variant="caption"
          sx={{
            color: error ? '#dc2626' : '#9ca3af',
            mt: 0.5,
            fontSize: '0.75rem',
          }}
        >
          {helperText}
        </Typography>
      )}
    </Box>
  </Grid>
);

export default FormField;
