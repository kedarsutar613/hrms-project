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
import { LeaveService } from '../../API/HR Services/Leave.service';
import CommonPageLayout from "../HR/CommonPageLayout";
const leaveService = new LeaveService();

function Leavereport() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchName, setSearchName] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const response = await leaveService.getLeavesall();
      setLeaves(response || []);
    } catch (err) {
      console.error('Error fetching leaves:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const formatDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB') : '-');

  const months = [
    { value: '0', label: 'January' },
    { value: '1', label: 'February' },
    { value: '2', label: 'March' },
    { value: '3', label: 'April' },
    { value: '4', label: 'May' },
    { value: '5', label: 'June' },
    { value: '6', label: 'July' },
    { value: '7', label: 'August' },
    { value: '8', label: 'September' },
    { value: '9', label: 'October' },
    { value: '10', label: 'November' },
    { value: '11', label: 'December' },
  ];

  const filteredLeaves = useMemo(() => {
    return leaves.filter((leave) => {
      const matchesName = leave.employeeId?.name
        ?.toLowerCase()
        .includes(searchName.toLowerCase());

      const matchesMonth = selectedMonth
        ? new Date(leave.fromDate).getMonth().toString() === selectedMonth
        : true;

      return matchesName && matchesMonth;
    });
  }, [leaves, searchName, selectedMonth]);

  const columns = [
    { field: 'employeeName', headerName: 'Employee Name', flex: 1.2 },
    { field: 'employeeEmail', headerName: 'Email', flex: 1.4 },
    { field: 'leaveType', headerName: 'Leave Type', flex: 1 },
    { field: 'fromDate', headerName: 'From Date', flex: 1 },
    { field: 'toDate', headerName: 'To Date', flex: 1 },
    { field: 'numberOfDays', headerName: 'Total Days', flex: 0.8 },
    { field: 'description', headerName: 'Reason', flex: 1.5 },
    { field: 'status', headerName: 'Status', flex: 1 },
    { field: 'appliedOn', headerName: 'Applied On', flex: 1 },
  ];

  const rows = filteredLeaves.map((leave, index) => ({
    id: leave._id || index,
    employeeName: leave.employeeId?.name || '-',
    employeeEmail: leave.employeeId?.email || '-',
    leaveType: leave.leaveType?.title || '-',
    fromDate: formatDate(leave.fromDate),
    toDate: formatDate(leave.toDate),
    numberOfDays: leave.numberOfDays || 0,
    description: leave.description || '-',
    status: leave.status || '-',
    appliedOn: formatDate(leave.createdAt),
  }));

  const handleExportExcel = () => {
    const excelData = filteredLeaves.map((leave) => ({
      'Employee Name': leave.employeeId?.name || '-',
      Email: leave.employeeId?.email || '-',
      'Leave Type': leave.leaveType?.title || '-',
      'From Date': formatDate(leave.fromDate),
      'To Date': formatDate(leave.toDate),
      'Total Days': leave.numberOfDays || 0,
      Reason: leave.description || '-',
      Status: leave.status || '-',
      'Applied On': formatDate(leave.createdAt),
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Leave Report');
    XLSX.writeFile(workbook, 'Leave_Report.xlsx');
  };

  return (
    <CommonPageLayout title={ "Leave Reports " }>
      {/* <Typography variant="h4" sx={{ mb: 2, fontWeight: 600, mt: -3 }}>
        Leave
      </Typography> */}

      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <TextField
          size="small"
          placeholder="Search by Employee Name"
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
          sx={{ width: 250 }}
        />

        <TextField
          size="small"
          select
          label="Filter by Month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          sx={{ width: 200 }}
        >
          <MenuItem value="">All Months</MenuItem>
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
          pageSizeOptions={[10, 25, 50]}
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

export default Leavereport;
