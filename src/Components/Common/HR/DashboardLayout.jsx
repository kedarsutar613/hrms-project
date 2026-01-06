import React from 'react';
import { Box, Grid, Paper, Typography } from '@mui/material';
import LoginRoundedIcon from '@mui/icons-material/LoginRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';

/**
 * DashboardContainer - Main dashboard wrapper with gradient background
 */
export const DashboardContainer = ({ children, ...props }) => (
  <Box
    sx={{
      minHeight: 'calc(100vh - 70px)',
      background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
      p: { xs: 2, sm: 2.5, md: 3.5 },
      display: 'flex',
      flexDirection: 'column',
      gap: 3.5,
      ...props?.sx,
    }}
    {...props}
  >
    {children}
  </Box>
);

/**
 * DashboardHeader - Header section with title and actions
 */
export const DashboardHeader = ({ children, ...props }) => (
  <Box 
    sx={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'flex-start',
      flexWrap: 'wrap',
      gap: 2,
      ...props?.sx,
    }}
    {...props}
  >
    {children}
  </Box>
);

/**
 * DashboardStatsRow - Grid container for stats and action cards
 */
export const DashboardStatsRow = ({ children, ...props }) => (
  <Grid 
    container 
    spacing={{ xs: 2, md: 3.5 }}
    {...props}
  >
    {children}
  </Grid>
);

/**
 * DashboardChartsRow - Grid container for chart sections
 */
export const DashboardChartsRow = ({ children, ...props }) => (
  <Grid 
    container 
    spacing={{ xs: 2, md: 2.5}} 
    sx={{ flex: 1, ...props?.sx }}
    {...props}
  >
    {children}
  </Grid>
);

/**
 * DashboardChartItem - Grid item for individual charts
 */
export const DashboardChartItem = ({ xs = 12, sm = 6, md = 6, lg = 4, children, ...props }) => (
  <Grid 
    item 
    xs={xs} 
    sm={sm} 
    md={md} 
    lg={lg}
    {...props}
  >
    {children}
  </Grid>
);

/**
 * HeaderTitleBox - Title and subtitle container
 */
export const HeaderTitleBox = ({ children, ...props }) => (
  <Box {...props}>
    {children}
  </Box>
);

/**
 * PrimaryChartsRow - Primary charts section (Employee & Attendance)
 */
export const PrimaryChartsRow = ({ children, ...props }) => (
  <DashboardChartsRow {...props}>
    {children}
  </DashboardChartsRow>
);

/**
 * SecondaryChartsRow - Secondary charts section (Leave, Department, Payroll)
 */
export const SecondaryChartsRow = ({ children, ...props }) => (
  <DashboardChartsRow {...props}>
    {children}
  </DashboardChartsRow>
);

/**
 * EmployeeAnalyticsItem - Employee analytics chart container (7 cols on lg)
 */
export const EmployeeAnalyticsItem = ({ children, ...props }) => (
  <DashboardChartItem xs={12} lg={7} {...props}>
    {children}
  </DashboardChartItem>
);

/**
 * AttendanceItem - Attendance chart container (5 cols on lg)
 */
export const AttendanceItem = ({ children, ...props }) => (
  <DashboardChartItem xs={12} lg={5} {...props}>
    {children}
  </DashboardChartItem>
);

/**
 * LeaveOverviewItem - Leave chart container (4 cols on lg)
 */
export const LeaveOverviewItem = ({ children, ...props }) => (
  <DashboardChartItem xs={12} md={6} lg={4} {...props}>
    {children}
  </DashboardChartItem>
);

/**
 * DepartmentOverviewItem - Department chart container (4 cols on lg)
 */
export const DepartmentOverviewItem = ({ children, ...props }) => (
  <DashboardChartItem xs={12} md={6} lg={4} {...props}>
    {children}
  </DashboardChartItem>
);

/**
 * PayrollOverviewItem - Payroll chart container (4 cols on lg)
 */
export const PayrollOverviewItem = ({ children, ...props }) => (
  <DashboardChartItem xs={12} md={6} lg={6} {...props}>
    {children}
  </DashboardChartItem>
);

/**
 * ClockInOutCard - Clock in/out action card with glassmorphic design
 */
export const ClockInOutCard = ({ 
  isPunchedIn, 
  onActionClick 
}) => (
  <Paper
    onClick={onActionClick}
    sx={{
      height: '100%',
      borderRadius: 3,
      background: isPunchedIn
        ? 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)'
        : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: isPunchedIn
        ? '0 8px 24px rgba(220, 38, 38, 0.2)'
        : '0 8px 24px rgba(16, 185, 129, 0.2)',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      cursor: 'pointer',
      border: '1px solid rgba(255,255,255,0.15)',
      position: 'relative',
      overflow: 'hidden',
      '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'radial-gradient(circle at 30% 50%, rgba(255,255,255,0.1), transparent)',
        pointerEvents: 'none',
      },
      '&:hover': {
        boxShadow: isPunchedIn
          ? '0 16px 40px rgba(220, 38, 38, 0.3)'
          : '0 16px 40px rgba(16, 185, 129, 0.3)',
        transform: 'translateY(-6px)',
        border: '1px solid rgba(255,255,255,0.25)',
      },
    }}
  >
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1.5,
        position: 'relative',
        zIndex: 1,
      }}
    >
      <Box
        sx={{
          width: 70,
          height: 70,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '2.5px solid rgba(255,255,255,0.4)',
          backdropFilter: 'blur(4px)',
          transition: 'all 0.3s ease',
          '&:hover': {
            background: 'rgba(255,255,255,0.3)',
            border: '2.5px solid rgba(255,255,255,0.5)',
            transform: 'scale(1.05)',
          },
        }}
      >
        {isPunchedIn ? (
          <LogoutRoundedIcon sx={{ fontSize: 30, color: '#fff' }} />
        ) : (
          <LoginRoundedIcon sx={{ fontSize: 30, color: '#fff' }} />
        )}
      </Box>
      <Typography
        sx={{
          fontSize: 14,
          color: 'rgba(255,255,255,0.95)',
          fontWeight: 700,
          letterSpacing: '0.3px',
        }}
      >
        {isPunchedIn ? 'Clock Out' : 'Clock In'}
      </Typography>
    </Box>
  </Paper>
);

/**
 * StatsCardItem - Stats card grid item (3 cols on md, 6 cols on sm)
 */
export const StatsCardItem = ({ children, ...props }) => (
  <Grid 
    item 
    xs={12} 
    sm={6} 
    md={3}
    {...props}
  >
    {children}
  </Grid>
);

/**
 * ClockInOutCardItem - Clock in/out button grid item (3 cols on md, 6 cols on sm)
 */
export const ClockInOutCardItem = ({ children, ...props }) => (
  <Grid 
    item 
    xs={12} 
    sm={6} 
    md={3}
    {...props}
  >
    {children}
  </Grid>
);
