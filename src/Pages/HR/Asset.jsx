import React, { useState, useEffect } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { AssetService } from "../../API/HR Services/Asset.Service"; 

const assetService = new AssetService();

const Assets = () => {
  // Form data
  const [formData, setFormData] = useState({
    category: "",
    modelName: "",
    manufacturer: "",
    serialNumber: "",
    allocatedTo: "",
    purchaseCost: "",
    vendorName: "",
    force: true,
  });

  const [assets, setAssets] = useState([]);
  const [editId, setEditId] = useState(null);
  const [viewAsset, setViewAsset] = useState(null);

  // Fetch assets on mount
  useEffect(() => {
    fetchAssets();
  }, []);

  const fetchAssets = async () => {
    try {
      const response = await assetService.getAssets();
      const data = response?.data || response;
      setAssets(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error("Error fetching assets:", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    // convert purchaseCost to number
    if (name === "purchaseCost") {
      setFormData({ ...formData, [name]: value.replace(/\D/, "") });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prepare payload
    const payload = {
      ...formData,
      purchaseCost: Number(formData.purchaseCost),
      force: true,
    };

    try {
      if (editId) {
        await assetService.updateAssets(editId, payload);
        setEditId(null);
      } else {
        await assetService.addAssets(payload);
      }

      // Reset form
      setFormData({
        category: "",
        modelName: "",
        manufacturer: "",
        serialNumber: "",
        allocatedTo: "",
        purchaseCost: "",
        vendorName: "",
        force: true,
      });

      fetchAssets();
    } catch (err) {
      console.error("Error saving asset:", err);
    }
  };

  const handleEdit = (asset) => {
    setFormData({
      ...asset,
      purchaseCost: asset.purchaseCost || "",
      force: asset.force ?? true,
    });
    setEditId(asset._id);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this asset?")) {
      try {
        await assetService.deleteAssets(id);
        fetchAssets();
      } catch (err) {
        console.error("Error deleting asset:", err);
      }
    }
  };

  return (
    <Box p={3}>
      <Typography variant="h5" mb={2}>
        {editId ? "Update Asset" : "Add Asset"}
      </Typography>

      {/* Asset Form */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            {[
              "category",
              "modelName",
              "manufacturer",
              "serialNumber",
              "allocatedTo",
              "purchaseCost",
              "vendorName",
            ].map((field) => (
              <Grid item xs={12} sm={6} key={field}>
                <TextField
                  label={field}
                  name={field}
                  value={formData[field]}
                  onChange={handleChange}
                  fullWidth
                  type={field === "purchaseCost" ? "number" : "text"}
                />
              </Grid>
            ))}
          </Grid>

          <Box display="flex" justifyContent="flex-end" mt={3}>
            <Button type="submit" variant="contained" color="primary">
              {editId ? "Update Asset" : "Save Asset"}
            </Button>
          </Box>
        </form>
      </Paper>

      {/* Assets Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Category</TableCell>
              <TableCell>Model</TableCell>
              <TableCell>Serial No.</TableCell>
              <TableCell>Allocated To</TableCell>
              <TableCell>Vendor</TableCell>
              <TableCell>Cost</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {assets.map((asset) => (
              <TableRow key={asset._id}>
                <TableCell>{asset.category}</TableCell>
                <TableCell>{asset.modelName}</TableCell>
                <TableCell>{asset.serialNumber}</TableCell>
                <TableCell>{asset.allocatedTo}</TableCell>
                <TableCell>{asset.vendorName}</TableCell>
                <TableCell>{asset.purchaseCost}</TableCell>
                <TableCell>
                  <IconButton color="primary" onClick={() => setViewAsset(asset)}>
                    <VisibilityIcon />
                  </IconButton>
                  <IconButton color="primary" onClick={() => handleEdit(asset)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton color="error" onClick={() => handleDelete(asset._id)}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* View Asset Dialog */}
      <Dialog open={Boolean(viewAsset)} onClose={() => setViewAsset(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Asset Details</DialogTitle>
        <DialogContent dividers>
          {viewAsset && (
            <Table>
              <TableBody>
                {Object.entries(viewAsset).map(([key, value]) => (
                  <TableRow key={key}>
                    <TableCell sx={{ fontWeight: "bold" }}>{key}</TableCell>
                    <TableCell>{String(value ?? "-")}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewAsset(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Assets;
