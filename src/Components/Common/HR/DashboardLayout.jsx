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
  <Grid container spacing={{ xs: 2, md: 3.5 }} {...props}>
    {children}
  </Grid>
);

/**
 * DashboardChartsRow - Grid container for chart sections
 */
export const DashboardChartsRow = ({ children, ...props }) => (
  <Grid
    container
    spacing={{ xs: 2, md: 2.5 }}
    sx={{ flex: 1, ...props?.sx }}
    {...props}
  >
    {children}
  </Grid>
);

/**
 * DashboardChartItem - Grid item for individual charts
 */
export const DashboardChartItem = ({
  xs = 12,
  sm = 6,
  md = 6,
  lg = 4,
  children,
  ...props
}) => (
  <Grid item xs={xs} sm={sm} md={md} lg={lg} {...props}>
    {children}
  </Grid>
);

/**
 * HeaderTitleBox - Title and subtitle container
 */
export const HeaderTitleBox = ({ children, ...props }) => (
  <Box {...props}>{children}</Box>
);

/**
 * PrimaryChartsRow - Primary charts section (Employee & Attendance)
 */
export const PrimaryChartsRow = ({ children, ...props }) => (
  <DashboardChartsRow {...props}>{children}</DashboardChartsRow>
);

/**
 * SecondaryChartsRow - Secondary charts section (Leave, Department, Payroll)
 */
export const SecondaryChartsRow = ({ children, ...props }) => (
  <DashboardChartsRow {...props}>{children}</DashboardChartsRow>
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


export const ClockInOutCard = ({ isPunchedIn, onActionClick }) => {
  const isCheckout = isPunchedIn;

  return (
    <Paper
      sx={{
        height: '100%',
        borderRadius: 3,
        border: '1px solid #e2e8f0',
        background: '#ffffff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 0,
      }}
    >
      <Box
        component="button"
        onClick={onActionClick}
        sx={{
          width: '100%',
          height: '100%',
          borderRadius: 2,
          border: 'none',
          outline: 'none',
          cursor: 'pointer',
          fontSize: 15,
          fontWeight: 700,
          letterSpacing: '.3px',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1,
          transition: 'all .25s ease',

          /* state color */
          background: isCheckout ? '#ef4444' : '#10b981',

          /* hover */
          '&:hover': {
            background: isCheckout ? '#dc2626' : '#059669',
            boxShadow: '0 10px 22px rgba(0,0,0,.15)',
          },

          /* active */
          '&:active': {
            transform: 'scale(.98)',
          },
        }}
      >
        {isCheckout ? (
          <LogoutRoundedIcon sx={{ fontSize: 20 }} />
        ) : (
          <LoginRoundedIcon sx={{ fontSize: 20 }} />
        )}

        {isCheckout ? 'Check Out' : 'Check In'}
      </Box>
    </Paper>
  );
};






/**
 * StatsCardItem - Stats card grid item (3 cols on md, 6 cols on sm)
 */
export const StatsCardItem = ({ children, ...props }) => (
  <Grid item xs={12} sm={6} md={3} {...props}>
    {children}
  </Grid>
);

/**
 * ClockInOutCardItem - Clock in/out button grid item (3 cols on md, 6 cols on sm)
 */
export const ClockInOutCardItem = ({ children, ...props }) => (
  <Grid item xs={12} sm={6} md={3} {...props}>
    {children}
  </Grid>
);
