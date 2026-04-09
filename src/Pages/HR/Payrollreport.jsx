import React, { useState, useEffect } from 'react';
import { PayrollService } from '../../API/HR Services/Payroll.Service';
import {
  Box,
  Button,
  MenuItem,
  TextField,
  Typography,
  Paper
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import DownloadIcon from '@mui/icons-material/Download';
import CommonPageLayout from "../HR/CommonPageLayout";
const payrollService = new PayrollService();

function Payrollreport() {
  const [rows, setRows] = useState([]);
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');

  useEffect(() => {
    const now = new Date();
    setMonth(now.getMonth() + 1);
    setYear(now.getFullYear());
  }, []);

  const handleDownload = (fileUrl) => {
    window.open(fileUrl, "_blank"); // ✅ better than location.href
  };

  const fetchComponents = async () => {
    if (!month || !year) {
      alert('Please select month and year');
      return;
    }

    try {
      const response = await payrollService.getreportPayroll(month, year);
      console.log('Payroll Report Response:', response);

      const data = response?.data || response;

      setRows([
        {
          id: 1,
          success: data.success ? 'Yes' : 'No',
          message: data.message,
          fileName: data.fileName,
          fileUrl: data.fileUrl,
        },
      ]);
    } catch (err) {
      console.error('Error fetching payroll:', err);
    }
  };

  const columns = [
    { field: 'success', headerName: 'Success', width: 120 },

    { field: 'message', headerName: 'Message', flex: 1 },

    {
      field: 'fileName',
      headerName: 'File Name',
      flex: 1,
      renderCell: (params) => (
        <span
          style={{
            color: '#1976d2',
            cursor: 'pointer',
            fontWeight: 500,
          }}
          onClick={() => handleDownload(params.row.fileUrl)}
        >
          {params.value}
        </span>
      ),
    },

    {
      field: 'download',
      headerName: 'Download',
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
  <CommonPageLayout title={ "  Payroll PF Report"}>
  

      {/* HEADER */}
      {/* <Typography variant="h4" fontWeight="bold" mb={3} mt={-4} ml={-4}>
        Payroll PF Report
      </Typography> */}

      {/* MAIN CARD */}
      {/* <Paper
        elevation={6}
        sx={{
          mt:-1,
          p: 3,
          ml:-4
        }}
      > */}
        {/* FILTER SECTION */}
        <Box
          display="flex"
          gap={2}
          mb={3}
          flexWrap="wrap"
          alignItems="center"
          
        >
          <TextField
            select
            label="Month"
            size="small"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            sx={{ minWidth: 150 }}
          >
            {[...Array(12)].map((_, i) => (
              <MenuItem key={i + 1} value={i + 1}>
                {new Date(0, i).toLocaleString('default', {
                  month: 'long',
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
            sx={{ minWidth: 120 }}
          >
            {[2023, 2024, 2025, 2026].map((y) => (
              <MenuItem key={y} value={y}>
                {y}
              </MenuItem>
            ))}
          </TextField>

          <Button
            variant="contained"
            onClick={fetchComponents}
            sx={{ height: 40 }}
          >
            Get Report
          </Button>
        </Box>

        {/* DATA GRID */}
        <Box
          sx={{
            height: 350,
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: '#f5f5f5',
              fontWeight: 'bold',
            },
          }}
        >
          <DataGrid
            rows={rows}
            columns={columns}
            pageSizeOptions={[5]}
            disableRowSelectionOnClick
          />
        </Box>
      {/* </Paper> */}
   </CommonPageLayout>
  );
}

export default Payrollreport;