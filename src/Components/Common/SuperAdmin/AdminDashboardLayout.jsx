import React from 'react';
import { Box, Grid, Paper } from '@mui/material';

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
      gap: 3,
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
 * HeaderTitleBox - Title and subtitle container
 */
export const HeaderTitleBox = ({ children, ...props }) => (
  <Box {...props}>
    {children}
  </Box>
);

/**
 * DashboardStatsRow - Grid container for stats cards
 */
export const DashboardStatsRow = ({ children, ...props }) => (
  <Grid 
    container 
    spacing={{ xs: 1.5, md: 2 }}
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
export const DashboardChartItem = ({ xs = 12, sm = 6, md = 6, lg = 6, children, ...props }) => (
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
 * FirstChartsRow - First row of charts (Invoice + Quotation)
 */
export const FirstChartsRow = ({ children, ...props }) => (
  <DashboardChartsRow {...props}>
    {children}
  </DashboardChartsRow>
);

/**
 * SecondChartsRow - Second row of charts (Client + Payment)
 */
export const SecondChartsRow = ({ children, ...props }) => (
  <DashboardChartsRow {...props}>
    {children}
  </DashboardChartsRow>
);

/**
 * PayrollChartsRow - Payroll section
 */
export const PayrollChartsRow = ({ children, ...props }) => (
  <DashboardChartsRow {...props}>
    {children}
  </DashboardChartsRow>
);

/**
 * InvoiceChartItem - Invoice chart grid item
 */
export const InvoiceChartItem = ({ children, ...props }) => (
  <DashboardChartItem xs={12} md={6} {...props}>
    {children}
  </DashboardChartItem>
);

/**
 * QuotationChartItem - Quotation chart grid item
 */
export const QuotationChartItem = ({ children, ...props }) => (
  <DashboardChartItem xs={12} md={6} {...props}>
    {children}
  </DashboardChartItem>
);

/**
 * ClientChartItem - Client chart grid item
 */
export const ClientChartItem = ({ children, ...props }) => (
  <DashboardChartItem xs={12} md={6} {...props}>
    {children}
  </DashboardChartItem>
);

/**
 * PaymentChartItem - Payment chart grid item
 */
export const PaymentChartItem = ({ children, ...props }) => (
  <DashboardChartItem xs={12} md={6} {...props}>
    {children}
  </DashboardChartItem>
);

/**
 * PayrollChartItem - Payroll chart grid item
 */
export const PayrollChartItem = ({ children, ...props }) => (
  <DashboardChartItem xs={12} md={6} {...props}>
    {children}
  </DashboardChartItem>
);

/**
 * StatsCardItem - Stats card grid item (responsive: xs=6, sm=4, md=2.4)
 */
export const StatsCardItem = ({ children, ...props }) => (
  <Grid 
    item 
    xs={6}
    sm={4}
    md={2.4}
    {...props}
  >
    {children}
  </Grid>
);
