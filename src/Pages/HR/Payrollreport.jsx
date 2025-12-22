import React, { useState, useEffect } from "react";
import { PayrollService } from "../../API/HR Services/Payroll.Service";
import {
  Box,
  Button,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import DownloadIcon from "@mui/icons-material/Download";

const payrollService = new PayrollService();

function Payrollreport() {
  const [rows, setRows] = useState([]);
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");

  useEffect(() => {
    const now = new Date();
    setMonth(now.getMonth() + 1);
    setYear(now.getFullYear());
  }, []);

  
  const handleDownload = (fileUrl) => {
    if (!fileUrl) return;

    
    window.location.href = fileUrl;
  };

  const fetchComponents = async () => {
    if (!month || !year) {
      alert("Please select month and year");
      return;
    }

    try {
      const response = await payrollService.getreportPayroll(month, year);
      const data = response?.data || response;

      setRows([
        {
          id: 1,
          success: data.success ? "Yes" : "No",
          message: data.message,
          fileName: data.fileName,
          fileUrl: data.fileUrl,
        },
      ]);
    } catch (err) {
      console.error("Error fetching payroll:", err);
    }
  };

  const columns = [
    { field: "success", headerName: "Success", width: 120 },
    { field: "message", headerName: "Message", flex: 1 },

   
    {
      field: "fileName",
      headerName: "File Name",
      flex: 1,
      renderCell: (params) => (
        <span
          style={{
            color: "#1976d2",
            cursor: "pointer",
            fontWeight: 500,
          }}
          onClick={() => handleDownload(params.row.fileUrl)}
        >
          {params.value}
        </span>
      ),
    },

   
    {
      field: "download",
      headerName: "Download",
      width: 150,
      renderCell: (params) => (
        <Button
          size="small"
          variant="contained"
          startIcon={<DownloadIcon />}
          onClick={() => handleDownload(params.row.fileUrl)}
        >
          Download
        </Button>
      ),
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" mb={2} fontWeight="bold" mt={-4}>
        Payroll PF Report
      </Typography>

      {/* Filters */}
      <Box display="flex" gap={2} mb={3}>
        <TextField
          select
          label="Month"
          size="small"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          sx={{ width: 150 }}
        >
          {[...Array(12)].map((_, i) => (
            <MenuItem key={i + 1} value={i + 1}>
              {new Date(0, i).toLocaleString("default", {
                month: "long",
              })}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          label="Year"
          size="small"
          value={year}
          onChange={(e) => setYear(e.target.value)}
          sx={{ width: 120 }}
        >
          {[2023, 2024, 2025, 2026].map((y) => (
            <MenuItem key={y} value={y}>
              {y}
            </MenuItem>
          ))}
        </TextField>

        <Button variant="contained" onClick={fetchComponents}>
          Get Report
        </Button>
      </Box>

      <Box sx={{ height: 320 }}>
        <DataGrid
          rows={rows}
          columns={columns}
          pageSizeOptions={[5]}
          disableRowSelectionOnClick
        />
      </Box>
    </Box>
  );
}

export default Payrollreport;
