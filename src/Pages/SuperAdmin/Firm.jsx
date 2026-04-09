import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Grid,
  Stepper,
  Step,
  StepLabel,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { FirmMasterService } from '../../API/SuperAdmin/Firm.Service';
import { CompanyService } from '../../API/SuperAdmin/Company.Service';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { DataGrid } from '@mui/x-data-grid';
import CommonPageLayout from "../HR/CommonPageLayout";

const firmService = new FirmMasterService();
const companyService = new CompanyService();

const steps = ['Basic Info', 'Address Info', 'Bank & Tax Info'];

const FirmMasterPage = () => {
  const [firmData, setFirmData] = useState({
    companyName: '',
    clientName: '',
    gstin: '',
    pan: '',
    flat: '',
    building: '',
    road: '',
    area: '',
    city: '',
    pincode: '',
    state: '',
    phone: '',
    email: '',
    currency: '',
    status: 'Active',
    bankName: '',
    accountNumber: '',
    ifscCode: '',
    gstSlab: 0,
    defaultTax: '',
    otherLicense: '',
    otherDetails: '',
  });

  const [firms, setFirms] = useState([]);
  const [editId, setEditId] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  const [companies, setCompanies] = useState([]);
  const [view, setView] = useState('form');
  const [openListModal, setOpenListModal] = useState(false);
  const [selectedFirm, setSelectedFirm] = useState(null);

  useEffect(() => {
    fetchFirms();
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const response = await companyService.getCompanies();
      setCompanies(response?.data || []);
    } catch (err) {
      console.error(err);
      setCompanies([]);
    }
  };
  const fetchFirms = async () => {
    try {
      const response = await firmService.getFirm();

      const data = response?.data || response;

      setFirms(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error('Error fetching firms:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFirmData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCompanySelect = (e) => {
    const selectedName = e.target.value;

    if (selectedCompany) {
      setFirmData((prev) => ({
        ...prev,
        companyName: selectedCompany.name,
        gstin: selectedCompany.gstin || '',
        pan: selectedCompany.pan || '',
        flat: selectedCompany.flat || '',
        building: selectedCompany.building || '',
        road: selectedCompany.road || '',
        area: selectedCompany.area || '',
        city: selectedCompany.city || '',
        pincode: selectedCompany.pincode || '',
        state: selectedCompany.state || '',
      }));
    } else {
      setFirmData((prev) => ({ ...prev, companyName: selectedName }));
    }
  };

  const resetForm = () => {
    setFirmData({
      companyName: '',
      clientName: '',
      gstin: '',
      pan: '',
      flat: '',
      building: '',
      road: '',
      area: '',
      city: '',

      pincode: '',
      state: '',
      phone: '',
      email: '',
      currency: '',
      status: 'Active',
      bankName: '',
      accountNumber: '',
      ifscCode: '',
      gstSlab: 0,
      defaultTax: '',
      otherLicense: '',
      otherDetails: '',
    });
    setEditId(null);
    setActiveStep(0);
  };

  const handleNext = () => setActiveStep((prev) => prev + 1);
  const handleBack = () => setActiveStep((prev) => prev - 1);
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // Find selected company object
      const selectedCompany = companies.find(
        (c) => c.name === firmData.companyName
      );

      const payload = {
        companyName: firmData.companyName,
        clientName: firmData.clientName,
        gstSlab: `${firmData.gstSlab}%`,
        gstin: firmData.gstin,
        pan: firmData.pan,
        flat: firmData.flat,
        building: firmData.building,
        road: firmData.road,
        area: firmData.area,
        city: firmData.city,
        pincode: firmData.pincode,
        state: firmData.state,
        bankName: firmData.bankName,
        accountNumber: firmData.accountNumber,
        ifscCode: firmData.ifscCode,
        phone: firmData.phone,
        email: firmData.email,
        status: firmData.status,
      };

      if (editId) {
        await firmService.updateFirm(editId, payload);
        toast.success('Firm updated successfully!');
      } else {
        await firmService.addFirm(payload);
        toast.success('Firm added successfully!');
      }

      resetForm();
      fetchFirms();
    } catch (err) {
      console.error(err.response?.data || err.message);
      alert(
        err.response?.data?.message || 'Error saving firm. Check form fields.'
      );
    }
  };

  const handleEdit = (firm) => {
    setFirmData({
      companyName: firm.companyName || '',
      clientName: firm.clientName || '',
      gstin: firm.gstin || '',
      pan: firm.pan || '',
      flat: firm.flat || '',
      building: firm.building || '',
      road: firm.road || '',
      area: firm.area || '',
      city: firm.city || '',
      pincode: firm.pincode || '',
      state: firm.state || '',
      phone: firm.phone || '',
      email: firm.email || '',
      currency: firm.currency || '',
      status: firm.status || 'Active',
      bankName: firm.bankName || '',
      accountNumber: firm.accountNumber || '',
      ifscCode: firm.ifscCode || '',
      gstSlab: parseInt(firm.gstSlab) || 0,
      defaultTax: firm.defaultTax || '',
      otherLicense: firm.otherLicense || '',
      otherDetails: firm.otherDetails || '',
    });
    setEditId(firm._id);
    setActiveStep(0);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this firm?')) {
      try {
        await firmService.deleteFirm(id);
        toast.success('Firm deleted successfully!');

        fetchFirms();
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
  <CommonPageLayout title= {editId ? 'Update Firm' : 'Add Firm'}>
      {/* <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h4" mb={2} fontWeight='bold'>
          {editId ? 'Update Firm' : 'Add Firm'}
        </Typography>

      
      </Box> */}
  <Button variant="outlined" onClick={() => setOpenListModal(true)} sx={{  textTransform: "none", ml: 120, mt: -18 }}>
          View Firm
        </Button>
      {/* <Paper elevation={3} sx={{ p: 3, mt: -2 }}> */}
        <Stepper activeStep={activeStep} sx={{ mb: 3 }}>
          {steps.map((label, index) => (
            <Step key={label}>
              <StepLabel
                onClick={() => setActiveStep(index)}
                sx={{ cursor: 'pointer' }}
              >
                {label}
              </StepLabel>
            </Step>
          ))}
        </Stepper>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} mt={2}>
            {/* Step 0: Basic Info */}
            {activeStep === 0 && (
              <>
                <Grid item xs={12} sm={6}>
                  <label
                    htmlFor="firmName"
                    style={{
                      marginBottom: '8px',
                      display: 'block',
                      fontWeight: 500,
                      fontSize: '14px',
                      color: '#333',
                    }}
                  >
                    Company Name
                  </label>

                  <TextField
                    id="companyName"
                    name="companyName"
                    value={firmData.companyName}
                    onChange={handleChange} // ✅ use this instead
                    variant="outlined"
                    sx={{
                      width: '330px',
                      '& .MuiOutlinedInput-root': {
                        height: '40px',
                        '& fieldset': { borderColor: '#ccc' },
                        '&:hover fieldset': { borderColor: '#1976d2' },
                        '&.Mui-focused fieldset': { borderColor: '#1976d2' },
                      },
                      '& .MuiOutlinedInput-input': {
                        padding: '8px',
                      },
                    }}
                  />
                </Grid>

                <Grid item>
                  <label
                    htmlFor="clientName"
                    style={{ marginBottom: '8px', display: 'block' }}
                  >
                    Client Name
                  </label>
                  <TextField
                    id="clientName"
                    name="clientName"
                    value={firmData.clientName}
                    onChange={handleChange}
                    variant="outlined"
                    sx={{
                      width: '330px',
                      '& .MuiInputBase-root': { height: '40px' },
                      '& .MuiOutlinedInput-input': { padding: '8px' },
                    }}
                    required
                  />
                </Grid>

                <Grid item>
                  <label
                    htmlFor="gstPercentage"
                    style={{ marginBottom: '8px', display: 'block' }}
                  >
                    GST %
                  </label>
                  <TextField
                    id="gstSlab"
                    name="gstSlab"
                    select
                    value={firmData.gstSlab}
                    onChange={handleChange}
                    variant="outlined"
                    sx={{
                      width: '330px',
                      '& .MuiInputBase-root': { height: '40px' },
                      '& .MuiOutlinedInput-input': { padding: '8px' },
                    }}
                  >
                    {[0, 5, 12, 18, 28].map((val) => (
                      <MenuItem key={val} value={val}>
                        {val}%
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>

                <Grid item>
                  <label
                    htmlFor="gstin"
                    style={{ marginBottom: '8px', display: 'block' }}
                  >
                    GSTIN
                  </label>
             <TextField
  id="gstin"
  name="gstin"
  value={firmData.gstin || ""}
  onChange={(e) => {
    const value = e.target.value.toUpperCase();

    if (value.length <= 15) {
      setFirmData({
        ...firmData,
        gstin: value
      });
    }
  }}
  error={
    firmData.gstin &&
    firmData.gstin.length === 15 &&
    !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(firmData.gstin)
  }
  helperText={
    firmData.gstin &&
    firmData.gstin.length === 15 &&
    !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(firmData.gstin)
      ? "Enter valid GSTIN (27ABCDE1234F1Z5)"
      : ""
  }
  inputProps={{
    maxLength: 15
  }}
  variant="outlined"
  sx={{
    width: '330px',
    '& .MuiInputBase-root': { height: '40px' },
    '& .MuiOutlinedInput-input': { padding: '8px' },
  }}
/>

                </Grid>

                <Grid item>
                  <label
                    htmlFor="pan"
                    style={{ marginBottom: '8px', display: 'block' }}
                  >
                    PAN
                  </label>
                <TextField
  id="pan"
  name="pan"
  value={firmData.pan || ""}
  onChange={(e) => {
    const value = e.target.value.toUpperCase(); // PAN always uppercase

    if (value.length <= 10) {
      setFirmData({
        ...firmData,
        pan: value
      });
    }
  }}
  error={
    firmData.pan &&
    firmData.pan.length === 10 &&
    !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(firmData.pan)
  }
  helperText={
    firmData.pan &&
    firmData.pan.length === 10 &&
    !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(firmData.pan)
      ? "Enter valid PAN (ABCDE1234F)"
      : ""
  }
  inputProps={{
    maxLength: 10
  }}
  variant="outlined"
  sx={{
    width: '330px',
    '& .MuiInputBase-root': { height: '40px' },
    '& .MuiOutlinedInput-input': { padding: '8px' },
  }}
/>

                </Grid>
              </>
            )}

            {/* Step 1: Address Info */}
            {activeStep === 1 && (
              <>
                <Grid item>
                  <label
                    htmlFor="flat"
                    style={{ marginBottom: '8px', display: 'block' }}
                  >
                    Flat
                  </label>
                  <TextField
                    id="flat"
                    name="flat"
                    value={firmData.flat}
                    onChange={handleChange}
                    variant="outlined"
                    sx={{
                      width: '330px',
                      '& .MuiInputBase-root': { height: '40px' },
                      '& .MuiOutlinedInput-input': { padding: '8px' },
                    }}
                  />
                </Grid>

                <Grid item>
                  <label
                    htmlFor="building"
                    style={{ marginBottom: '8px', display: 'block' }}
                  >
                    Premise/Building
                  </label>
                  <TextField
                    id="building"
                    name="building"
                    value={firmData.building}
                    onChange={handleChange}
                    variant="outlined"
                    sx={{
                      width: '330px',
                      '& .MuiInputBase-root': { height: '40px' },
                      '& .MuiOutlinedInput-input': { padding: '8px' },
                    }}
                  />
                </Grid>

                <Grid item>
                  <label
                    htmlFor="roadStreetLane"
                    style={{ marginBottom: '8px', display: 'block' }}
                  >
                    Road/Street/Lane
                  </label>
                  <TextField
                    id="road"
                    name="road"
                    value={firmData.road}
                    onChange={handleChange}
                    variant="outlined"
                    sx={{
                      width: '330px',
                      '& .MuiInputBase-root': { height: '40px' },
                      '& .MuiOutlinedInput-input': { padding: '8px' },
                    }}
                  />
                </Grid>

                <Grid item>
                  <label
                    htmlFor="areaLocation"
                    style={{ marginBottom: '8px', display: 'block' }}
                  >
                    Area/Location
                  </label>
                  <TextField
                    id="area"
                    name="area"
                    value={firmData.area}
                    onChange={handleChange}
                    variant="outlined"
                    sx={{
                      width: '330px',
                      '& .MuiInputBase-root': { height: '40px' },
                      '& .MuiOutlinedInput-input': { padding: '8px' },
                    }}
                  />
                </Grid>

                <Grid item>
                  <label
                    htmlFor="townCityDistrict"
                    style={{ marginBottom: '8px', display: 'block' }}
                  >
                    Town/City/District
                  </label>
                  <TextField
                    id="city"
                    name="city"
                    value={firmData.city}
                    onChange={handleChange}
                    variant="outlined"
                    sx={{
                      width: '330px',
                      '& .MuiInputBase-root': { height: '40px' },
                      '& .MuiOutlinedInput-input': { padding: '8px' },
                    }}
                  />
                </Grid>

                <Grid item>
                  <label
                    htmlFor="pincode"
                    style={{ marginBottom: '8px', display: 'block' }}
                  >
                    Pincode
                  </label>
                  <TextField
                    id="pincode"
                    name="pincode"
                    value={firmData.pincode}
                    onChange={(e) => {
                      const value = e.target.value;

                      // Allow only numbers & max 6 digits
                      if (/^\d{0,6}$/.test(value)) {
                        handleChange(e);
                      }
                    }}
                    variant="outlined"
                    sx={{
                      width: '330px',
                      '& .MuiInputBase-root': { height: '40px' },
                      '& .MuiOutlinedInput-input': { padding: '8px' },
                    }}
                  />
                </Grid>

                <Grid item>
                  <label
                    htmlFor="state"
                    style={{ marginBottom: '8px', display: 'block' }}
                  >
                    State
                  </label>
                  <TextField
                    id="state"
                    name="state"
                    value={firmData.state}
                    onChange={handleChange}
                    variant="outlined"
                    sx={{
                      width: '330px',
                      '& .MuiInputBase-root': { height: '40px' },
                      '& .MuiOutlinedInput-input': { padding: '8px' },
                    }}
                  />
                </Grid>
              </>
            )}

            {/* Step 2: Bank & Tax Info */}
            {activeStep === 2 && (
              <>
                <Grid item>
                  <label
                    htmlFor="bankName"
                    style={{ marginBottom: '8px', display: 'block' }}
                  >
                    Bank Name
                  </label>
                  <TextField
                    id="bankName"
                    name="bankName"
                    value={firmData.bankName}
                    onChange={handleChange}
                    variant="outlined"
                    sx={{
                      width: '330px',
                      '& .MuiInputBase-root': { height: '40px' },
                      '& .MuiOutlinedInput-input': { padding: '8px' },
                    }}
                    required
                  />
                </Grid>

                <Grid item>
                  <label
                    htmlFor="accountNumber"
                    style={{ marginBottom: '8px', display: 'block' }}
                  >
                    Account Number
                  </label>
                 <TextField
  id="accountNumber"
  name="accountNumber"
  value={firmData.accountNumber || ""}
  onChange={(e) => {
    const value = e.target.value.replace(/\D/g, ""); // Only numbers

    if (value.length <= 18) {
      setFirmData({
        ...firmData,
        accountNumber: value
      });
    }
  }}
  error={
    firmData.accountNumber &&
    (firmData.accountNumber.length < 9 ||
      firmData.accountNumber.length > 18)
  }
  helperText={
    firmData.accountNumber &&
    (firmData.accountNumber.length < 9 ||
      firmData.accountNumber.length > 18)
      ? "Enter valid account number (9–18 digits)"
      : ""
  }
  inputProps={{
    maxLength: 18,
    inputMode: "numeric",
    pattern: "[0-9]*"
  }}
  variant="outlined"
  sx={{
    width: '330px',
    '& .MuiInputBase-root': { height: '40px' },
    '& .MuiOutlinedInput-input': { padding: '8px' },
  }}
  required
/>

                </Grid>

                <Grid item>
                  <label
                    htmlFor="ifscCode"
                    style={{ marginBottom: '8px', display: 'block' }}
                  >
                    IFSC Code
                  </label>
                <TextField
  id="ifscCode"
  name="ifscCode"
  value={firmData.ifscCode || ""}
  onChange={(e) => {
    const value = e.target.value.toUpperCase();

    if (value.length <= 11) {
      setFirmData({
        ...firmData,
        ifscCode: value
      });
    }
  }}
  error={
    firmData.ifscCode &&
    firmData.ifscCode.length === 11 &&
    !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(firmData.ifscCode)
  }
  helperText={
    firmData.ifscCode &&
    firmData.ifscCode.length === 11 &&
    !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(firmData.ifscCode)
      ? "Enter valid IFSC (SBIN0001234)"
      : ""
  }
  inputProps={{
    maxLength: 11
  }}
  variant="outlined"
  sx={{
    width: '330px',
    '& .MuiInputBase-root': { height: '40px' },
    '& .MuiOutlinedInput-input': { padding: '8px' },
  }}
  required
/>

                </Grid>

                <Grid item>
                  <label
                    htmlFor="phoneNumber"
                    style={{ marginBottom: '8px', display: 'block' }}
                  >
                    Phone Number
                  </label>
              <TextField
  id="phone"
  name="phone"
  value={firmData.phone || ""}
  onChange={(e) => {
    const value = e.target.value.replace(/\D/g, ""); // Only digits

    if (value.length <= 10) {
      setFirmData({
        ...firmData,
        phone: value
      });
    }
  }}
  error={
    firmData.phone &&
    firmData.phone.length === 10 &&
    !/^[6-9]\d{9}$/.test(firmData.phone)
  }
  helperText={
    firmData.phone &&
    firmData.phone.length === 10 &&
    !/^[6-9]\d{9}$/.test(firmData.phone)
      ? "Enter valid mobile number"
      : ""
  }
  inputProps={{
    maxLength: 10,
    inputMode: "numeric",
    pattern: "[0-9]*"
  }}
  variant="outlined"
  sx={{
    width: '330px',
    '& .MuiInputBase-root': { height: '40px' },
    '& .MuiOutlinedInput-input': { padding: '8px' },
  }}
/>

                </Grid>

                <Grid item>
                  <label
                    htmlFor="email"
                    style={{ marginBottom: '8px', display: 'block' }}
                  >
                    Email
                  </label>
               <TextField
  id="email"
  name="email"
  value={firmData.email || ""}
  onChange={(e) => {
    const value = e.target.value.trim();

    setFirmData({
      ...firmData,
      email: value
    });
  }}
  error={
    firmData.email &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(firmData.email)
  }
  helperText={
    firmData.email &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(firmData.email)
      ? "Enter valid email address"
      : ""
  }
  inputProps={{
    type: "email"
  }}
  variant="outlined"
  sx={{
    width: '330px',
    '& .MuiInputBase-root': { height: '40px' },
    '& .MuiOutlinedInput-input': { padding: '8px' },
  }}
/>

                </Grid>

                <Grid item>
                  <label
                    htmlFor="status"
                    style={{ marginBottom: '8px', display: 'block' }}
                  >
                    Status
                  </label>
                  <TextField
                    id="status"
                    select
                    name="status"
                    value={firmData.status}
                    onChange={handleChange}
                    variant="outlined"
                    sx={{
                      width: '330px',
                      '& .MuiInputBase-root': { height: '40px' },
                      '& .MuiOutlinedInput-input': { padding: '8px' },
                    }}
                  >
                    <MenuItem value="Active">Active</MenuItem>
                    <MenuItem value="Inactive">Inactive</MenuItem>
                  </TextField>
                </Grid>
              </>
            )}
          </Grid>

          <Box mt={2} ml={110}>
            {activeStep > 0 && (
              <Button
                type="button" // FIXED
                onClick={handleBack}
                variant="outlined"
                sx={{ mr: 2 }}
              >
                Back
              </Button>
            )}

            {activeStep < steps.length - 1 ? (
              <Button
                type="button" // FIXED
                onClick={handleNext}
                variant="contained"
              >
                Next
              </Button>
            ) : (
              <Button type="submit" variant="contained" color="primary">
                {editId ? 'Update' : 'Save'}
              </Button>
            )}
          </Box>
        </form>
      {/* </Paper> */}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
      <Dialog
        open={openListModal}
        onClose={() => setOpenListModal(false)}
        maxWidth="md"
        fullWidth
      >
        <Box p={3}>
          <Typography variant="h6" mb={2}>
            All Firms
          </Typography>

          <div style={{ height: 350, width: '100%' }}>
            <DataGrid
              rows={firms}
              getRowId={(row) => row._id} // unique row Key
              columns={[
                {
                  field: 'companyName',
                  headerName: 'Company Name',
                  flex: 1,
                },
                {
                  field: 'gstSlab',
                  headerName: 'GST %',
                  width: 120,
                },
                {
                  field: 'status',
                  headerName: 'Status',
                  width: 120,
                },
                {
                  field: 'actions',
                  headerName: 'Actions',
                  width: 160,
                  sortable: false,
                  renderCell: (params) => (
                    <>
                      <IconButton
                        onClick={() => setSelectedFirm(params.row)}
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
                        onClick={() => {
                          handleEdit(params.row);
                          setView('form');
                          setOpenListModal(false);
                        }}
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
              pageSize={10}
              rowsPerPageOptions={[10, 20, 50]}
              disableSelectionOnClick
            />
          </div>

          <Box mt={2} display="flex" justifyContent="flex-end">
            <Button onClick={() => setOpenListModal(false)} variant="outlined">
              Close
            </Button>
          </Box>
        </Box>
      </Dialog>

      {/* Firm Details Dialog */}
      <Dialog
        open={!!selectedFirm}
        onClose={() => setSelectedFirm(null)}
        maxWidth="sm"
        fullWidth
      >
        <Box p={3}>
          <Typography variant="h6" mb={2}>
            Firm Details
          </Typography>

          {selectedFirm && (
            <TableContainer>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell>
                      <b>Client Name</b>
                    </TableCell>
                    <TableCell>{selectedFirm.clientName}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <b>Email</b>
                    </TableCell>
                    <TableCell>{selectedFirm.email}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <b>Phone</b>
                    </TableCell>
                    <TableCell>{selectedFirm.phone}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <b>GSTIN</b>
                    </TableCell>
                    <TableCell>{selectedFirm.gstin}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <b>PAN</b>
                    </TableCell>
                    <TableCell>{selectedFirm.pan}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <b>Bank Name</b>
                    </TableCell>
                    <TableCell>{selectedFirm.bankName}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <b>Account Number</b>
                    </TableCell>
                    <TableCell>{selectedFirm.accountNumber}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <b>IFSC Code</b>
                    </TableCell>
                    <TableCell>{selectedFirm.ifscCode}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <b>Address</b>
                    </TableCell>
                    <TableCell>
                      {`${selectedFirm.flat || ''}, ${selectedFirm.building || ''}, 
${selectedFirm.road || ''}, ${selectedFirm.area || ''}, 
${selectedFirm.city || ''}, ${selectedFirm.state || ''}, 
${selectedFirm.pincode || ''}`}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <b>Status</b>
                    </TableCell>
                    <TableCell>{selectedFirm.status}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          )}

          <Box mt={2} display="flex" justifyContent="flex-end">
            <Button onClick={() => setSelectedFirm(null)} variant="outlined">
              Close
            </Button>
          </Box>
        </Box>
      </Dialog>
    </CommonPageLayout>
  );
};

export default FirmMasterPage;
