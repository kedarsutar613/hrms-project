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
  Stepper,
  Step,
  StepLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { FirmMasterService } from "../../API/SuperAdmin/Firm.Service";

const firmService = new FirmMasterService();

const steps = ["Basic Info", "Address Info", "Bank & Tax Info"];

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
  const [activeStep, setActiveStep] = useState(0);

  // For view dialog
  const [viewFirm, setViewFirm] = useState(null);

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
console.log(firms);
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
    setActiveStep(0);
  };

  const handleNext = () => setActiveStep((prev) => prev + 1);
  const handleBack = () => setActiveStep((prev) => prev - 1);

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
    setFirmData({ ...firm });
    setEditId(firm._id);
    setActiveStep(0);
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

      {/* Stepper */}
      <Stepper activeStep={activeStep} alternativeLabel>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {/* Stepper Form */}
      <form onSubmit={handleSubmit}>
        <Grid container spacing={2} mt={2}>
          {activeStep === 0 && (
            <>
              <Grid item xs={6}>
                <TextField
                  label="Firm Name"
                  name="firmName"
                  value={firmData.firmName}
                  onChange={handleChange}
                  fullWidth
                  required
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Client Name"
                  name="clientName"
                  value={firmData.clientName}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="GSTIN"
                  name="gstin"
                  value={firmData.gstin}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="PAN"
                  name="pan"
                  value={firmData.pan}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>
            </>
          )}

          {activeStep === 1 && (
            <>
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
              <Grid item xs={6}>
                <TextField
                  label="Industry"
                  name="industry"
                  value={firmData.industry}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Contact Person"
                  name="contactPerson"
                  value={firmData.contactPerson}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Phone No"
                  name="phoneNo"
                  value={firmData.phoneNo}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>
            </>
          )}

          {activeStep === 2 && (
            <>
              <Grid item xs={6}>
                <TextField
                  label="Bank Name"
                  name="bankName"
                  value={firmData.bankName}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Account Number"
                  name="accountNumber"
                  value={firmData.accountNumber}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Currency"
                  name="currency"
                  value={firmData.currency}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Default Tax (%)"
                  name="defaultTax"
                  type="number"
                  value={firmData.defaultTax}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>
            </>
          )}

        
        </Grid>

        {/* Navigation Buttons */}
        <Box mt={2}>
          {activeStep > 0 && (
            <Button onClick={handleBack} variant="outlined" sx={{ mr: 2 }}>
              Back
            </Button>
          )}
          {activeStep < steps.length - 1 ? (
            <Button onClick={handleNext} variant="contained">
              Next
            </Button>
          ) : (
            <Button type="submit" variant="contained" color="primary">
              {editId ? "Update Firm" : "Add Firm"}
            </Button>
          )}
          {editId && (
            <Button
              onClick={resetForm}
              variant="outlined"
              color="secondary"
              sx={{ ml: 2 }}
            >
              Cancel
            </Button>
          )}
        </Box>
      </form>

      {/* Table */}
      <Box mt={4} sx={{ overflowX: "auto" }}>
        <TableContainer component={Paper}>
          <Table sx={{ minWidth: 800 }}>
            <TableHead>
              <TableRow>
                <TableCell>Firm Name</TableCell>
                <TableCell>Client Name</TableCell>
                <TableCell>GSTIN</TableCell>
                <TableCell>PAN</TableCell>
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
                  <TableCell>
                    <IconButton
                      color="primary"
                      onClick={() => handleEdit(firm)}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      color="error"
                      onClick={() => handleDelete(firm._id)}
                    >
                      <DeleteIcon />
                    </IconButton>
                    <IconButton
                      onClick={() => setViewFirm(firm)}
                      color="info"
                    >
                      <VisibilityIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {/* View Dialog */}
     <Dialog open={!!viewFirm} onClose={() => setViewFirm(null)} maxWidth="md" fullWidth>
  <DialogTitle>Firm Details</DialogTitle>
  <DialogContent dividers>
    {viewFirm && (
      <Table>
        <TableBody>
          <TableRow>
            <TableCell><b>Address</b></TableCell>
            <TableCell>{viewFirm.address}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell><b>Billing Address</b></TableCell>
            <TableCell>{viewFirm.billingAddress}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell><b>Industry</b></TableCell>
            <TableCell>{viewFirm.industry}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell><b>Contact Person</b></TableCell>
            <TableCell>{viewFirm.contactPerson}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell><b>Phone No</b></TableCell>
            <TableCell>{viewFirm.phoneNo}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell><b>Bank Name</b></TableCell>
            <TableCell>{viewFirm.bankName}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell><b>Account Number</b></TableCell>
            <TableCell>{viewFirm.accountNumber}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell><b>Currency</b></TableCell>
            <TableCell>{viewFirm.currency}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell><b>Default Tax</b></TableCell>
            <TableCell>{viewFirm.defaultTax}</TableCell>
          </TableRow>
         
        </TableBody>
      </Table>
    )}
  </DialogContent>
  <DialogActions>
    <Button onClick={() => setViewFirm(null)} variant="contained">
      Close
    </Button>
  </DialogActions>
</Dialog>
    </Box>
  );
};

export default FirmMasterPage;
