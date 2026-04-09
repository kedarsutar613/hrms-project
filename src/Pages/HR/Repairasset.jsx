import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Grid,
  TextField,
  MenuItem,DialogContent
} from '@mui/material';
import { AssetService } from '../../API/HR Services/Asset.Service';
import { toast, ToastContainer } from 'react-toastify';
import { DataGrid } from '@mui/x-data-grid';
import { EmployeService } from '../../API/HR Services/Employee.service';
import CommonPageLayout from "../HR/CommonPageLayout";
const assetService = new AssetService();

function Repairasset() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(false);
const employeeService = new EmployeService();
const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [selectedAsset, setSelectedAsset] = useState(null);

const [frontImage, setFrontImage] = useState(null);
const [backImage, setBackImage] = useState(null);

  const [issueDescription, setIssueDescription] = useState('');
  const [repairVendor, setRepairVendor] = useState('');

  const [repairCost, setRepairCost] = useState('');
  const [remarks, setRemarks] = useState('');

  const fetchAssets = async () => {
    try {
      setLoading(true);

      const response = await assetService.getAssets();
      console.log("sfsf")
      const data = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : [];

      setAssets(data);
    } catch (err) {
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

 const handleAssetSelect = (e) => {
  const assetId = e.target.value;

  setSelectedEmployee(assetId);

  const foundAsset = assets.find((asset) => asset._id === assetId);

  setSelectedAsset(foundAsset || null);
};

  // ✅ SEND FOR REPAIR API
  const handleRepairSubmit = async () => {
    if (!issueDescription || !repairVendor || !selectedAsset) {
      toast.error('Please fill Description & Vendor');
      return;
    }

    try {
      const payload = {
        issueDescription,
        repairVendor,
      };

      await assetService.repairAsset(selectedAsset._id, payload);

      toast.success('Asset sent for repair successfully!');
      resetForm();
      fetchAssets();
    } catch (err) {
      toast.error('Failed to send asset for repair');
    }
  };


  const handleCompleteSubmit = async () => {
    if (!repairCost || !remarks || !selectedAsset) {
      toast.error('Please fill Repair Cost & Remarks');
      return;
    }

    try {
      const payload = {
        repairCost,
        remarks,
      };

      await assetService.completeAsset(selectedAsset._id, payload);

      toast.success('Repair completed successfully!');
      resetForm();
      fetchAssets();
    } catch (err) {
      toast.error('Failed to complete repair');
    }
  };


  const resetForm = () => {
    setSelectedEmployee('');
    setSelectedAsset(null);
    setIssueDescription('');
    setRepairVendor('');
    setRepairCost('');
    setRemarks('');
  };

  const historyColumns = [
   {
  field: 'issueDate',
  headerName: 'Issue Date',
  flex: 1,
  renderCell: (params) => {
    const date = params?.row?.issueDate;

    if (!date) return '-';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  },
},
    {
      field: 'issueDescription',
      headerName: 'Issue Description',
      flex: 1.5,
    },
    {
      field: 'repairVendor',
      headerName: 'Repair Vendor',
      flex: 1,
    },
    {
      field: 'repairCost',
      headerName: 'Repair Cost',
      flex: 1,
    },
  ];

  return (
 <CommonPageLayout title={"Repair Asset"}>
      {/* <Typography variant="h4" sx={{ mb: 2, fontWeight: 'bold', mt: -3 }}>
        Repair Asset
      </Typography> */}

      {/* <Paper elevation={3} sx={{ p: 3 }}> */}
        <Grid container spacing={3}>
        
          <Grid item xs={12} sm={3}>
            <label>Allocated To</label>
            <TextField
              select
              fullWidth
              value={selectedEmployee}
              onChange={handleAssetSelect}
              required
              sx={{
                width: '330px',
                '& .MuiInputBase-root': { height: '40px' },
                mt: 4,
                ml: -12,
              }}
            >
            {assets.map((asset, index) => {
  const empId =
    typeof asset?.allocatedTo === "object"
      ? asset?.allocatedTo?._id
      : asset?.allocatedTo;

  const emp = employees.find((e) => e._id === empId);

  const empName = emp
    ? `${emp.firstName || ''} ${emp.lastName || ''}`.trim()
    : asset?.allocatedTo?.code || '—';

  return (
    <MenuItem
      key={asset?._id || index}
      value={asset._id}
    >
      {empName} — {asset?.category?.category} — {asset?.modelName}
    </MenuItem>
  );
})}
            </TextField>
          </Grid>

          {selectedAsset?.status === 'Allocated' && (
            <>
              {/* ✅ DESCRIPTION */}
              <Grid item xs={12} sm={3}>
                <label>Description</label>
                <TextField
                  fullWidth
                  value={issueDescription}
                  onChange={(e) => setIssueDescription(e.target.value)}
                  required
                  sx={{
                    width: '250px',
                    '& .MuiInputBase-root': { height: '40px' },
                    mt: 4,
                    ml: -12,
                  }}
                />
              </Grid>

              {/* ✅ REPAIR VENDOR */}
              <Grid item xs={12} sm={3}>
                <label>Repair Vendor</label>
                <TextField
                  fullWidth
                  value={repairVendor}
                  onChange={(e) => setRepairVendor(e.target.value)}
                  required
                  sx={{
                    width: '250px',
                    '& .MuiInputBase-root': { height: '40px' },
                    mt: 4,
                    ml: -14,
                  }}
                />
              </Grid>

                 <Grid item xs={12} sm={3} >
                   <Typography variant="body2" sx={{ mb: 1 }}>
                                  Front Photo
                                </Typography>
      <Button variant="contained" component="label" fullWidth>
        Upload 
        <input
          type="file"
          hidden
          accept="image/*"
          onChange={(e) => setFrontImage(e.target.files[0])}
        />
      </Button>

      {frontImage && (
        <Typography variant="body2" mt={1}>
          {frontImage.name}
        </Typography>
      )}
    </Grid>

    {/* BACK IMAGE */}
    <Grid item xs={12} sm={3}>
       <Typography variant="body2" sx={{ mb: 1 }}>
                                  Front Photo
                                </Typography>
      <Button variant="contained" component="label" fullWidth>
        Upload 
        <input
          type="file"
          hidden
          accept="image/*"
          onChange={(e) => setBackImage(e.target.files[0])}
        />
      </Button>

      {backImage && (
        <Typography variant="body2" mt={1}>
          {backImage.name}
        </Typography>
      )}
    </Grid>
            </>
          )}

          {selectedAsset?.status === 'Under Repair' && (
            <>
              {/* ✅ REPAIR COST */}
              <Grid item xs={12} sm={3}>
                <label>Repair Cost</label>
                <TextField
                  fullWidth
                  type="number"
                  value={repairCost}
                  onChange={(e) => setRepairCost(e.target.value)}
                  required
                  sx={{
                    width: '250px',
                    '& .MuiInputBase-root': { height: '40px' },
                    mt: 4,
                    ml: -12,
                  }}
                />
              </Grid>

              {/* ✅ REMARKS */}
              <Grid item xs={12} sm={6}>
                <label>Remarks</label>
                <TextField
                  fullWidth
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  required
                  sx={{
                    width: '250px',
                    '& .MuiInputBase-root': { height: '40px' },
                    mt: 4,
                    ml: -9,
                  }}
                />
              </Grid>
            </>
          )}

          {/* ✅ BUTTONS */}
          <Grid
            item
            xs={12}
            sm={6}
            display="flex"
            gap={2}
            alignItems="flex-end"
          >
            {/* ✅ SHOW ONLY WHEN STATUS = "Allocated" */}
            {selectedAsset?.status === 'Allocated' && (
              <Button
                variant="contained"
                color="warning"
                onClick={handleRepairSubmit}
              >
                Send for Repair
              </Button>
            )}

            {/* ✅ SHOW ONLY WHEN STATUS = "Under Repair" */}
            {selectedAsset?.status === 'Under Repair' && (
              <Button
                variant="contained"
                color="success"
                onClick={handleCompleteSubmit}
              >
                Complete Repair
              </Button>
            )}
          </Grid>
        </Grid>

          <Typography variant="h6" sx={{ mb: 2, mt: 4 }}>
    Repair History
  </Typography>
<DialogContent dividers>
  <Box sx={{ height: 300 }}>
    <DataGrid
      rows={
        selectedAsset?.repairHistory?.length
          ? selectedAsset.repairHistory.map((item, index) => ({
              id: item?._id || index,
              issueDate: item?.issueDate,
              issueDescription: item?.issueDescription,
              repairVendor: item?.repairVendor,
              repairCost: item?.repairCost,
            }))
          : [] // ✅ empty rows if no data
      }
      columns={historyColumns}
      pageSize={5}
      rowsPerPageOptions={[5, 10]}
    />
  </Box>
</DialogContent>
  {/* ✅ Optional message */}
  {!selectedAsset && (
    <Typography sx={{ mt: 2, color: 'gray' }}>
      Please select an asset to view repair history
    </Typography>
  )}

  {selectedAsset && selectedAsset.repairHistory?.length === 0 && (
    <Typography sx={{ mt: 2, color: 'gray' }}>
      No repair history available
    </Typography>
  )}
      {/* </Paper> */}

      <ToastContainer position="top-right" autoClose={3000} />
  </CommonPageLayout>
  );
}

export default Repairasset;
