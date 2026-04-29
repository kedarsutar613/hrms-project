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
import { AttendenceService } from '../../API/Employee/Attendance.service';
import CommonPageLayout from "../HR/CommonPageLayout";
const attendanceService = new AttendenceService();

function Attendanceall() {
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');

  // ▶ Fetch Attendance
  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const res = await attendanceService.getAttendanceall();
      const data = Array.isArray(res)
        ? res
        : Array.isArray(res?.data)
          ? res.data
          : [];

      setAttendanceData(data);
    } catch (error) {
      console.error('Attendance fetch error:', error);
      setAttendanceData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  // ▶ Format date
  const formatDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB') : '-');

  // ▶ Format time
  const formatTime = (t) => (t ? new Date(t).toLocaleTimeString('en-GB') : '-');

  // ▶ Calculate working hours
  const calculateHours = (inTime, outTime) => {
    if (!inTime || !outTime) return '-';
    const diff = new Date(outTime) - new Date(inTime);
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    return `${hours}h ${minutes}m`;
  };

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

  // ▶ Filter Logic
  const filteredData = useMemo(() => {
    return attendanceData.filter((att) => {
      const matchesID = att.employeeId
        ?.toString()
        ?.toLowerCase()
        ?.includes(searchText.toLowerCase());

      const matchesMonth = selectedMonth
        ? new Date(att.date).getMonth() + 1 === Number(selectedMonth)
        : true;

      return matchesID && matchesMonth;
    });
  }, [attendanceData, searchText, selectedMonth]);

  // ▶ DataGrid Columns
  const columns = [
    { field: 'employeeId', headerName: 'Employee Name', flex: 1.5 },
    { field: 'date', headerName: 'Date', flex: 1 },
    { field: 'punchIn', headerName: 'Punch In', flex: 1 },
    { field: 'punchOut', headerName: 'Punch Out', flex: 1 },
    { field: 'workingHours', headerName: 'Working Hours', flex: 1 },
  ];

  // ▶ DataGrid Rows
  const rows = filteredData.map((att, index) => ({
    id: att._id || index,
    employeeId: att.employeeId.name || '-',
    date: formatDate(att.date),
    punchIn: formatTime(att.punchIn),
    punchOut: formatTime(att.punchOut),
    workingHours: calculateHours(att.punchIn, att.punchOut),
  }));

  // ▶ Excel Export
  const handleExportExcel = () => {
    const excelData = rows.map((row) => ({
      'Employee ID': row.employeeId,
      Date: row.date,
      'Punch In': row.punchIn,
      'Punch Out': row.punchOut,
      'Working Hours': row.workingHours,
    }));

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Attendance Report');
    XLSX.writeFile(wb, 'Attendance_Report.xlsx');
  };

  return (
  <CommonPageLayout title={" Attendance Report "}>
      {/* <Typography variant="h4" sx={{ mb: 2, fontWeight: 600 }}>
        Attendance
      </Typography> */}

      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <TextField
          size="small"
          placeholder="Search Employee ID"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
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
          pageSize={10}
          rowsPerPageOptions={[10, 25, 50]}
          disableRowSelectionOnClick
        />
      </Box>
    </CommonPageLayout>
  );
}

export default Attendanceall;
