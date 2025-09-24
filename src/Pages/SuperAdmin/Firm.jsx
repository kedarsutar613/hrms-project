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
import { FirmMasterService } from "../../API/SuperAdmin/Firm.Service";

const firmService = new FirmMasterService();

const FirmMasterPage = () => {
  const [firmData, setFirmData] = useState({
    firmName: "",
    clientName: "",
    gstin: "",
    pan: "",
    address: "",
    billingAddress: "",
    industry: "",
    contactPerson: "",
    phoneNo: "",
    bankName: "",
    accountNumber: "",
    currency: "",
    defaultTax: "",
    otherLicense: "",
    otherDetails: "",
  });

  const [firms, setFirms] = useState([]);
  const [editId, setEditId] = useState(null);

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

  const resetForm = () => {
    setFirmData({
      firmName: "",
      clientName: "",
      gstin: "",
      pan: "",
      address: "",
      billingAddress: "",
      industry: "",
      contactPerson: "",
      phoneNo: "",
      bankName: "",
      accountNumber: "",
      currency: "",
      defaultTax: "",
      otherLicense: "",
      otherDetails: "",
    });
    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await firmService.updateFirm(editId, firmData);
      } else {
        await firmService.addFirm(firmData);
      }
      resetForm();
      fetchFirms();
    } catch (err) {
      console.error("Error saving firm:", err.response?.data || err.message);
    }
  };

  const handleEdit = (firm) => {
    setFirmData({
      firmName: firm.firmName || "",
      clientName: firm.clientName || "",
      gstin: firm.gstin || "",
      pan: firm.pan || "",
      address: firm.address || "",
      billingAddress: firm.billingAddress || "",
      industry: firm.industry || "",
      contactPerson: firm.contactPerson || "",
      phoneNo: firm.phoneNo || "",
      bankName: firm.bankName || "",
      accountNumber: firm.accountNumber || "",
      currency: firm.currency || "",
      defaultTax: firm.defaultTax || "",
      otherLicense: firm.otherLicense || "",
      otherDetails: firm.otherDetails || "",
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

<form onSubmit={handleSubmit}>
  <Grid container spacing={2} mb={2}>
    {/* 4 fields in a row on desktop, 2 fields in a row on mobile */}
    <Grid item xs={6} sm={3}>
      <TextField
        label="Firm Name"
        name="firmName"
        value={firmData.firmName}
        onChange={handleChange}
        fullWidth
        required
      />
    </Grid>

    <Grid item xs={6} sm={3}>
      <TextField
        label="Client Name"
        name="clientName"
        value={firmData.clientName}
        onChange={handleChange}
        fullWidth
      />
    </Grid>

    <Grid item xs={6} sm={3}>
      <TextField
        label="GSTIN"
        name="gstin"
        value={firmData.gstin}
        onChange={handleChange}
        fullWidth
      />
    </Grid>

    <Grid item xs={6} sm={3}>
      <TextField
        label="PAN"
        name="pan"
        value={firmData.pan}
        onChange={handleChange}
        fullWidth
      />
    </Grid>

    {/* Full-width rows */}
    <Grid item xs={12}>
      <TextField
        label="Address"
        name="address"
        value={firmData.address}
        onChange={handleChange}
        fullWidth
      />
    </Grid>

    <Grid item xs={12}>
      <TextField
        label="Billing Address"
        name="billingAddress"
        value={firmData.billingAddress}
        onChange={handleChange}
        fullWidth
      />
    </Grid>

    {/* Continue 4 per row */}
    <Grid item xs={6} sm={3}>
      <TextField
        label="Industry"
        name="industry"
        value={firmData.industry}
        onChange={handleChange}
        fullWidth
      />
    </Grid>

    <Grid item xs={6} sm={3}>
      <TextField
        label="Contact Person"
        name="contactPerson"
        value={firmData.contactPerson}
        onChange={handleChange}
        fullWidth
      />
    </Grid>

    <Grid item xs={6} sm={3}>
      <TextField
        label="Phone No"
        name="phoneNo"
        value={firmData.phoneNo}
        onChange={handleChange}
        fullWidth
      />
    </Grid>

    <Grid item xs={6} sm={3}>
      <TextField
        label="Bank Name"
        name="bankName"
        value={firmData.bankName}
        onChange={handleChange}
        fullWidth
      />
    </Grid>

    <Grid item xs={6} sm={3}>
      <TextField
        label="Account Number"
        name="accountNumber"
        value={firmData.accountNumber}
        onChange={handleChange}
        fullWidth
      />
    </Grid>

    <Grid item xs={6} sm={3}>
      <TextField
        label="Currency"
        name="currency"
        value={firmData.currency}
        onChange={handleChange}
        fullWidth
      />
    </Grid>

    <Grid item xs={6} sm={3}>
      <TextField
        label="Default Tax (%)"
        name="defaultTax"
        type="number"
        value={firmData.defaultTax}
        onChange={handleChange}
        fullWidth
      />
    </Grid>

    <Grid item xs={6} sm={3}>
      <TextField
        label="Other License"
        name="otherLicense"
        value={firmData.otherLicense}
        onChange={handleChange}
        fullWidth
      />
    </Grid>

    {/* Full width textarea */}
    <Grid item xs={12}>
      <TextField
        label="Other Details"
        name="otherDetails"
        value={firmData.otherDetails}
        onChange={handleChange}
        fullWidth
        multiline
        rows={2}
      />
    </Grid>
  </Grid>

  <Button type="submit" variant="contained" color="primary">
    {editId ? "Update Firm" : "Add Firm"}
  </Button>
  {editId && (
    <Button
      onClick={resetForm}
      variant="outlined"
      color="secondary"
      style={{ marginLeft: "10px" }}
    >
      Cancel
    </Button>
  )}
</form>


      {/* Table */}
      <Box mt={4} sx={{ overflowX: "auto" }}>
        <TableContainer component={Paper}>
          <Table sx={{ minWidth: 1200 }}>
            <TableHead>
              <TableRow>
                <TableCell>Firm Name</TableCell>
                <TableCell>Client Name</TableCell>
                <TableCell>GSTIN</TableCell>
                <TableCell>PAN</TableCell>
                <TableCell>Address</TableCell>
                <TableCell>Billing Address</TableCell>
                <TableCell>Industry</TableCell>
                <TableCell>Contact Person</TableCell>
                <TableCell>Phone No</TableCell>
                <TableCell>Bank Name</TableCell>
                <TableCell>Account Number</TableCell>
                <TableCell>Currency</TableCell>
                <TableCell>Default Tax</TableCell>
                <TableCell>Other License</TableCell>
                <TableCell>Other Details</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {firms.map((firm) => (
                <TableRow key={firm._id}>
                  <TableCell>{firm.firmName}</TableCell>
                  <TableCell>{firm.clientName}</TableCell>
                  <TableCell>{firm.gstin}</TableCell>
                  <TableCell>{firm.pan}</TableCell>
                  <TableCell>{firm.address}</TableCell>
                  <TableCell>{firm.billingAddress}</TableCell>
                  <TableCell>{firm.industry}</TableCell>
                  <TableCell>{firm.contactPerson}</TableCell>
                  <TableCell>{firm.phoneNo}</TableCell>
                  <TableCell>{firm.bankName}</TableCell>
                  <TableCell>{firm.accountNumber}</TableCell>
                  <TableCell>{firm.currency}</TableCell>
                  <TableCell>{firm.defaultTax}</TableCell>
                  <TableCell>{firm.otherLicense}</TableCell>
                  <TableCell>{firm.otherDetails}</TableCell>
                  <TableCell>
                    <IconButton color="primary" onClick={() => handleEdit(firm)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      color="error"
                      onClick={() => handleDelete(firm._id)}
                    >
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
