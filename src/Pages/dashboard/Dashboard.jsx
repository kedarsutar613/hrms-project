import React, { useCallback, useEffect, useState } from 'react';
import { Box, Paper, Typography, Grid, Chip } from '@mui/material';
import { PieChart, BarChart } from '@mui/x-charts';
import { AdminDashboardService } from '../../API/SuperAdmin/Admindash.Service';

const admindashboardService = new AdminDashboardService();

/* ---------- HELPERS ---------- */
const arr = (v) => (Array.isArray(v) ? v : []);

export default function AdminDashboard() {
  const [invoice, setInvoice] = useState({});
  const [quotation, setQuotation] = useState({});
  const [client, setClient] = useState({});
  const [payment, setPayment] = useState({});
  const [payroll, setPayroll] = useState({});

  const fetchDashboard = useCallback(async () => {
    try {
      const [invoiceData, quotationData, firmData, paymentData, payrollData] =
        await Promise.all([
          admindashboardService.getInvoiceAnalytics(),
          admindashboardService.getQuotationAnalytics(),
          admindashboardService.getFirmAnalytics(),
          admindashboardService.getPaymentAnalytics(),
          admindashboardService.getPayrollAnalytics(),
        ]);

      setInvoice(invoiceData || {});
      setQuotation(quotationData || {});
      setClient(firmData || {});
      setPayment(paymentData || {});
      setPayroll(payrollData || {});
    } catch (err) {
      console.error('Admin dashboard error:', err);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  /* ---------- CHART DATA ---------- */
  const invoicePie = arr(invoice.statusBreakdown).map((s, i) => ({
    id: i,
    value: s.count,
    label: s._id,
  }));

  const quotationPie = arr(quotation.statusStats).map((s, i) => ({
    id: i,
    value: s.count,
    label: s._id,
  }));

  const clientPie = arr(client.statusBreakdown).map((s, i) => ({
    id: i,
    value: s.count,
    label: s._id,
  }));

  const paymentBarX = arr(payment.modeBreakdown).map((m) => m._id);
  const paymentBarY = arr(payment.modeBreakdown).map((m) => m.count);

  const payrollPie = arr(payroll.categoryBreakdown).map((c, i) => ({
    id: i,
    value: c.count,
    label: c._id,
  }));

  return (
    <Box
      sx={{
        height: 'calc(100vh - 70px)', // ✅ header safe
        backgroundColor: '#f5f6fa',
        px: 2,
        py: 1.5,
        overflow: 'hidden', // ✅ no scroll
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
      }}
    >
      {/* ================= SUMMARY ================= */}
      <Grid container spacing={1}>
        <SummaryCard title="Invoices" value={invoice.summary?.totalInvoices} />
        <SummaryCard title="Quotations" value={quotation.totalQuotations} />
        <SummaryCard title="Clients" value={client.totalClients} />
        <SummaryCard title="Payments" value={payment.summary?.count} />
        <SummaryCard title="Payroll Entries" value={payroll.summary?.count} />
      </Grid>

      {/* ================= CHARTS ROW 1 ================= */}
      <Grid container spacing={1} sx={{ flex: 1 }}>
        <DashboardCard title="Invoice Overview">
          <PieChart
            series={[{ data: invoicePie, innerRadius: 60 }]}
            height={170}
          />
        </DashboardCard>

        <DashboardCard title="Quotation Overview">
          <PieChart
            series={[{ data: quotationPie, innerRadius: 60 }]}
            height={170}
          />
        </DashboardCard>
      </Grid>

      {/* ================= CHARTS ROW 2 ================= */}
      <Grid container spacing={1} sx={{ flex: 1 }}>
        <DashboardCard title="Client Overview">
          <PieChart
            series={[{ data: clientPie, innerRadius: 60 }]}
            height={170}
          />
        </DashboardCard>

        <DashboardCard title="Payment Modes">
          <BarChart
            xAxis={[{ scaleType: 'band', data: paymentBarX }]}
            series={[{ data: paymentBarY }]}
            height={170}
          />
        </DashboardCard>
      </Grid>

      {/* ================= PAYROLL ================= */}
      <Grid
        container
        spacing={1}
        sx={{ flex: 1, marginLeft: '750px', marginTop: '-300px' }}
      >
        <DashboardCard title="Payroll Expense Categories">
          <PieChart
            series={[{ data: payrollPie, innerRadius: 65 }]}
            height={170}
          />
        </DashboardCard>
      </Grid>
    </Box>
  );
}

/* ================= COMPONENTS ================= */

const SummaryCard = ({ title, value }) => (
  <Grid item xs={6} sm={4} md={2.4}>
    <Paper
      sx={{
        p: 1,
        borderRadius: 2,
        backgroundColor: '#fff',
        boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
        height: 120,
        width: 150,
        // ✅ compact
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      <Typography fontSize={25} color="text.secondary" fontWeight={600}>
        {title}
      </Typography>
      <Typography fontSize={25} fontWeight={700}>
        {value ?? 0}
      </Typography>
    </Paper>
  </Grid>
);

const DashboardCard = ({ title, children }) => (
  <Grid item xs={12} md={6}>
    <Paper sx={card}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
        <Typography fontSize={14} fontWeight={600}>
          {title}
        </Typography>
        <Chip label="This Month" size="small" />
      </Box>
      {children}
    </Paper>
  </Grid>
);

/* ================= STYLES ================= */

const card = {
  p: 1.5,
  borderRadius: 2,
  height: '100%',
  backgroundColor: '#fff',
  boxShadow: '0 6px 18px rgba(0,0,0,0.06)',
};
