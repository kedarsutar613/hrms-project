import React, { useCallback, useEffect, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Divider,
} from "@mui/material";
import { AdminDashboardService } from "../../API/SuperAdmin/Admindash.Service";

const admindashboardService = new AdminDashboardService();

export default function VacancyProcess() {
  const [invoiceAnalytics, setInvoiceAnalytics] = useState(null);
  const [quotationAnalytics, setQuotationAnalytics] = useState(null);
  const [firmAnalytics, setFirmAnalytics] = useState(null);
  const [paymentAnalytics, setPaymentAnalytics] = useState(null);
  const [payrollAnalytics, setPayrollAnalytics] = useState(null);

  const fetchDashboard = useCallback(async () => {
    try {
      const [
        invoiceData,
        quotationData,
        firmData,
        paymentData,
        payrollData,
      ] = await Promise.all([
        admindashboardService.getInvoiceAnalytics(),
        admindashboardService.getQuotationAnalytics(),
        admindashboardService.getFirmAnalytics(),
        admindashboardService.getPaymentAnalytics(),
        admindashboardService.getPayrollAnalytics(),
      ]);

      setInvoiceAnalytics(invoiceData);
      setQuotationAnalytics(quotationData);
      setFirmAnalytics(firmData);
      setPaymentAnalytics(paymentData);
      setPayrollAnalytics(payrollData);
    } catch (err) {
      console.error("Admin dashboard fetch error:", err);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const processColumns = [
    { title: "Invoices", candidates: invoiceAnalytics ? [invoiceAnalytics] : [] },
    { title: "Quotations", candidates: quotationAnalytics ? [quotationAnalytics] : [] },
    { title: "Clients", candidates: firmAnalytics ? [firmAnalytics] : [] },
    { title: "Payments", candidates: paymentAnalytics ? [paymentAnalytics] : [] },
    { title: "Payroll", candidates: payrollAnalytics ? [payrollAnalytics] : [] },
  ];

  return (
    <Box sx={{ p: 3, backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <Box sx={{ display: "flex", gap: 2, overflowX: "auto" }}>
        {processColumns.map((column, index) => (
          <Paper
            key={index}
            sx={{
              minWidth: 240,
              p: 2,
              borderRadius: 2,
              border: "1px solid #e0e0e0",
            }}
          >
            <Typography fontWeight={600}>{column.title}</Typography>
            <Divider sx={{ my: 1 }} />

            {column.candidates.length === 0 ? (
              <Typography
                variant="body2"
                color="text.secondary"
                fontStyle="italic"
              >
                No data
              </Typography>
            ) : (
              column.candidates.map((item, i) => (
                <Box key={i}>
                  {/* 📄 INVOICE */}
                  {item?.summary && item?.statusBreakdown && (
                    <>
                      <Typography fontSize={13}>
                        Total Invoices: {item.summary.totalInvoices}
                      </Typography>
                      <Divider sx={{ my: 1 }} />
                      {item.statusBreakdown.map((s, idx) => (
                        <Typography key={idx} fontSize={12}>
                          {s._id}: {s.count}
                        </Typography>
                      ))}
                    </>
                  )}

                  {/* 📊 QUOTATIONS */}
                  {item?.totalQuotations && item?.statusStats && (
                    <>
                      <Typography fontSize={13}>
                        Total Quotations: {item.totalQuotations}
                      </Typography>
                      <Divider sx={{ my: 1 }} />
                      {item.statusStats.map((s, idx) => (
                        <Typography key={idx} fontSize={12}>
                          {s._id}: {s.count}
                        </Typography>
                      ))}
                    </>
                  )}

                  {/* 🏢 CLIENTS */}
                  {item?.totalClients && item?.statusBreakdown && (
                    <>
                      <Typography fontSize={13}>
                        Total Clients: {item.totalClients}
                      </Typography>
                      <Divider sx={{ my: 1 }} />
                      {item.statusBreakdown.map((s, idx) => (
                        <Typography key={idx} fontSize={12}>
                          {s._id}: {s.count}
                        </Typography>
                      ))}
                    </>
                  )}

                  {/* 💳 PAYMENTS */}
                  {item?.modeBreakdown && (
                    <>
                      <Typography fontSize={13}>
                        Payments: {item.summary?.count}
                      </Typography>
                      <Divider sx={{ my: 1 }} />
                      {item.modeBreakdown.map((m, idx) => (
                        <Typography key={idx} fontSize={12}>
                          {m._id}: {m.count}
                        </Typography>
                      ))}
                    </>
                  )}

                  {/* 💰 PAYROLL */}
                  {item?.categoryBreakdown && (
                    <>
                      <Typography fontSize={13}>
                        Expenses: {item.summary?.count}
                      </Typography>
                      <Divider sx={{ my: 1 }} />
                      {item.categoryBreakdown.map((c, idx) => (
                        <Typography key={idx} fontSize={12}>
                          {c._id}: {c.count}
                        </Typography>
                      ))}
                    </>
                  )}
                </Box>
              ))
            )}
          </Paper>
        ))}
      </Box>
    </Box>
  );
}
