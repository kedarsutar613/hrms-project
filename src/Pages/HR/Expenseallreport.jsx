import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Stack,
  Button,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import * as XLSX from 'xlsx';
import { ClaimsService } from '../../API/HR Services/Finance.service';
import CommonPageLayout from "../HR/CommonPageLayout";
const claimsService = new ClaimsService();

function Expenseallreport() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');

  // ✅ FETCH ALL CLAIMS (SAFE)
  const fetchClaims = async () => {
    try {
      setLoading(true);
      const response = await claimsService.getClaims();
  console.log('💡 Fetched claims response:', response);
      const claimArray = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
            ? response.data.data
            : [];
      setClaims(claimArray);
    } catch (err) {
      console.error('❌ Error fetching claims:', err);
      setClaims([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, []);

  // ✅ FORMAT DATE
  const formatDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB') : '-');

  // ✅ MONTH OPTIONS
  const months = [
    { value: '', label: 'All Months' },
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' },
  ];

  // ✅ FILTERED DATA (SEARCH + STATUS + MONTH)
  const filteredClaims = useMemo(() => {
    if (!Array.isArray(claims)) return [];

    return claims.filter((claim) => {
      const matchesSearch =
        claim.employeeId?.name
          ?.toLowerCase()
          .includes(searchText.toLowerCase()) ||
        claim.description?.toLowerCase().includes(searchText.toLowerCase());

      const matchesStatus = selectedStatus
        ? claim.status === selectedStatus
        : true;

      const matchesMonth = selectedMonth
        ? new Date(claim.createdAt).getMonth() + 1 === Number(selectedMonth)
        : true;

      return matchesSearch && matchesStatus && matchesMonth;
    });
  }, [claims, searchText, selectedStatus, selectedMonth]);

  // ✅ DATAGRID COLUMNS
  const columns = [
    { field: 'employeeName', headerName: 'Employee', flex: 1.3 },
    { field: 'email', headerName: 'Email', flex: 1.6 },
    { field: 'amount', headerName: 'Amount (₹)', flex: 1 },
    { field: 'description', headerName: 'Description', flex: 1.8 },
    { field: 'status', headerName: 'Status', flex: 1 },
    { field: 'createdAt', headerName: 'Applied On', flex: 1 },
  ];

  // ✅ DATAGRID ROWS
  const rows = filteredClaims.map((claim, index) => ({
    id: claim._id || index,
    employeeName: claim.employeeName
 || '—',
    email: claim.employeeId?.email || '—',
    amount: claim.amount || 0,
    description: claim.description || '—',
    status: claim.status || '—',
    createdAt: formatDate(claim.createdAt),
  }));

  // ✅ EXPORT TO EXCEL
  const handleExportExcel = () => {
    const excelData = filteredClaims.map((claim) => ({
      Employee: claim.employeeId?.name || '—',
      Email: claim.employeeId?.email || '—',
      Amount: claim.amount || 0,
      Description: claim.description || '—',
      Status: claim.status || '—',
      'Applied On': formatDate(claim.createdAt),
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Expense Report');
    XLSX.writeFile(workbook, 'Expense_Report.xlsx');
  };

  return (
    <CommonPageLayout title={" Expense Reports "}>
      {/* <Typography variant="h4" sx={{ mb: 2, fontWeight: 600, mt: -3 }}>
        Expense
      </Typography> */}

      {/* ✅ FILTER + EXPORT */}
      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <TextField
          size="small"
          placeholder="Search by Employee / Reason"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          sx={{ width: 240 }}
        />

        <TextField
          size="small"
          select
          label="Filter by Status"
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          sx={{ width: 180 }}
        >
          <MenuItem value="">All Status</MenuItem>
          <MenuItem value="Pending">Pending</MenuItem>
          <MenuItem value="Approved">Approved</MenuItem>
          <MenuItem value="Rejected">Rejected</MenuItem>
        </TextField>

        <TextField
          size="small"
          select
          label="Filter by Month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          sx={{ width: 180 }}
        >
          {months.map((m) => (
            <MenuItem key={m.value} value={m.value}>
              {m.label}
            </MenuItem>
          ))}
        </TextField>

        <Button
          variant="contained"
          color="success"
          startIcon={<FileDownloadIcon />}
          onClick={handleExportExcel}
        >
          Export Excel
        </Button>
      </Stack>

      {/* ✅ DATAGRID */}
      <Box
        sx={{
          height: 520,
          backgroundColor: '#fff',
          borderRadius: 3,
          boxShadow: '0 6px 20px rgba(0,0,0,0.08)',
          p: 2,
        }}
      >
        <DataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          pageSize={10}
          rowsPerPageOptions={[10, 25, 50]}
          disableRowSelectionOnClick
          sx={{
            border: 'none',
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: '#f5f7fa',
              fontWeight: 'bold',
            },
            '& .MuiDataGrid-row:hover': {
              backgroundColor: '#f6faff',
            },
          }}
        />
      </Box>
    </CommonPageLayout>
  );
}

export default Expenseallreport;
