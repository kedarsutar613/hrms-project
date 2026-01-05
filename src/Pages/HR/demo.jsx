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
  Card,
  CardContent,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloseIcon from '@mui/icons-material/Close';
import { AssetService } from '../../API/HR Services/Asset.Service';
import { EmployeService } from '../../API/HR Services/Employee.service';
import { toast } from 'react-toastify';
import FormField from '../../Components/FormField';

const assetService = new AssetService();
const employeeService = new EmployeService();

const initialAssetData = {
  category: '',
  modelName: '',
  manufacturer: '',
  serialNumber: '',
  allocatedTo: '', // Employee ObjectId
  purchaseCost: '',
  vendorName: '',
  allocationDate: new Date().toISOString().split('T')[0],
  warrantyExpiry: '',
  force: false,
};

const Assets = () => {
  const [assetData, setAssetData] = useState(initialAssetData);
  const [assets, setAssets] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [editId, setEditId] = useState(null);
  const [view, setView] = useState('list'); // 'form' or 'list'
  const [selectedAsset, setSelectedAsset] = useState(null);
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
  }, []);

  const fetchAssets = async () => {
    try {
      const response = await assetService.getAssets();

      const data = response?.data;
      if (Array.isArray(data)) {
        setAssets(data);
      } else if (data && typeof data === 'object') {
        setAssets([data]);
      } else {
        setAssets([]);
      }
    } catch (err) {
      console.error('Error fetching assets:', err);
      toast.error('Failed to fetch assets');
      setAssets([]);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await employeeService.getEmploye();

      const data = response;
      if (Array.isArray(data)) {
        console.log('Employees loaded:', data);
        setEmployees(data);
      } else if (data && typeof data === 'object') {
        setEmployees([data]);
      } else {
        setEmployees([]);
      }
    } catch (err) {
      console.error('Error fetching employees:', err);
      toast.error('Failed to fetch employees');
      setEmployees([]);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAssetData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate required fields
    if (!assetData.category) {
      toast.error('Please select a category');
      return;
    }
    if (!assetData.modelName) {
      toast.error('Please enter model name');
      return;
    }
    if (!assetData.manufacturer) {
      toast.error('Please enter manufacturer');
      return;
    }
    if (!assetData.allocatedTo) {
      toast.error('Please select an employee');
      return;
    }

    // Prepare data with proper types
    const payload = {
      category: assetData.category,
      modelName: assetData.modelName,
      manufacturer: assetData.manufacturer,
      serialNumber: assetData.serialNumber || '',
      allocatedTo: assetData.allocatedTo, // Employee ObjectId
      purchaseCost: Number(assetData.purchaseCost) || 0,
      vendorName: assetData.vendorName || '',
      allocationDate: assetData.allocationDate,
      warrantyExpiry: assetData.warrantyExpiry || '',
      force: assetData.force,
    };

    console.log('Sending payload:', payload);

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
      console.error('Full error:', err);
      console.error('Error response:', err.response);

      // Check if it's a conflict error (409 status)
      if (
        err.response?.status === 409 &&
        err.response?.data?.message?.includes('already has')
      ) {
        // Get employee name for the confirmation modal
        const selectedEmployee = employees.find(
          (emp) => emp._id === assetData.allocatedTo
        );
        const employeeName =
          selectedEmployee?.name ||
          (selectedEmployee?.firstName
            ? `${selectedEmployee.firstName} ${selectedEmployee.lastName || ''}`.trim()
            : 'Unknown');

        // Show confirmation modal
        setConfirmationModal({
          open: true,
          message: `This person has already allocated this ${assetData.category} asset, are you want to allocate again this asset (${assetData.category}${assetData.serialNumber ? ` - ${assetData.serialNumber}` : ''})?`,
          category: assetData.category,
          serialNumber: assetData.serialNumber,
          employeeName: employeeName,
        });
        return;
      }

      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to save asset';
      toast.error(errorMessage);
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
      category: asset.category || '',
      modelName: asset.modelName || '',
      manufacturer: asset.manufacturer || '',
      serialNumber: asset.serialNumber || '',
      allocatedTo: allocatedToId,
      purchaseCost: asset.purchaseCost || '',
      vendorName: asset.vendorName || '',
      allocationDate: formatDate(asset.allocationDate),
      warrantyExpiry: formatDate(asset.warrantyExpiry),
      force: true,
    });
    setEditId(asset._id);
    setView('form');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this asset?')) return;
    try {
      await assetService.deleteAssets(id);
      toast.success('Asset deleted successfully!');
      fetchAssets();
    } catch (err) {
      console.error('Error deleting asset:', err.response?.data || err.message);
      toast.error(err.response?.data?.message || 'Failed to delete asset');
    }
  };

  const handleView = (asset) => {
    console.log('View clicked for asset:', asset);
    setSelectedAsset(asset);
  };

  const handleClose = () => {
    console.log('Closing dialog');
    setSelectedAsset(null);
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
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to save asset';
      toast.error(errorMessage);
    }
  };

  const handleConfirmationNo = () => {
    // Close the confirmation modal without saving
    setConfirmationModal((prev) => ({ ...prev, open: false }));
    toast.info('Asset allocation cancelled');
  };

  // Category options
  const categoryOptions = [
    'Laptop',
    'Mobile',
    'Desktop',
    'Furniture',
    'Vehicle',
    'Others',
  ];

  // List View
  if (view === 'list') {
    return (
      <Box p={3}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={2}
        >
          <Typography variant="h5">Assets List</Typography>
          <Button
            variant="contained"
            onClick={() => {
              setView('form');
              setAssetData(initialAssetData);
              setEditId(null);
            }}
          >
            Add New Asset
          </Button>
        </Box>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Asset ID</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Model Name</TableCell>
                <TableCell>Manufacturer</TableCell>
                <TableCell>Serial Number</TableCell>
                <TableCell>Allocated To</TableCell>
                <TableCell>Purchase Cost</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {Array.isArray(assets) &&
                assets.map((asset) => (
                  <TableRow key={asset._id}>
                    <TableCell>{String(asset.assetId || '-')}</TableCell>
                    <TableCell>{String(asset.category || '-')}</TableCell>
                    <TableCell>{String(asset.modelName || '-')}</TableCell>
                    <TableCell>{String(asset.manufacturer || '-')}</TableCell>
                    <TableCell>{String(asset.serialNumber || '-')}</TableCell>
                    <TableCell>
                      {asset.allocatedTo?.name
                        ? asset.allocatedTo.name
                        : asset.allocatedTo?.firstName
                          ? `${asset.allocatedTo.firstName} ${asset.allocatedTo.lastName || ''}`.trim()
                          : String(asset.allocatedTo) || '-'}
                    </TableCell>
                    <TableCell>
                      ₹{Number(asset.purchaseCost || 0).toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <IconButton
                        onClick={() => handleView(asset)}
                        color="info"
                      >
                        <VisibilityIcon />
                      </IconButton>
                      <IconButton
                        onClick={() => handleEdit(asset)}
                        color="primary"
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        onClick={() => handleDelete(asset._id)}
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              {(!Array.isArray(assets) || assets.length === 0) && (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    No assets found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* View Dialog - Shared between list and form views */}
        <Dialog
          open={!!selectedAsset}
          onClose={handleClose}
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
              <IconButton onClick={handleClose} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent>
            {selectedAsset && (
              <Box sx={{ mt: 2 }}>
                {/* Basic Information */}
                <Card variant="outlined" sx={{ mb: 2, p: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    Asset Information
                  </Typography>
                  <TableContainer>
                    <Table>
                      <TableBody>
                        {[
                          { label: 'Asset ID', value: selectedAsset.assetId },
                          { label: 'Category', value: selectedAsset.category },
                          {
                            label: 'Model Name',
                            value: selectedAsset.modelName,
                          },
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
                              typeof selectedAsset.allocatedTo === 'object'
                                ? selectedAsset.allocatedTo?.name ||
                                  `${selectedAsset.allocatedTo?.firstName} ${selectedAsset.allocatedTo?.lastName || ''}`.trim()
                                : selectedAsset.allocatedTo,
                          },
                          {
                            label: 'Purchase Cost',
                            value: `₹${Number(selectedAsset.purchaseCost || 0).toFixed(2)}`,
                          },
                          {
                            label: 'Vendor Name',
                            value: selectedAsset.vendorName,
                          },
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
                            label: 'Created At',
                            value: selectedAsset.createdAt
                              ? new Date(
                                  selectedAsset.createdAt
                                ).toLocaleDateString()
                              : '-',
                          },
                          {
                            label: 'Updated At',
                            value: selectedAsset.updatedAt
                              ? new Date(
                                  selectedAsset.updatedAt
                                ).toLocaleDateString()
                              : '-',
                          },
                        ].map((field, index) => (
                          <TableRow key={index}>
                            <TableCell sx={{ fontWeight: 600, width: '40%' }}>
                              {field.label}
                            </TableCell>
                            <TableCell>{field.value || '-'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Card>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose} variant="contained" color="primary">
              Close
            </Button>
          </DialogActions>
        </Dialog>

        {/* Confirmation Modal for Duplicate Allocation */}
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
                  <strong>Serial Number:</strong>{' '}
                  {confirmationModal.serialNumber}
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
      </Box>
    );
  }

  // Form View
  return (
    <Box p={3}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={3}
      >
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          {editId ? 'Update Asset' : 'Add Asset'}
        </Typography>
        <Button
          variant="outlined"
          onClick={() => setView('list')}
          sx={{ minWidth: '150px' }}
        >
          View All Assets
        </Button>
      </Box>
      <Paper elevation={3} sx={{ p: { xs: 2, sm: 3, md: 4 }, borderRadius: 2 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
            {/* Category */}
            <Grid item xs={12} sm={6} md={4}>
              <FormField
                label="Category"
                name="category"
                value={assetData.category}
                onChange={handleChange}
                select
                required
                options={[
                  { value: '', label: 'Select Category' },
                  ...categoryOptions.map((cat) => ({ value: cat, label: cat })),
                ]}
                placeholder="Select category"
              />
            </Grid>

            {/* Model Name */}
            <Grid item xs={12} sm={6} md={4}>
              <FormField
                label="Model Name"
                name="modelName"
                value={assetData.modelName}
                onChange={handleChange}
                required
              />
            </Grid>

            {/* Manufacturer */}
            <Grid item xs={12} sm={6} md={4}>
              <FormField
                label="Manufacturer"
                name="manufacturer"
                value={assetData.manufacturer}
                onChange={handleChange}
                required
              />
            </Grid>

            {/* Serial Number */}
            <Grid item xs={12} sm={6} md={4}>
              <FormField
                label="Serial Number"
                name="serialNumber"
                value={assetData.serialNumber}
                onChange={handleChange}
              />
            </Grid>

            {/* Allocated To */}
            <Grid item xs={12} sm={6} md={4}>
              <FormField
                label="Allocated To"
                name="allocatedTo"
                value={assetData.allocatedTo}
                onChange={handleChange}
                select
                required
                options={[
                  { value: '', label: 'Select Employee' },
                  ...(employees.length === 0
                    ? [
                        {
                          value: '',
                          label: 'No employees found',
                          disabled: true,
                        },
                      ]
                    : employees.map((employee) => ({
                        value: employee._id,
                        label: `${employee.name || `${employee.firstName || ''} ${employee.lastName || ''}`.trim()}${
                          employee.internalId
                            ? ` (${employee.internalId})`
                            : employee.employeeId
                              ? ` (${employee.employeeId})`
                              : ''
                        }`,
                      }))),
                ]}
                placeholder="Select Employee"
              />
            </Grid>

            {/* Purchase Cost */}
            <Grid item xs={12} sm={6} md={4}>
              <FormField
                label="Purchase Cost"
                name="purchaseCost"
                value={assetData.purchaseCost}
                onChange={handleChange}
                type="number"
                placeholder="Enter amount in ₹"
              />
            </Grid>

            {/* Vendor Name */}
            <Grid item xs={12} sm={6} md={4}>
              <FormField
                label="Vendor Name"
                name="vendorName"
                value={assetData.vendorName}
                onChange={handleChange}
              />
            </Grid>

            {/* Allocation Date */}
            <Grid item xs={12} sm={6} md={4}>
              <FormField
                label="Allocation Date"
                name="allocationDate"
                value={assetData.allocationDate}
                onChange={handleChange}
                type="date"
                required
              />
            </Grid>

            {/* Warranty Expiry */}
            <Grid item xs={12} sm={6} md={4}>
              <FormField
                label="Warranty Expiry"
                name="warrantyExpiry"
                value={assetData.warrantyExpiry}
                onChange={handleChange}
                type="date"
              />
            </Grid>
          </Grid>

          <Box
            display="flex"
            justifyContent="flex-end"
            gap={2}
            mt={{ xs: 3, sm: 4 }}
            sx={{
              borderTop: '1px solid #e0e0e0',
              pt: 3,
            }}
          >
            <Button
              variant="outlined"
              onClick={() => {
                setView('list');
                setAssetData(initialAssetData);
                setEditId(null);
              }}
              sx={{ minWidth: '120px' }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              sx={{ minWidth: '120px' }}
            >
              {editId ? 'Update Asset' : 'Save Asset'}
            </Button>
          </Box>
        </form>
      </Paper>

      {/* Confirmation Modal for Duplicate Allocation */}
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
    </Box>
  );
};

export default Assets;
