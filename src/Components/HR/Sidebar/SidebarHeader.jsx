import { Box, Typography } from '@mui/material';

export default function SidebarHeader() {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 2,
        backgroundColor: '#f8f9fa',
        borderBottom: '1px solid #e0e0e0',
      }}
    >
      <Typography variant="h6" fontWeight="bold">
        HRMS
      </Typography>
    </Box>
  );
}