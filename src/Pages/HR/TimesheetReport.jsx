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
import { TimesheetService } from '../../API/HR Services/TimesheetService';
import CommonPageLayout from "../HR/CommonPageLayout";
const timesheetService = new TimesheetService();

function TimesheetReport() {
  const [timesheets, setTimesheets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // ✅ FETCH ALL TIMESHEETS (SAFE ARRAY HANDLING)
  const fetchTimesheets = async () => {
    try {
      setLoading(true);
      const response = await timesheetService.gettimesheetall();
       console.log("res",response)
      const timesheetArray = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
            ? response.data.data
            : [];
      setTimesheets(timesheetArray);
    } catch (err) {
      console.error('❌ Error fetching timesheets:', err);
      setTimesheets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimesheets();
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

  const filteredTimesheets = useMemo(() => {
    if (!Array.isArray(timesheets)) return [];

    return timesheets.filter((ts) => {
      const matchesSearch =
        ts.employeeId?.name?.toLowerCase().includes(searchText.toLowerCase()) ||
        ts.task?.toLowerCase().includes(searchText.toLowerCase());

      const matchesMonth = selectedMonth
        ? new Date(ts.date).getMonth() + 1 === Number(selectedMonth)
        : true;

      const matchesStatus = selectedStatus
        ? ts.submissionStatus === selectedStatus
        : true;

      return matchesSearch && matchesMonth && matchesStatus;
    });
  }, [timesheets, searchText, selectedMonth, selectedStatus]);

  const columns = [
    { field: 'employeeName', headerName: 'Employee Name', flex: 1.4 },

    { field: 'email', headerName: 'Email', flex: 1.8 },
    { field: 'date', headerName: 'Work Date', flex: 1 },
    { field: 'task', headerName: 'Task', flex: 1.2 },
    { field: 'description', headerName: 'Description', flex: 1.8 },
    { field: 'time', headerName: 'Hours', flex: 0.8 },
    { field: 'status', headerName: 'Status', flex: 1 },
    { field: 'submittedOn', headerName: 'Submitted On', flex: 1 },
  ];

  const rows = filteredTimesheets.map((ts, index) => ({
    id: ts._id || index,

  employeeName: ts.employeeId
  ? `${ts.employeeId.firstName} ${ts.employeeId.lastName}`
  : '—',
    employeeCode: ts.employeeId?.code || '—',
    email: ts.employeeId?.email || '—',

    date: formatDate(ts.date),
    task: ts.task || '—',
    description: ts.description || '—',
    time: ts.time || 0,

    status: ts.submissionStatus || '—',
    submittedOn: formatDate(ts.createdAt),
  }));

  // ✅ EXPORT TO EXCEL
  const handleExportExcel = () => {
    const excelData = filteredTimesheets.map((ts) => ({
      Employee: ts.employeeId?.name || '—',
      Email: ts.employeeId?.email || '—',
      Project: ts.projectName || '—',
      Date: formatDate(ts.date),
      Hours: ts.totalHours || 0,
      Status: ts.status || '—',
      'Submitted On': formatDate(ts.createdAt),
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Timesheet Report');
    XLSX.writeFile(workbook, 'Timesheet_Report.xlsx');
  };

  return (
   <CommonPageLayout title={  " Timesheet Reports " }>
      {/* <Typography variant="h4" sx={{ mb: 2, fontWeight: 600, mt: -3 }}>
        Timesheet
      </Typography> */}

      {/* ✅ FILTER + EXPORT */}
      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <TextField
          size="small"
          placeholder="Search by Employee / Project"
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

export default TimesheetReport;
