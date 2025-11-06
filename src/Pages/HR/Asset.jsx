import React, { useState, useEffect } from "react";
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
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CloseIcon from "@mui/icons-material/Close";
import { AssetService } from "../../API/HR Services/Asset.Service";
import { EmployeService } from "../../API/HR Services/Employee.service";
import { toast, ToastContainer } from "react-toastify";
import { Bolt } from "@mui/icons-material";

const assetService = new AssetService();
const employeeService = new EmployeService();

const initialAssetData = {
  category: "",
  modelName: "",
  manufacturer: "",
  serialNumber: "",
  allocatedTo: "",
  purchaseCost: "",
  vendorName: "",
  allocationDate: new Date().toISOString().split("T")[0],
  warrantyExpiry: "",
  force: false,
  frontPhoto: null,
  backPhoto: null,

};

const Assets = () => {
  const [assetData, setAssetData] = useState(initialAssetData);
  const [assets, setAssets] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [editId, setEditId] = useState(null);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [listDialogOpen, setListDialogOpen] = useState(false);
  const [confirmationModal, setConfirmationModal] = useState({
    open: false,
    message: "",
    category: "",
    serialNumber: "",
    employeeName: ""
  });
  useEffect(() => {
    fetchAssets();
    fetchEmployees();
  }, []);

  const fetchAssets = async () => {
    try {
      const response = await assetService.getAssets();
      const data = response?.data;
      if (Array.isArray(data)) setAssets(data);
      else if (data && typeof data === "object") setAssets([data]);
      else setAssets([]);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch assets");
      setAssets([]);
    }
  };

  const fetchEmployees = async () => {
    try {
      const data = await employeeService.getEmploye();
      if (Array.isArray(data)) setEmployees(data);
      else if (data && typeof data === "object") setEmployees([data]);
      else setEmployees([]);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch employees");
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
    if (!assetData.category) {
      toast.error("Please select a category");
      return;
    }
    if (!assetData.modelName) {
      toast.error("Please enter model name");
      return;
    }
    if (!assetData.manufacturer) {
      toast.error("Please enter manufacturer");
      return;
    }
    if (!assetData.allocatedTo) {
      toast.error("Please select an employee");
      return;
    }
    if (!assetData.frontPhoto) {
      toast.error("Please upload front photo");
      return;
    }
    if (!assetData.backPhoto) {
      toast.error("Please upload back photo");
      return;
    }


    // Prepare data with proper types
    const payload = {
      category: assetData.category,
      modelName: assetData.modelName,
      manufacturer: assetData.manufacturer,
      serialNumber: assetData.serialNumber || "",
      allocatedTo: assetData.allocatedTo, // Employee ObjectId
      purchaseCost: Number(assetData.purchaseCost) || 0,
      vendorName: assetData.vendorName || "",
      allocationDate: assetData.allocationDate,
      warrantyExpiry: assetData.warrantyExpiry || "",
      force: assetData.force
    };



    try {
      if (editId) {
        await assetService.updateAssets(editId, payload);
        toast.success("Asset updated successfully!");
        setEditId(null);
      } else {
        await assetService.addAssets(payload);
        toast.success("Asset added successfully!");
      }
      setAssetData(initialAssetData);
      await fetchAssets();
      setView("list");
    } catch (err) {
      console.error("Full error:", err);
      console.error("Error response:", err.response);

      // Check if it's a conflict error (409 status)
      if (err.response?.status === 409 && err.response?.data?.message?.includes("already has")) {
        // Get employee name for the confirmation modal
        const selectedEmployee = employees.find(emp => emp._id === assetData.allocatedTo);
        const employeeName = selectedEmployee?.name ||
          (selectedEmployee?.firstName ? `${selectedEmployee.firstName} ${selectedEmployee.lastName || ""}`.trim() : "Unknown");

        // Show confirmation modal
        setConfirmationModal({
          open: true,
          message: `This person has already allocated this ${assetData.category} asset, are you want to allocate again this asset (${assetData.category}${assetData.serialNumber ? ` - ${assetData.serialNumber}` : ""})?`,
          category: assetData.category,
          serialNumber: assetData.serialNumber,
          employeeName: employeeName
        });
        return;
      }

      // const errorMessage = err.response?.data?.message || err.response?.data?.error || "Failed to save asset";
      toast.error(errorMessage);
    }
  };

  const handleConfirmationYes = async () => {
    // Set force to true and retry the submission
    setAssetData(prev => ({ ...prev, force: true }));

    // Close the confirmation modal
    setConfirmationModal(prev => ({ ...prev, open: false }));

    // Retry the submission with force: true
    const payload = {
      category: assetData.category,
      modelName: assetData.modelName,
      manufacturer: assetData.manufacturer,
      serialNumber: assetData.serialNumber || "",
      allocatedTo: assetData.allocatedTo,
      purchaseCost: Number(assetData.purchaseCost) || 0,
      vendorName: assetData.vendorName || "",
      allocationDate: assetData.allocationDate,
      warrantyExpiry: assetData.warrantyExpiry || "",
      force: true
    };

    try {
      if (editId) {
        await assetService.updateAssets(editId, payload);
        toast.success("Asset updated successfully!");
        setEditId(null);
      } else {
        await assetService.addAssets(payload);
        toast.success("Asset added successfully!");
      }
      setAssetData(initialAssetData);
      await fetchAssets();
      setView("list");
    } catch (err) {
      console.error("Error after confirmation:", err);
      // const errorMessage = err.response?.data?.message || err.response?.data?.error || "Failed to save asset";
      // toast.error(errorMessage);
    }
  };



  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this asset?")) return;
    try {
      await assetService.deleteAssets(id);
      toast.success("Asset deleted successfully!");
      fetchAssets();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to delete asset");
    }
  };

  const handleEdit = (asset) => {
    // Format dates for input fields
    const formatDate = (dateString) => {
      if (!dateString) return "";
      return new Date(dateString).toISOString().split('T')[0];
    };

    // Extract employee _id from populated allocatedTo
    const allocatedToId = typeof asset.allocatedTo === 'object'
      ? asset.allocatedTo?._id || ""
      : asset.allocatedTo || "";

    setAssetData({
      category: asset.category || "",
      modelName: asset.modelName || "",
      manufacturer: asset.manufacturer || "",
      serialNumber: asset.serialNumber || "",
      allocatedTo: allocatedToId,
      purchaseCost: asset.purchaseCost || "",
      vendorName: asset.vendorName || "",
      allocationDate: formatDate(asset.allocationDate),
      warrantyExpiry: formatDate(asset.warrantyExpiry),
      force: true
    });
    setEditId(asset._id);
    setListDialogOpen(false);
    setView("form");
  };
  const handleView = (asset) => {

    setSelectedAsset(asset);
  };
  const handleConfirmationNo = () => {
    // Close the confirmation modal without saving
    setConfirmationModal(prev => ({ ...prev, open: false }));
    toast.info("Asset allocation cancelled");
  };

  const categoryOptions = ["Laptop", "Mobile", "Desktop", "Furniture", "Vehicle", "Others"];

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: "auto" }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4" fontWeight="bold">{editId ? "Update Asset" : "Add Asset"}</Typography>
        <Button variant="outlined" onClick={() => setListDialogOpen(true)}>
          View All Assets
        </Button>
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
                value={assetData.category}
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
                  <MenuItem key={option} value={option}>
                    {option}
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
                    {emp.name || `${emp.firstName || ""} ${emp.lastName || ""}`.trim()}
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
                  name="frontPhoto"
                  accept="image/*"
                  hidden
                  onChange={handleFileChange}
                />
              </Button>
              {assetData.frontPhoto && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {assetData.frontPhoto.name}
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
                  name="backPhoto"
                  accept="image/*"
                  hidden
                  onChange={handleFileChange}
                />
              </Button>
              {assetData.backPhoto && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {assetData.backPhoto.name}
                </Typography>
              )}
            </Grid>

          </Grid>

          <Box display="flex" justifyContent="flex-end" mt={3}>
            <Button type="submit" variant="contained" color="primary" sx={{ mt: 0, width: '150px', height: '40px', ml: 120 }}>
              {editId ? "Update" : "Save"}
            </Button>
          </Box>
        </form>
      </Paper>



      <Dialog
        fullWidth
        maxWidth="lg"
        open={listDialogOpen}
        onClose={() => setListDialogOpen(false)}
      >
        <DialogTitle>
          All Assets
          <IconButton
            aria-label="close"
            onClick={() => setListDialogOpen(false)}
            sx={{ position: "absolute", right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: '#f9f9f9' }}>

                  <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>Category</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>Model Name</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>Manufacturer</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>Serial Number</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>Allocated To</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>Purchase Cost</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>Actions</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {assets.length > 0 ? (
                  assets.map((asset) => (
                    <TableRow key={asset._id}>


                      {/* ✅ Fix category field */}
                      <TableCell>
                        {typeof asset.category === "object"
                          ? asset.category?.category || asset.category?.name || "-"
                          : asset.category || "-"}
                      </TableCell>

                      {/* ✅ Fix modelName (if object) */}
                      <TableCell>
                        {typeof asset.modelName === "object"
                          ? asset.modelName?.name || "-"
                          : asset.modelName || "-"}
                      </TableCell>

                      <TableCell>{asset.manufacturer || "-"}</TableCell>
                      <TableCell>{asset.serialNumber || "-"}</TableCell>

                      {/* ✅ allocatedTo may be nested */}
                      <TableCell>
                        {asset.allocatedTo?.name ||
                          `${asset.allocatedTo?.firstName || ""} ${asset.allocatedTo?.lastName || ""}`.trim() ||
                          "-"}
                      </TableCell>

                      <TableCell>₹{Number(asset.purchaseCost || 0).toFixed(2)}</TableCell>

                      <TableCell>
                        <IconButton onClick={() => handleView(asset)} color="info">
                          <VisibilityIcon />
                        </IconButton>
                        <IconButton onClick={() => handleEdit(asset)} color="primary">
                          <EditIcon />
                        </IconButton>
                        <IconButton onClick={() => handleDelete(asset._id)} color="error">
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      No assets found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>

            </Table>
          </TableContainer>
        </DialogContent>
      </Dialog>


      <Dialog open={!!selectedAsset} onClose={() => setSelectedAsset(null)} maxWidth="lg" fullWidth>
        <DialogTitle>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">Asset Details</Typography>
            <IconButton onClick={() => setSelectedAsset(null)} size="small"><CloseIcon /></IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedAsset && (
            <TableContainer>
              <Table>
                <TableBody>
                  {[
                    { label: "Asset ID", value: selectedAsset.assetId },
                    { label: "Category", value: selectedAsset.category },
                    { label: "Model Name", value: selectedAsset.modelName },
                    { label: "Manufacturer", value: selectedAsset.manufacturer },
                    { label: "Serial Number", value: selectedAsset.serialNumber },
                    { label: "Allocated To", value: selectedAsset.allocatedTo?.name || `${selectedAsset.allocatedTo?.firstName || ""} ${selectedAsset.allocatedTo?.lastName || ""}`.trim() || "-" },
                    { label: "Purchase Cost", value: `₹${Number(selectedAsset.purchaseCost || 0).toFixed(2)}` },
                    { label: "Vendor Name", value: selectedAsset.vendorName },
                    { label: "Allocation Date", value: selectedAsset.allocationDate ? new Date(selectedAsset.allocationDate).toLocaleDateString() : "-" },
                    { label: "Warranty Expiry", value: selectedAsset.warrantyExpiry ? new Date(selectedAsset.warrantyExpiry).toLocaleDateString() : "-" },
                    { label: "Return Date", value: selectedAsset.returnDate ? new Date(selectedAsset.returnDate).toLocaleDateString() : "Active" },
                    { label: "Created At", value: selectedAsset.createdAt ? new Date(selectedAsset.createdAt).toLocaleDateString() : "-" },
                    { label: "Updated At", value: selectedAsset.updatedAt ? new Date(selectedAsset.updatedAt).toLocaleDateString() : "-" },
                  ].map((field, idx) => (
                    <TableRow key={idx}>
                      <TableCell sx={{ fontWeight: 600, width: "40%" }}>{field.label}</TableCell>
                      <TableCell>{field.value || "-"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedAsset(null)} variant="contained" color="primary">Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={confirmationModal.open} onClose={handleConfirmationNo} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Typography variant="h6" color="warning.main">
            ⚠️ Duplicate Asset Allocation
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mt: 2 }}>
            {confirmationModal.message}
          </Typography>
          <Box sx={{ mt: 2, p: 2, bgcolor: "#f5f5f5", borderRadius: 1 }}>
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
          <Button onClick={handleConfirmationNo} variant="outlined" color="secondary">
            No, Cancel
          </Button>
          <Button onClick={handleConfirmationYes} variant="contained" color="warning">
            Yes, Allocate Anyway
          </Button>
        </DialogActions>
      </Dialog>
      <ToastContainer position="top-right" autoClose={3000} />


    </Box>

  );
};

export default Assets;
