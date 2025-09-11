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
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { FirmMasterService } from "../API/Firm.Service"; 

const firmService = new FirmMasterService();

const FirmMasterPage = () => {
  const [firmData, setFirmData] = useState({
    firmName: "",
    gstin: "",
    pan: "",
    otherLicense: "",
    address: "",
    contact: "",
    bankName: "",
    accountNumber: "",
    currency: "",
    defaultTax: "",
  });

  const [firms, setFirms] = useState([]);
  const [editId, setEditId] = useState(null);

  // Fetch existing firm details
  useEffect(() => {
    fetchFirms();
  }, []);

  const fetchFirms = async () => {
    try {
      const response = await firmService.getFirm();
      const data = response?.data || response;
      setFirms(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error("Error fetching firm:", err.response?.data || err.message);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFirmData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await firmService.updateFirm(editId, firmData);
        setEditId(null);
      } else {
        await firmService.addFirm(firmData);
      }
      setFirmData({
        firmName: "",
        gstin: "",
        pan: "",
        otherLicense: "",
        address: "",
        contact: "",
        bankName: "",
        accountNumber: "",
        currency: "",
        defaultTax: "",
      });
      fetchFirms();
    } catch (err) {
      console.error("Error saving firm:", err.response?.data || err.message);
    }
  };

  const handleEdit = (firm) => {
    setFirmData({
      firmName: firm.firmName,
      gstin: firm.gstin,
      pan: firm.pan,
      otherLicense: firm.otherLicense,
      address: firm.address,
      contact: firm.contact,
      bankName: firm.bankName,
      accountNumber: firm.accountNumber,
      currency: firm.currency,
      defaultTax: firm.defaultTax,
    });
    setEditId(firm._id);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this firm?")) {
      try {
        await firmService.deleteFirm(id);
        fetchFirms();
      } catch (err) {
        console.error("Error deleting firm:", err.response?.data || err.message);
      }
    }
  };

  return (
    <Box p={3}>
      <Typography variant="h5" mb={2}>
        {editId ? "Update Firm" : "Add Firm"}
      </Typography>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <Grid container spacing={2} mb={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Firm Name"
              name="firmName"
              value={firmData.firmName}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="GSTIN"
              name="gstin"
              value={firmData.gstin}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="PAN"
              name="pan"
              value={firmData.pan}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Other License"
              name="otherLicense"
              value={firmData.otherLicense}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="Address"
              name="address"
              value={firmData.address}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Contact"
              name="contact"
              value={firmData.contact}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Bank Name"
              name="bankName"
              value={firmData.bankName}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Account Number"
              name="accountNumber"
              value={firmData.accountNumber}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Currency"
              name="currency"
              value={firmData.currency}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Default Tax (%)"
              name="defaultTax"
              type="number"
              value={firmData.defaultTax}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
        </Grid>

        <Button type="submit" variant="contained" color="primary">
          {editId ? "Update Firm" : "Add Firm"}
        </Button>
      </form>

      {/* Table */}
      <Box mt={4} sx={{ overflowX: "auto" }}>
        <TableContainer component={Paper}>
          <Table sx={{ minWidth: 1000 }}>
            <TableHead>
              <TableRow>
                <TableCell>Firm Name</TableCell>
                <TableCell>GSTIN</TableCell>
                <TableCell>PAN</TableCell>
                <TableCell>Other License</TableCell>
                <TableCell>Address</TableCell>
                <TableCell>Contact</TableCell>
                <TableCell>Bank Name</TableCell>
                <TableCell>Account Number</TableCell>
                <TableCell>Currency</TableCell>
                <TableCell>Default Tax</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {firms.map((firm) => (
                <TableRow key={firm._id}>
                  <TableCell>{firm.firmName}</TableCell>
                  <TableCell>{firm.gstin}</TableCell>
                  <TableCell>{firm.pan}</TableCell>
                  <TableCell>{firm.otherLicense}</TableCell>
                  <TableCell>{firm.address}</TableCell>
                  <TableCell>{firm.contact}</TableCell>
                  <TableCell>{firm.bankName}</TableCell>
                  <TableCell>{firm.accountNumber}</TableCell>
                  <TableCell>{firm.currency}</TableCell>
                  <TableCell>{firm.defaultTax}</TableCell>
                  <TableCell>
                    <IconButton color="primary" onClick={() => handleEdit(firm)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton color="error" onClick={() => handleDelete(firm._id)}>
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
};

export default FirmMasterPage;
