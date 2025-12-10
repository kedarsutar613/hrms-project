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
import { GeneratePayrollService } from "../../API/HR Services/GeneratePayroll.Service";

const generatePayrollService = new GeneratePayrollService();

function Salaryreport() {
  const [salaryData, setSalaryData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchName, setSearchName] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");

  // ✅ FETCH ALL SALARY SLIPS (ARRAY SAFE)
  const fetchSalarySlips = async () => {
    try {
      setLoading(true);
      const response = await generatePayrollService.getallsalaryslip();
      console.log("✅ RAW Salary API Response:", response);

      // ✅ FORCE ARRAY
      const salaryArray = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
        ? response.data
        : [];

      console.log("✅ FINAL Salary Array:", salaryArray);
      setSalaryData(salaryArray);
    } catch (err) {
      console.error("❌ Error fetching salary report:", err);
      setSalaryData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSalarySlips();
  }, []);

  // ✅ FORMAT DATE
  const formatDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB") : "-");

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
  const filteredSalary = useMemo(() => {
    if (!Array.isArray(salaryData)) return [];

    return salaryData.filter((sal) => {
      const matchesName = sal.employee?.name
        ?.toLowerCase()
        .includes(searchName.toLowerCase());

      const matchesMonth = selectedMonth
        ? Number(sal.month) === Number(selectedMonth)
        : true;

      return matchesName && matchesMonth;
    });
  }, [salaryData, searchName, selectedMonth]);

  // ✅ DATAGRID COLUMNS (MATCH YOUR API)
  const columns = [
    { field: "employeeName", headerName: "Employee Name", flex: 1.3 },
    { field: "employeeEmail", headerName: "Email", flex: 1.5 },
    { field: "monthYear", headerName: "Month", flex: 1 },
    { field: "monthlySalary", headerName: "Monthly Salary (₹)", flex: 1 },
    { field: "daysPresent", headerName: "Days Present", flex: 0.9 },
    { field: "employeePF", headerName: "Employee PF (₹)", flex: 1 },
    { field: "employeeESIC", headerName: "Employee ESIC (₹)", flex: 1 },
    { field: "netSalary", headerName: "Net Salary (₹)", flex: 1 },
  
    { field: "generatedOn", headerName: "Generated On", flex: 1 },
  ];

  // ✅ DATAGRID ROWS (MATCH YOUR API)
  const rows = filteredSalary.map((sal, index) => ({
    id: sal._id || index,
    employeeName: sal.employee?.name || "-",
    employeeEmail: sal.employee?.email || "-",
    monthYear: `${months.find((m) => m.value === sal.month)?.label || "-"} ${
      sal.year || ""
    }`,
    monthlySalary: sal.monthlySalary?.toLocaleString() || 0,
    daysPresent: sal.daysPresent ?? "-",
    employeePF: sal.employeePF?.toLocaleString() || 0,
    employeeESIC: sal.employeeESIC?.toLocaleString() || 0,
    netSalary: sal.netSalary?.toLocaleString() || 0,
   
    generatedOn: formatDate(sal.createdAt),
  }));

  // ✅ EXPORT TO EXCEL
  const handleExportExcel = () => {
    const excelData = filteredSalary.map((sal) => ({
      "Employee Name": sal.employee?.name || "-",
      Email: sal.employee?.email || "-",
      Month: `${months.find((m) => m.value === sal.month)?.label || "-"} ${
        sal.year || ""
      }`,
      "Monthly Salary": sal.monthlySalary || 0,
      "Days Present": sal.daysPresent || 0,
      "Employee PF": sal.employeePF || 0,
      "Employee ESIC": sal.employeeESIC || 0,
      "Net Salary": sal.netSalary || 0,
      
      "Generated On": formatDate(sal.createdAt),
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Salary Report");
    XLSX.writeFile(workbook, "Salary_Report.xlsx");
  };

  return (
   <Box sx={{ px: 0, py: 3, width: "100%" }}>

      <Typography variant="h4" sx={{ mb: 2, fontWeight: 600, mt: -3 }}>
        Salary 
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

export default Salaryreport;
