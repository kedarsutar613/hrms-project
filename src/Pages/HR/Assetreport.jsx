import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Paper,
  Stack,
  Button,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { toast } from 'react-toastify';
import { AssetService } from '../../API/HR Services/Asset.Service';
import { EmployeService } from '../../API/HR Services/Employee.service';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import CommonPageLayout from "../HR/CommonPageLayout";
const assetService = new AssetService();

function Assetreport() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(false);

  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
const employeeService = new EmployeService();
const [employees, setEmployees] = useState([]);
  // Fetch assets
  const fetchAssets = async () => {
    try {
      setLoading(true);
      const response = await assetService.getAssets();
        console.log('Fetched assets:', response);
      const data = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : [];

      setAssets(data);
    } catch {
      toast.error('Failed to fetch assets');
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
  try {
    const data = await employeeService.getEmploye();
    setEmployees(Array.isArray(data) ? data : []);
  } catch {
    toast.error("Failed to fetch employees");
  }
};

  useEffect(() => {
    fetchAssets();
    fetchEmployees();
  }, []);

  const columns = [
    { field: 'assetId', headerName: 'Asset ID', flex: 1 },
    { field: 'category', headerName: 'Category', flex: 1 },
    { field: 'allocatedTo', headerName: 'Allocated To', flex: 1.2 },
    { field: 'serialNumber', headerName: 'Serial No', flex: 1 },
    { field: 'status', headerName: 'Status', flex: 1 },
    { field: 'modelName', headerName: 'Model', flex: 1 },
    { field: 'purchaseCost', headerName: 'Purchase Cost', flex: 1 },
  ];

  // Filters
  const filteredAssets = assets.filter((asset) => {
    const matchesSearch =
      asset?.assetName?.toLowerCase().includes(searchText.toLowerCase()) ||
      asset?.assetId?.toLowerCase().includes(searchText.toLowerCase()) ||
      asset?.serialNumber?.toLowerCase().includes(searchText.toLowerCase());

    const matchesStatus = statusFilter ? asset?.status === statusFilter : true;

    return matchesSearch && matchesStatus;
  });

  const rows = filteredAssets.map((asset, i) => {
  const empId =
    typeof asset?.allocatedTo === "object"
      ? asset?.allocatedTo?._id
      : asset?.allocatedTo;

  const emp = employees.find((e) => e._id === empId);

  return {
    id: asset?._id || i,
    assetId: asset?.assetId || '—',
    category: asset?.category?.category || '—',

    allocatedTo: emp
      ? `${emp.firstName || ''} ${emp.lastName || ''}`.trim()
      : asset?.allocatedTo?.code || '—',

    serialNumber: asset?.serialNumber || '—',
    status: asset?.status || '—',
    modelName: asset?.modelName || '—',
    purchaseCost: asset?.purchaseCost || 0,
  };
});

  // Export Excel
  const handleExportExcel = () => {
    if (rows.length === 0) {
      toast.error('No data to export');
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Asset Report');

    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array',
    });

    saveAs(new Blob([excelBuffer]), 'Asset_Report.xlsx');
  };

  return (
    <CommonPageLayout title={ "Asset  Reports " }>
      {/* <Typography variant="h4" sx={{ mb: 2, fontWeight: 600, mt: -3 }}>
        Asset
      </Typography> */}

      {/* FILTER BAR */}
      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <TextField
          size="small"
          label="Search Asset"
          placeholder="Asset ID, Name, Serial No"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          sx={{ width: 250 }}
        />

        <TextField
          size="small"
          select
          label="Status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          sx={{ width: 200 }}
        >
          <MenuItem value="">All</MenuItem>
          <MenuItem value="Allocated">Allocated</MenuItem>
          <MenuItem value="Under Repair">Under Repair</MenuItem>
          <MenuItem value="Available">Available</MenuItem>
          <MenuItem value="Scrapped">Scrapped</MenuItem>
        </TextField>

        <Button variant="contained" color="success" onClick={handleExportExcel}>
          Export Excel
        </Button>
      </Stack>

      {/* DATAGRID CONTAINER */}
      <Paper
        elevation={3}
        sx={{
          p: 2,
          borderRadius: 3,
          backgroundColor: '#fff',
          boxShadow: '0 6px 20px rgba(0,0,0,0.08)',
        }}
      >
        <Box sx={{ height: 520 }}>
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
      </Paper>
    </CommonPageLayout>
  );
}

export default Assetreport;
