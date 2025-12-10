import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Stack,
  Button,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import * as XLSX from "xlsx";
import { AttendenceService } from "../../API/Employee/Attendance.service";

const attendanceService = new AttendenceService();

function Attendanceall() {
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchName, setSearchName] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");

  // ✅ FETCH ALL ATTENDANCE (SAFE ARRAY)
  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const response = await attendanceService.getAttendanceall();
      console.log("✅ RAW Attendance API:", response);

      const attendanceArray = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
        ? response.data
        : [];

      setAttendanceData(attendanceArray);
    } catch (err) {
      console.error("❌ Error fetching attendance:", err);
      setAttendanceData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  // ✅ FORMAT DATE
  const formatDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB") : "-");

  // ✅ FORMAT TIME
  const formatTime = (t) =>
    t ? new Date(t).toLocaleTimeString("en-GB") : "-";

  // ✅ CALCULATE WORKING HOURS
  const calculateHours = (inTime, outTime) => {
    if (!inTime || !outTime) return "-";
    const diff = new Date(outTime) - new Date(inTime);
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    return `${hours}h ${minutes}m`;
  };

  // ✅ MONTH OPTIONS
  const months = [
    { value: "", label: "All Months" },
    { value: 1, label: "January" },
    { value: 2, label: "February" },
    { value: 3, label: "March" },
    { value: 4, label: "April" },
    { value: 5, label: "May" },
    { value: 6, label: "June" },
    { value: 7, label: "July" },
    { value: 8, label: "August" },
    { value: 9, label: "September" },
    { value: 10, label: "October" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
  ];

  // ✅ FILTERED DATA (NAME + MONTH)
  const filteredAttendance = useMemo(() => {
    if (!Array.isArray(attendanceData)) return [];

    return attendanceData.filter((att) => {
      const matchesName = att.employeeId?.name
        ?.toLowerCase()
        .includes(searchName.toLowerCase());

      const matchesMonth = selectedMonth
        ? new Date(att.date).getMonth() + 1 === Number(selectedMonth)
        : true;

      return matchesName && matchesMonth;
    });
  }, [attendanceData, searchName, selectedMonth]);

  // ✅ DATAGRID COLUMNS (MATCH YOUR REAL API)
  const columns = [
    { field: "employeeName", headerName: "Employee Name", flex: 1.3 },
    { field: "employeeEmail", headerName: "Email", flex: 1.6 },
    { field: "date", headerName: "Date", flex: 1 },
    { field: "checkIn", headerName: "Punch In", flex: 1 },
    { field: "checkOut", headerName: "Punch Out", flex: 1 },
    { field: "workingHours", headerName: "Working Hours", flex: 1 },
  ];

  // ✅ DATAGRID ROWS (CORRECT FIELDS)
  const rows = filteredAttendance.map((att, index) => ({
    id: att._id || index,
    employeeName: att.employeeId?.name || "—",
    employeeEmail: att.employeeId?.email || "—",
    date: formatDate(att.date),
    checkIn: formatTime(att.punchIn),
    checkOut: formatTime(att.punchOut),
    workingHours: calculateHours(att.punchIn, att.punchOut),
  }));

  // ✅ EXPORT TO EXCEL
  const handleExportExcel = () => {
    const excelData = filteredAttendance.map((att) => ({
      "Employee Name": att.employeeId?.name || "—",
      Email: att.employeeId?.email || "—",
      Date: formatDate(att.date),
      "Punch In": formatTime(att.punchIn),
      "Punch Out": formatTime(att.punchOut),
      "Working Hours": calculateHours(att.punchIn, att.punchOut),
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Attendance Report");
    XLSX.writeFile(workbook, "Attendance_Report.xlsx");
  };

  return (
    <Box sx={{ px: 0, py: 3, width: "100%" }}>

      <Typography variant="h4" sx={{ mb: 2, fontWeight: 600, mt: -3 }}>
        Attendance 
      </Typography>

      {/* ✅ FILTER + EXPORT */}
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
          backgroundColor: "#fff",
          borderRadius: 3,
          boxShadow: "0 6px 20px rgba(0,0,0,0.08)",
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
            border: "none",
            "& .MuiDataGrid-columnHeaders": {
              backgroundColor: "#f5f7fa",
              fontWeight: "bold",
            },
            "& .MuiDataGrid-row:hover": {
              backgroundColor: "#f6faff",
            },
          }}
        />
      </Box>
    </Box>
  );
}

export default Attendanceall;
