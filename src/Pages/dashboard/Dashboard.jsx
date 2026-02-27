import React, { useMemo } from 'react';
import { Typography, Box } from '@mui/material';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import { PieChart, BarChart } from '@mui/x-charts';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import DescriptionIcon from '@mui/icons-material/Description';
import PeopleIcon from '@mui/icons-material/People';
import PaymentIcon from '@mui/icons-material/Payment';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import useAdminDashboard from '../../hooks/SuperAdmin/useAdminDashboard';
import AdminDashboardCard from '../../Components/Common/SuperAdmin/AdminDashboardCard';
import AdminStatsCard from '../../Components/Common/SuperAdmin/AdminStatsCard';
import {
  DashboardContainer,
  DashboardHeader,
  DashboardStatsRow,
  FirstChartsRow,
  SecondChartsRow,
  PayrollChartsRow,
  InvoiceChartItem,
  QuotationChartItem,
  ClientChartItem,
  PaymentChartItem,
  PayrollChartItem,
  StatsCardItem,
  HeaderTitleBox,
} from '../../Components/Common/SuperAdmin/AdminDashboardLayout';
import { useNavigate } from 'react-router-dom';

const num = (v) => v ?? 0;
const arr = (a) => (Array.isArray(a) ? a : []);

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { data, isLoading, isRefreshing, handleRefresh } = useAdminDashboard();

  // ==================== CHART DATA ====================
  const chartData = useMemo(() => {
    const { invoices, quotations, clients, payments, payroll } = data;

    // Define color palettes for each chart
    const invoiceColors = ['#0a3672', '#1a5490', '#2874be', '#3688d9'];
    const quotationColors = ['#10b981', '#059669', '#047857', '#065f46'];
    const clientColors = ['#f59e0b', '#d97706', '#b45309', '#92400e'];
    const payrollColors = ['#dc2626', '#b91c1c', '#991b1b', '#7f1d1d'];

    return {
      invoicePie: arr(invoices.statusBreakdown).map((s, i) => ({
        id: i,
        value: s.count,
        label: s._id,
      })),
      invoiceColors,
      quotationPie: arr(quotations.statusStats).map((s, i) => ({
        id: i,
        value: s.count,
        label: s._id,
      })),
      quotationColors,
      clientPie: arr(clients.statusBreakdown).map((s, i) => ({
        id: i,
        value: s.count,
        label: s._id,
      })),
      clientColors,
      paymentBarX: arr(payments.modeBreakdown).map((m) => m._id),
      paymentBarY: arr(payments.modeBreakdown).map((m) => m.count),
      payrollPie: arr(payroll.categoryBreakdown).map((c, i) => ({
        id: i,
        value: c.count,
        label: c._id,
      })),
      payrollColors,
    };
  }, [data]);

  // ==================== STATS CONFIG ====================
  const statsConfig = [
    {
      title: 'Invoices',
      value: num(data.invoices?.summary?.totalInvoices),
      icon: ReceiptLongIcon,
      color: '#0a3672',
      onClick: () => navigate('/invoicemasterpage')
    },
    {
      title: 'Quotations',
      value: num(data.quotations?.totalQuotations),
      icon: DescriptionIcon,
      color: '#10b981',
      onClick: () => navigate('/quotation')
    },
    {
      title: 'Clients',
      value: num(data.clients?.totalClients),
      icon: PeopleIcon,
      color: '#f59e0b',
      onClick: () => navigate('/company')
    },
    {
      title: 'Payments',
      value: num(data.payments?.summary?.count),
      icon: PaymentIcon,
      color: '#1976d2',
      onClick: () => navigate('/payment')
    },
    {
      title: 'Payroll Entries',
      value: num(data.payroll?.summary?.count),
      icon: AccountBalanceIcon,
      color: '#dc2626',
    },
  ];

  // Custom chart container component for consistent sizing
  const ChartContainer = ({ children }) => (
    <Box sx={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center',
      height: 150, // Reduced height
      width: '100%',
      mt: -1, // Pull chart up slightly
      mb: -1 // Pull chart down slightly to center vertically
    }}>
      <Box sx={{ 
        width: 140, // Fixed width for donut charts
        height: 140, // Fixed height for donut charts
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        {children}
      </Box>
    </Box>
  );

  return (
    <DashboardContainer sx={{ 
      p: { xs: 2, md: 3 },
      '& > *:not(:last-child)': { mb: 2 }
    }}>
      {/* Header with Title */}
      <DashboardHeader sx={{ mb: 2 }}>
        <HeaderTitleBox>
          <Typography
            sx={{
              fontSize: { xs: 22, md: 28 },
              fontWeight: 800,
              color: '#0a3672',
              lineHeight: 1.2,
            }}
          >
            Dashboard
          </Typography>
          <Typography sx={{ 
            fontSize: 13, 
            color: 'rgba(0,0,0,0.6)', 
            mt: 0.3
          }}>
            Welcome back! Here's your business overview.
          </Typography>
        </HeaderTitleBox>
      </DashboardHeader>

      {/* Stats Row */}
      <DashboardStatsRow sx={{ 
        gap: 1.5,
        mb: 2
      }}>
        {statsConfig.map((stat, idx) => (
          <StatsCardItem key={idx} sx={{ flex: 1 }}>
            <AdminStatsCard
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
              color={stat.color}
              isLoading={isLoading}
              onClick={stat.onClick}
            />
          </StatsCardItem>
        ))}
      </DashboardStatsRow>

      {/* First Charts Row - Invoice & Quotation */}
      <FirstChartsRow sx={{ 
        gap: 1.5,
        mb: 2
      }}>
        <InvoiceChartItem sx={{ flex: 1 }}>
          <AdminDashboardCard title="Invoice Overview" isLoading={isLoading}>
            <ChartContainer>
              <PieChart
                series={[
                  {
                    data: chartData.invoicePie,
                    innerRadius: 45, // Larger inner radius for smaller donut hole
                    outerRadius: 65, // Smaller outer radius
                    cornerRadius: 4,
                    paddingAngle: 2,
                    colors: chartData.invoiceColors,
                    cx: 70, // Center x
                    cy: 70, // Center y
                  },
                ]}
                width={140}
                height={140}
                slotProps={{
                  legend: {
                    hidden: true,
                  },
                }}
                margin={{ top: 0, bottom: 0, left: 0, right: 0 }}
              />
            </ChartContainer>
          </AdminDashboardCard>
        </InvoiceChartItem>

        <QuotationChartItem sx={{ flex: 1 }}>
          <AdminDashboardCard title="Quotation Overview" isLoading={isLoading}>
            <ChartContainer>
              <PieChart
                series={[
                  {
                    data: chartData.quotationPie,
                    innerRadius: 45,
                    outerRadius: 65,
                    cornerRadius: 4,
                    paddingAngle: 2,
                    colors: chartData.quotationColors,
                    cx: 70,
                    cy: 70,
                  },
                ]}
                width={140}
                height={140}
                slotProps={{
                  legend: {
                    hidden: true,
                  },
                }}
                margin={{ top: 0, bottom: 0, left: 0, right: 0 }}
              />
            </ChartContainer>
          </AdminDashboardCard>
        </QuotationChartItem>
      </FirstChartsRow>

      {/* Second Charts Row - Client & Payment */}
      <SecondChartsRow sx={{ 
        gap: 1.5,
        mb: 2
      }}>
        <ClientChartItem sx={{ flex: 1 }}>
          <AdminDashboardCard title="Client Overview" isLoading={isLoading}>
            <ChartContainer>
              <PieChart
                series={[
                  {
                    data: chartData.clientPie,
                    innerRadius: 45,
                    outerRadius: 65,
                    cornerRadius: 4,
                    paddingAngle: 2,
                    colors: chartData.clientColors,
                    cx: 70,
                    cy: 70,
                  },
                ]}
                width={140}
                height={140}
                slotProps={{
                  legend: {
                    hidden: true,
                  },
                }}
                margin={{ top: 0, bottom: 0, left: 0, right: 0 }}
              />
            </ChartContainer>
          </AdminDashboardCard>
        </ClientChartItem>

        <PaymentChartItem sx={{ flex: 1 }}>
          <AdminDashboardCard title="Payment Modes" isLoading={isLoading}>
            <Box sx={{ 
              height: 140, 
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              mt: -1,
              mb: -1
            }}>
              <BarChart
                xAxis={[{ 
                  scaleType: 'band', 
                  data: chartData.paymentBarX,
                  tickLabelStyle: {
                    fontSize: 10,
                    angle: -15,
                    textAnchor: 'end'
                  }
                }]}
                yAxis={[{
                  tickLabelStyle: {
                    fontSize: 10
                  }
                }]}
                series={[
                  {
                    data: chartData.paymentBarY,
                    color: '#1976d2',
                  },
                ]}
                width={200}
                height={140}
                slotProps={{
                  legend: {
                    hidden: true,
                  },
                }}
                margin={{ left: 35, right: 10, top: 5, bottom: 25 }}
              />
            </Box>
          </AdminDashboardCard>
        </PaymentChartItem>
      </SecondChartsRow>

      {/* Payroll Charts Row */}
      <PayrollChartsRow sx={{ 
        gap: 1.5
      }}>
        <PayrollChartItem sx={{ flex: 1 }}>
          <AdminDashboardCard
            title="Payroll Expense Categories"
            isLoading={isLoading}
          >
            <ChartContainer>
              <PieChart
                series={[
                  {
                    data: chartData.payrollPie,
                    innerRadius: 45,
                    outerRadius: 65,
                    cornerRadius: 4,
                    paddingAngle: 2,
                    colors: chartData.payrollColors,
                    cx: 70,
                    cy: 70,
                  },
                ]}
                width={140}
                height={140}
                slotProps={{
                  legend: {
                    hidden: true,
                  },
                }}
                margin={{ top: 0, bottom: 0, left: 0, right: 0 }}
              />
            </ChartContainer>
          </AdminDashboardCard>
        </PayrollChartItem>
      </PayrollChartsRow>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </DashboardContainer>
  );
}