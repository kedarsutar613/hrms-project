import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { AdminDashboardApi } from '../../API/SuperAdmin/dashboard.api';

const apiClient = new AdminDashboardApi();

/**
 * Custom hook for Admin Dashboard data fetching and state management
 * Handles: invoices, quotations, clients, payments, payroll analytics
 */
export default function useAdminDashboard() {
  // ==================== STATE ====================
  const [isRefreshing, setIsRefreshing] = useState(false);

  // ==================== QUERIES ====================
  const invoiceQuery = useQuery({
    queryKey: ['adminDashboard', 'invoices'],
    queryFn: () => apiClient.getInvoiceAnalytics(),
    staleTime: 60000,
  });

  const quotationQuery = useQuery({
    queryKey: ['adminDashboard', 'quotations'],
    queryFn: () => apiClient.getQuotationAnalytics(),
    staleTime: 60000,
  });

  const clientQuery = useQuery({
    queryKey: ['adminDashboard', 'clients'],
    queryFn: () => apiClient.getClientAnalytics(),
    staleTime: 60000,
  });

  const paymentQuery = useQuery({
    queryKey: ['adminDashboard', 'payments'],
    queryFn: () => apiClient.getPaymentAnalytics(),
    staleTime: 60000,
  });

  const payrollQuery = useQuery({
    queryKey: ['adminDashboard', 'payroll'],
    queryFn: () => apiClient.getPayrollAnalytics(),
    staleTime: 60000,
  });

  // ==================== HANDLERS ====================
  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      await Promise.all([
        invoiceQuery.refetch(),
        quotationQuery.refetch(),
        clientQuery.refetch(),
        paymentQuery.refetch(),
        payrollQuery.refetch(),
      ]);
      // toast.success('✅ Data refreshed');
    } catch (err) {
      toast.error('Failed to refresh data');
      console.error(err);
    } finally {
      setIsRefreshing(false);
    }
  };

  // ==================== CONSOLIDATED DATA ====================
  const data = {
    invoices: invoiceQuery.data || {},
    quotations: quotationQuery.data || {},
    clients: clientQuery.data || {},
    payments: paymentQuery.data || {},
    payroll: payrollQuery.data || {},
  };

  // ==================== LOADING STATE ====================
  const isLoading =
    invoiceQuery.isLoading ||
    quotationQuery.isLoading ||
    clientQuery.isLoading ||
    paymentQuery.isLoading ||
    payrollQuery.isLoading;

  const error =
    invoiceQuery.error ||
    quotationQuery.error ||
    clientQuery.error ||
    paymentQuery.error ||
    payrollQuery.error;

  // ==================== RETURN ====================
  return {
    // Data
    data,
    isLoading,
    error,
    isRefreshing,

    // Individual query states (for granular loading control)
    queries: {
      invoices: invoiceQuery,
      quotations: quotationQuery,
      clients: clientQuery,
      payments: paymentQuery,
      payroll: payrollQuery,
    },

    // Refetch methods
    refetchAll: handleRefresh,
    handleRefresh,
  };
}
