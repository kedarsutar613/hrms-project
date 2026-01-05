import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloseIcon from '@mui/icons-material/Close';
import { AssetService } from '../../API/HR Services/Asset.Service';
import { EmployeService } from '../../API/HR Services/Employee.service';
import { toast, ToastContainer } from 'react-toastify';
import { Bolt } from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';

const assetService = new AssetService();
const employeeService = new EmployeService();

const initialAssetData = {
  category: '',
  modelName: '',
  manufacturer: '',
  serialNumber: '',
  allocatedTo: '',
  purchaseCost: '',
  vendorName: '',
  allocationDate: new Date().toISOString().split('T')[0],
  warrantyExpiry: '',
  force: false,
  assetPhoto1: null,
  assetPhoto2: null,
};

const Assets = () => {
  const [assetData, setAssetData] = useState(initialAssetData);
  const [assets, setAssets] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [editId, setEditId] = useState(null);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [listDialogOpen, setListDialogOpen] = useState(false);
  const [categoryOptions, setCategoryOptions] = useState([]);

  const [confirmationModal, setConfirmationModal] = useState({
    open: false,
    message: '',
    category: '',
    serialNumber: '',
    employeeName: '',
  });
  useEffect(() => {
    fetchAssets();
    fetchEmployees();
    fetchCategories();
  }, []);

  const fetchAssets = async () => {
    try {
      const response = await assetService.getAssets();
      console.log('Assets →', response);
      const data = response?.data;
      if (Array.isArray(data)) setAssets(data);
      else if (data && typeof data === 'object') setAssets([data]);
      else setAssets([]);
    } catch (err) {
      console.error(err);
      toast.error('Failed to fetch assets');
      setAssets([]);
    }
  };
  const fetchCategories = async () => {
    try {
      const resp = await assetService.getAssetsCategories();
      console.log('Categories →', resp);

      setCategoryOptions(resp?.data || []); // ⬅️ Full objects saved!
    } catch (err) {
      console.error('Error in get:', err);
      toast.error('Failed to load categories');
    }
  };

  const fetchEmployees = async () => {
    try {
      const data = await employeeService.getEmploye();
      if (Array.isArray(data)) setEmployees(data);
      else if (data && typeof data === 'object') setEmployees([data]);
      else setEmployees([]);
    } catch (err) {
      console.error(err);
      toast.error('Failed to fetch employees');
      setEmployees([]);
    }
  };
  const handleFileChange = (e) => {
    const { name, files } = e.target;
    if (files && files[0]) {
      setAssetData((prev) => ({
        ...prev,
        [name]: files[0],
      }));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAssetData((prev) => ({ ...prev, [name]: value }));
  };
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate required fields
    if (!assetData.category) return toast.error('Please select a category');
    if (!assetData.modelName) return toast.error('Please enter model name');
    if (!assetData.manufacturer)
      return toast.error('Please enter manufacturer');
    if (!assetData.allocatedTo) return toast.error('Please select an employee');

    // Only check photos while adding, NOT editing
    if (!editId) {
      if (!assetData.assetPhoto1)
        return toast.error('Please upload front photo');
      if (!assetData.assetPhoto2)
        return toast.error('Please upload back photo');
    }

    // 🔥 Prepare FormData (IMPORTANT)
    const formData = new FormData();
    formData.append('category', assetData.category);
    formData.append('modelName', assetData.modelName);
    formData.append('manufacturer', assetData.manufacturer);
    formData.append('serialNumber', assetData.serialNumber || '');
    formData.append('allocatedTo', assetData.allocatedTo);
    formData.append('purchaseCost', assetData.purchaseCost || 0);
    formData.append('vendorName', assetData.vendorName || '');
    formData.append('allocationDate', assetData.allocationDate);
    formData.append('warrantyExpiry', assetData.warrantyExpiry || '');
    formData.append('force', assetData.force);

    if (assetData.assetPhoto1) {
      formData.append('assetPhoto1', assetData.assetPhoto1);
    }

    if (assetData.assetPhoto2) {
      formData.append('assetPhoto2', assetData.assetPhoto2);
    }

    try {
      let response;

      if (editId) {
        // UPDATE
        response = await assetService.updateAssets(editId, formData);
        toast.success('Asset updated successfully!');
        setEditId(null);
      } else {
        // ADD
        response = await assetService.addAssets(formData);
        toast.success('Asset added successfully!');
      }

      setAssetData(initialAssetData);
      await fetchAssets();
      setView('list');
    } catch (err) {
      console.log('Full error:', err);
      console.log('Error response:', err.response);

      // Duplicate asset allocation (409)
      if (
        err.response?.status === 409 &&
        err.response?.data?.message?.includes('already has')
      ) {
        const selectedEmployee = employees.find(
          (emp) => emp._id === assetData.allocatedTo
        );

        const employeeName =
          selectedEmployee?.name ||
          `${selectedEmployee?.firstName || ''} ${selectedEmployee?.lastName || ''}`.trim();

        setConfirmationModal({
          open: true,
          message: `This person already has this ${assetData.category} asset. Allocate again?`,
          category: assetData.category,
          serialNumber: assetData.serialNumber,
          employeeName: employeeName || 'Unknown',
        });

        return;
      }

      toast.error(err.response?.data?.message || 'Failed to save asset');
    }
  };

  const handleConfirmationYes = async () => {
    // Set force to true and retry the submission
    setAssetData((prev) => ({ ...prev, force: true }));

    // Close the confirmation modal
    setConfirmationModal((prev) => ({ ...prev, open: false }));

    // Retry the submission with force: true
    const payload = {
      category: assetData.category,
      modelName: assetData.modelName,
      manufacturer: assetData.manufacturer,
      serialNumber: assetData.serialNumber || '',
      allocatedTo: assetData.allocatedTo,
      purchaseCost: Number(assetData.purchaseCost) || 0,
      vendorName: assetData.vendorName || '',
      allocationDate: assetData.allocationDate,
      warrantyExpiry: assetData.warrantyExpiry || '',
      force: true,
    };

    try {
      if (editId) {
        await assetService.updateAssets(editId, payload);
        toast.success('Asset updated successfully!');
        setEditId(null);
      } else {
        await assetService.addAssets(payload);
        toast.success('Asset added successfully!');
      }
      setAssetData(initialAssetData);
      await fetchAssets();
      setView('list');
    } catch (err) {
      console.error('Error after confirmation:', err);
      // const errorMessage = err.response?.data?.message || err.response?.data?.error || "Failed to save asset";
      // toast.error(errorMessage);
    }
  };
  const handleClose = () => {
    setListDialogOpen(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this asset?')) return;
    try {
      await assetService.deleteAssets(id);
      toast.success('Asset deleted successfully!');
      fetchAssets();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to delete asset');
    }
  };

  const handleEdit = (asset) => {
    // Format dates for input fields
    const formatDate = (dateString) => {
      if (!dateString) return '';
      return new Date(dateString).toISOString().split('T')[0];
    };

    // Extract employee _id from populated allocatedTo
    const allocatedToId =
      typeof asset.allocatedTo === 'object'
        ? asset.allocatedTo?._id || ''
        : asset.allocatedTo || '';

    setAssetData({
      category: asset.category?._id || '',
      modelName: asset.modelName || '',
      manufacturer: asset.manufacturer || '',
      serialNumber: asset.serialNumber || '',
      allocatedTo: allocatedToId,
      purchaseCost: asset.purchaseCost || '',
      vendorName: asset.vendorName || '',
      allocationDate: formatDate(asset.allocationDate),
      warrantyExpiry: formatDate(asset.warrantyExpiry),
      force: true,

      assetPhoto1: null,
      assetPhoto2: null,
    });
    setEditId(asset._id);
    setListDialogOpen(false);
    setView('form');
  };
  const handleView = (asset) => {
    setSelectedAsset(asset);
  };
  const handleConfirmationNo = () => {
    // Close the confirmation modal without saving
    setConfirmationModal((prev) => ({ ...prev, open: false }));
    toast.info('Asset allocation cancelled');
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto', mt: -4, mr: -4, ml: -4 }}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h4" fontWeight="bold">
          {editId ? 'Update Asset' : 'Add Asset'}
        </Typography>
        {/* <Button variant="outlined" onClick={() => setListDialogOpen(true)}>
          View All Assets
        </Button> */}
      </Box>

      {/* Form */}
      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            {/* Category */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Category
              </Typography>
              <TextField
                select
                fullWidth
                name="category"
                value={assetData.category || ''}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '200px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
                required
              >
                <MenuItem value="">Select Category</MenuItem>

                {categoryOptions.map((option) => (
                  <MenuItem key={option._id} value={option._id}>
                    {option.category}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Model Name */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Model Name
              </Typography>
              <TextField
                fullWidth
                name="modelName"
                value={assetData.modelName}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '150px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
                required
              />
            </Grid>

            {/* Manufacturer */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Manufacturer
              </Typography>
              <TextField
                fullWidth
                name="manufacturer"
                value={assetData.manufacturer}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '230px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
                required
              />
            </Grid>

            {/* Serial Number */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Serial Number
              </Typography>
              <TextField
                fullWidth
                name="serialNumber"
                value={assetData.serialNumber}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '150px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Grid>

            {/* Allocated To */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Allocated To
              </Typography>
              <TextField
                select
                fullWidth
                name="allocatedTo"
                value={assetData.allocatedTo}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '150px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
                required
              >
                <MenuItem value="">Select Employee</MenuItem>
                {employees.map((emp) => (
                  <MenuItem key={emp._id} value={emp._id}>
                    {emp.name ||
                      `${emp.firstName || ''} ${emp.lastName || ''}`.trim()}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Purchase Cost */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Purchase Cost
              </Typography>
              <TextField
                fullWidth
                name="purchaseCost"
                value={assetData.purchaseCost}
                onChange={handleChange}
                variant="outlined"
                type="number"
                sx={{
                  width: '150px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Grid>

            {/* Vendor Name */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Vendor Name
              </Typography>
              <TextField
                fullWidth
                name="vendorName"
                value={assetData.vendorName}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '200px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Grid>

            {/* Allocation Date */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Allocation Date
              </Typography>
              <TextField
                fullWidth
                name="allocationDate"
                type="date"
                value={assetData.allocationDate}
                onChange={handleChange}
                variant="outlined"
                InputLabelProps={{ shrink: true }}
                sx={{
                  width: '150px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Grid>

            {/* Warranty Expiry */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Warranty Expiry
              </Typography>
              <TextField
                fullWidth
                name="warrantyExpiry"
                type="date"
                value={assetData.warrantyExpiry}
                onChange={handleChange}
                variant="outlined"
                InputLabelProps={{ shrink: true }}
                sx={{
                  width: '150px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Grid>
            {/* Front Photo */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Front Photo
              </Typography>
              <Button
                variant="contained"
                component="label"
                sx={{ width: '150px', height: '40px' }}
              >
                Upload
                <input
                  type="file"
                  name="assetPhoto1"
                  accept="image/*"
                  hidden
                  onChange={handleFileChange}
                />
              </Button>
              {assetData.assetPhoto1 && (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 1 }}
                >
                  {assetData.assetPhoto1.name}
                </Typography>
              )}
            </Grid>

            {/* Back Photo */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Back Photo
              </Typography>
              <Button
                variant="contained"
                component="label"
                sx={{ width: '150px', height: '40px' }}
              >
                Upload
                <input
                  type="file"
                  name="assetPhoto2"
                  accept="image/*"
                  hidden
                  onChange={handleFileChange}
                />
              </Button>
              {assetData.assetPhoto2 && (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 1 }}
                >
                  {assetData.assetPhoto2.name}
                </Typography>
              )}
            </Grid>
          </Grid>

          <Box display="flex" justifyContent="flex-end" mt={3}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              sx={{ mt: 0, width: '150px', height: '40px', ml: 120 }}
            >
              {editId ? 'Update' : 'Save'}
            </Button>
          </Box>
        </form>
        <DialogTitle>
          All Assets
          <IconButton
            aria-label="close"
            onClick={() => setListDialogOpen(false)}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          ></IconButton>
        </DialogTitle>

        <DialogContent dividers>
          <div style={{ height: 350, width: '100%' }}>
            <DataGrid
              rows={assets.map((asset) => ({
                id: asset._id, // Required by DataGrid
                ...asset,
              }))}
              columns={[
                {
                  field: 'category',
                  headerName: 'Category',
                  flex: 1,
                  renderCell: (params) => {
                    const cat = params.row.category;
                    return typeof cat === 'object'
                      ? cat?.category || cat?.name || '-'
                      : cat || '-';
                  },
                },
                {
                  field: 'modelName',
                  headerName: 'Model Name',
                  flex: 1,
                  renderCell: (params) =>
                    typeof params.row.modelName === 'object'
                      ? params.row.modelName?.name || '-'
                      : params.row.modelName || '-',
                },
                {
                  field: 'manufacturer',
                  headerName: 'Manufacturer',
                  flex: 1,
                },
                {
                  field: 'serialNumber',
                  headerName: 'Serial Number',
                  flex: 1,
                },
                {
                  field: 'allocatedTo',
                  headerName: 'Allocated To',
                  flex: 1,
                  renderCell: (params) => {
                    const user = params.row.allocatedTo;
                    return (
                      user?.name ||
                      `${user?.firstName || ''} ${user?.lastName || ''}`.trim() ||
                      '-'
                    );
                  },
                },
                {
                  field: 'purchaseCost',
                  headerName: 'Purchase Cost',
                  flex: 1,
                  renderCell: (params) =>
                    `₹${Number(params.row.purchaseCost || 0).toFixed(2)}`,
                },
                {
                  field: 'actions',
                  headerName: 'Actions',
                  flex: 1,
                  sortable: false,
                  align: 'center',
                  headerAlign: 'center',
                  renderCell: (params) => (
                    <>
                      <IconButton
                        onClick={() => handleView(params.row)}
                        color="info"
                        sx={{
                          border: '1px solid ',
                          padding: '4px',
                          borderRadius: '8px',
                        }}
                      >
                        <VisibilityIcon />
                      </IconButton>

                      <IconButton
                        onClick={() => handleEdit(params.row)}
                        color="primary"
                        sx={{
                          border: '1px solid ',
                          padding: '4px',
                          borderRadius: '8px',
                        }}
                      >
                        <EditIcon />
                      </IconButton>

                      <IconButton
                        onClick={() => handleDelete(params.row._id)}
                        color="error"
                        sx={{
                          border: '1px solid ',
                          padding: '4px',
                          borderRadius: '8px',
                        }}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </>
                  ),
                },
              ]}
              pageSizeOptions={[5, 10, 20]}
              initialState={{
                pagination: { paginationModel: { pageSize: 10 } },
              }}
            />
          </div>
        </DialogContent>
      </Paper>

      <Dialog
        open={!!selectedAsset}
        onClose={() => setSelectedAsset(null)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
          >
            <Typography variant="h6">Asset Details</Typography>
            <IconButton onClick={() => setSelectedAsset(null)} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent>
          {selectedAsset && (
            <TableContainer>
              <Table>
                <TableBody>
                  {[
                    { label: 'Asset ID', value: selectedAsset.assetId },

                    // FIXED CATEGORY (object → string)
                    {
                      label: 'Category',
                      value: selectedAsset.category?.category || '-',
                    },

                    { label: 'Model Name', value: selectedAsset.modelName },
                    {
                      label: 'Manufacturer',
                      value: selectedAsset.manufacturer,
                    },
                    {
                      label: 'Serial Number',
                      value: selectedAsset.serialNumber,
                    },

                    {
                      label: 'Allocated To',
                      value:
                        selectedAsset.allocatedTo?.name ||
                        `${selectedAsset.allocatedTo?.firstName || ''} ${selectedAsset.allocatedTo?.lastName || ''}`.trim() ||
                        '-',
                    },

                    {
                      label: 'Purchase Cost',
                      value: `₹${Number(selectedAsset.purchaseCost || 0).toFixed(2)}`,
                    },
                    { label: 'Vendor Name', value: selectedAsset.vendorName },

                    {
                      label: 'Allocation Date',
                      value: selectedAsset.allocationDate
                        ? new Date(
                            selectedAsset.allocationDate
                          ).toLocaleDateString()
                        : '-',
                    },
                    {
                      label: 'Warranty Expiry',
                      value: selectedAsset.warrantyExpiry
                        ? new Date(
                            selectedAsset.warrantyExpiry
                          ).toLocaleDateString()
                        : '-',
                    },
                    {
                      label: 'Return Date',
                      value: selectedAsset.returnDate
                        ? new Date(
                            selectedAsset.returnDate
                          ).toLocaleDateString()
                        : 'Active',
                    },
                    {
                      label: 'Front Photo',
                      value: selectedAsset.assetPhoto1 ? (
                        <a
                          href={selectedAsset.assetPhoto1}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <img
                            src={selectedAsset.assetPhoto1}
                            alt="Front"
                            style={{
                              width: '120px',
                              height: '120px',
                              objectFit: 'cover',
                              borderRadius: '8px',
                              cursor: 'pointer',
                            }}
                          />
                        </a>
                      ) : (
                        '-'
                      ),
                    },
                    {
                      label: 'Back Photo',
                      value: selectedAsset.assetPhoto2 ? (
                        <a
                          href={selectedAsset.assetPhoto2}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <img
                            src={selectedAsset.assetPhoto2}
                            alt="Back"
                            style={{
                              width: '120px',
                              height: '120px',
                              objectFit: 'cover',
                              borderRadius: '8px',
                              cursor: 'pointer',
                            }}
                          />
                        </a>
                      ) : (
                        '-'
                      ),
                    },
                  ].map((field, idx) => (
                    <TableRow key={idx}>
                      <TableCell sx={{ fontWeight: 600, width: '40%' }}>
                        {field.label}
                      </TableCell>

                      {/* Safe rendering for strings, numbers, and fallback */}
                      <TableCell>{field.value || '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => setSelectedAsset(null)}
            variant="contained"
            color="primary"
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={confirmationModal.open}
        onClose={handleConfirmationNo}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6" color="warning.main">
            ⚠️ Duplicate Asset Allocation
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mt: 2 }}>
            {confirmationModal.message}
          </Typography>
          <Box sx={{ mt: 2, p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
            <Typography variant="body2" color="text.secondary">
              <strong>Employee:</strong> {confirmationModal.employeeName}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              <strong>Category:</strong> {confirmationModal.category}
            </Typography>
            {confirmationModal.serialNumber && (
              <Typography variant="body2" color="text.secondary">
                <strong>Serial Number:</strong> {confirmationModal.serialNumber}
              </Typography>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleConfirmationNo}
            variant="outlined"
            color="secondary"
          >
            No, Cancel
          </Button>
          <Button
            onClick={handleConfirmationYes}
            variant="contained"
            color="warning"
          >
            Yes, Allocate Anyway
          </Button>
        </DialogActions>
      </Dialog>
      <ToastContainer position="top-right" autoClose={3000} />
    </Box>
  );
};

export default Assets;
