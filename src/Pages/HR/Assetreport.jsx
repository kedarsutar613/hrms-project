import React, { useEffect, useState } from "react";
import { Box, Typography, TextField, MenuItem, Paper,Stack } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { toast } from "react-toastify";
import { AssetService } from "../../API/HR Services/Asset.Service";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { Button } from "@mui/material";

const assetService = new AssetService();

function Assetreport() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(false);

  // ✅ FILTER STATES
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // ✅ FETCH ASSETS
  const fetchAssets = async () => {
    try {
      setLoading(true);
      const response = await assetService.getAssets();
      console.log("✅ RAW Assets API Response:", response);

      const data = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
        ? response.data
        : [];

      setAssets(data);
    } catch (err) {
      toast.error("Failed to fetch assets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  // ✅ DATAGRID COLUMNS
  const columns = [
    { field: "assetId", headerName: "Asset ID", flex: 1 },
    { field: "assetName", headerName: "Asset Name", flex: 1.3 },
    { field: "category", headerName: "Category", flex: 1 },
    { field: "allocatedTo", headerName: "Allocated To", flex: 1.2 },
    { field: "serialNumber", headerName: "Serial No", flex: 1 },
    { field: "status", headerName: "Status", flex: 1 },
    { field: "modelName", headerName: "Model", flex: 1 },
    { field: "purchaseCost", headerName: "Purchase Cost", flex: 1 },
  ];

  // ✅ FILTER LOGIC
  const filteredAssets = assets.filter((asset) => {
    const matchesSearch =
      asset?.assetName?.toLowerCase().includes(searchText.toLowerCase()) ||
      asset?.assetId?.toLowerCase().includes(searchText.toLowerCase()) ||
      asset?.serialNumber?.toLowerCase().includes(searchText.toLowerCase());

    const matchesStatus = statusFilter
      ? asset?.status === statusFilter
      : true;

    return matchesSearch && matchesStatus;
  });

  // ✅ DATAGRID ROWS
  const rows = filteredAssets.map((asset, index) => ({
    id: asset?._id || index,
    assetId: asset?.assetId || "—",
    assetName: asset?.assetName || "—",
    category: asset?.category?.category || "—",
    allocatedTo: asset?.allocatedTo?.name || "—",
    serialNumber: asset?.serialNumber || "—",
    status: asset?.status || "—",
    modelName: asset?.modelName || "—",
    purchaseCost: asset?.purchaseCost || 0,
  }));


  const handleExportExcel = () => {
  if (rows.length === 0) {
    toast.error("No data to export");
    return;
  }

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Asset Report");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const data = new Blob([excelBuffer], {
    type: "application/octet-stream",
  });

  saveAs(data, "Asset_Report.xlsx");
};

  return (
  <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 2, fontWeight: 600, mt: -3 }}>
        Asset
      </Typography>

      {/* ✅ FILTER BAR */}
    
       <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
          {/* 🔎 SEARCH */}
          <TextField
            size="small"
            label="Search Asset"
            placeholder="Asset ID, Name, Serial No"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
             sx={{ width: 250}}
          />

          {/* ✅ STATUS FILTER */}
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

           <Button
    variant="contained"
    color="success"
    onClick={handleExportExcel}
  >
    Export Excel
  </Button>
        </Stack>
    

      {/* ✅ DATAGRID */}
      <Paper sx={{ p: 2 }}>
        <Box sx={{ height: 520 }}>
          <DataGrid
            rows={rows}
            columns={columns}
            loading={loading}
            pageSize={10}
            rowsPerPageOptions={[10, 25, 50]}
          />
        </Box>
      </Paper>
    </Box>
  );
}

export default Assetreport;
