import React, { useState, useEffect } from "react";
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
  Paper
} from "@mui/material";
import { FirmMasterService } from "../../API/SuperAdmin/Firm.Service";
import { CompanyService } from "../../API/SuperAdmin/Company.Service";

const firmService = new FirmMasterService();
const companyService = new CompanyService();

const steps = ["Basic Info", "Address Info", "Bank & Tax Info"];

const FirmMasterPage = () => {
  const [firmData, setFirmData] = useState({
    firmName: "",
    clientName: "",
    gstin: "",
    pan: "",
    flat: "",
    premiseOrBuilding: "",
    roadStreetLane: "",
    areaLocation: "",
    townCityDistrict: "",
    pincode: "",
    state: "",
    phoneNumber: "",
    email: "",
    currency: "",
    status: "Active",
    bankName: "",
    accountNumber: "",
    ifscCode: "",
    gstPercentage: 0,
    defaultTax: "",
    otherLicense: "",
    otherDetails: "",
  });

  const [firms, setFirms] = useState([]);
  const [editId, setEditId] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  const [companies, setCompanies] = useState([]);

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
      console.error(err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFirmData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCompanySelect = (e) => {
    const selectedName = e.target.value;
    const selectedCompany = companies.find((c) => c.name === selectedName);

    if (selectedCompany) {
      setFirmData((prev) => ({
        ...prev,
        firmName: selectedCompany.name,
        gstin: selectedCompany.gstin || "",
        pan: selectedCompany.pan || "",
        flat: selectedCompany.flat || "",
        premiseOrBuilding: selectedCompany.premiseOrBuilding || "",
        roadStreetLane: selectedCompany.roadStreetLane || "",
        areaLocation: selectedCompany.areaLocation || "",
        townCityDistrict: selectedCompany.townCityDistrict || "",
        pincode: selectedCompany.pincode || "",
        state: selectedCompany.state || "",
      }));
    } else {
      setFirmData((prev) => ({ ...prev, firmName: selectedName }));
    }
  };

  const resetForm = () => {
    setFirmData({
      firmName: "",
      clientName: "",
      gstin: "",
      pan: "",
      flat: "",
      premiseOrBuilding: "",
      roadStreetLane: "",
      areaLocation: "",
      townCityDistrict: "",
      pincode: "",
      state: "",
      phoneNumber: "",
      email: "",
      currency: "",
      status: "Active",
      bankName: "",
      accountNumber: "",
      ifscCode: "",
      gstPercentage: 0,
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


  if (!firmData.firmName || !firmData.bankName || !firmData.accountNumber || !firmData.ifscCode) {
    alert("Company, Bank Name, Account Number, and IFSC Code are required.");
    return;
  }

  try {
    // Find selected company object
    const selectedCompany = companies.find(c => c.name === firmData.firmName);

    const payload = {
      company: selectedCompany ? selectedCompany._id : null, 
      clientName: firmData.clientName,
      gstin: firmData.gstin,
      pan: firmData.pan,
      flat: firmData.flat,
      premiseOrBuilding: firmData.premiseOrBuilding,
      roadStreetLane: firmData.roadStreetLane,
      areaLocation: firmData.areaLocation,
      townCityDistrict: firmData.townCityDistrict,
      pincode: firmData.pincode,
      state: firmData.state,
      phoneNo: firmData.phoneNumber,
      email: firmData.email,
      currency: firmData.currency,
      status: firmData.status,
      bankName: firmData.bankName,
      accountNumber: firmData.accountNumber,
      ifsc: firmData.ifscCode,
      gstPercentage: Number(firmData.gstPercentage),
      defaultTax: firmData.defaultTax,
      otherLicense: firmData.otherLicense,
      otherDetails: firmData.otherDetails,
    };

    console.log("Payload to send:", payload);

    if (editId) {
      await firmService.updateFirm(editId, payload);
    } else {
      await firmService.addFirm(payload);
    }

    resetForm();
    fetchFirms();
  } catch (err) {
    console.error(err.response?.data || err.message);
    alert(err.response?.data?.message || "Error saving firm. Check form fields.");
  }
};

  const handleEdit = (firm) => {
    setFirmData({
      ...firm,
      ifscCode: firm.ifsc || "",
      phoneNumber: firm.phoneNo || "",
      gstPercentage: firm.gstPercentage || 0,
    });
    setEditId(firm._id);
    setActiveStep(0);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this firm?")) {
      try {
        await firmService.deleteFirm(id);
        fetchFirms();
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    
    <Box p={3}>
         <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h5" mb={2}>
        {editId ? "Update Firm" : "Add Firm"}
      </Typography>
                 
                  <Button variant="outlined" onClick={() => setView("list")}>View All Firm</Button>
              </Box>
  
<Paper elevation={3} sx={{p: 3}}>
      <Stepper activeStep={activeStep} alternativeLabel>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

     <form onSubmit={handleSubmit}>
  <Grid container spacing={2} mt={2}>
    {/* Step 0: Basic Info */}
    {activeStep === 0 && (
      <>
        <Grid item>
  <label htmlFor="firmName" style={{ marginBottom: '8px', display: 'block' }}>
    Company Name
  </label>
  <TextField
    id="firmName"
    name="firmName"
    select
    value={firmData.firmName}
    onChange={handleCompanySelect}
    variant="outlined"
    sx={{
      width: '330px',
      '& .MuiInputBase-root': { height: '40px' },
      '& .MuiOutlinedInput-input': { padding: '8px' }
    }}
  >
    {companies.length > 0 ? (
      companies.map((company) => (
        <MenuItem key={company._id} value={company.name}>
          {company.name}
        </MenuItem>
      ))
    ) : (
      <MenuItem disabled>No companies found</MenuItem>
    )}
  </TextField>
</Grid>


      <Grid item>
  <label htmlFor="clientName" style={{ marginBottom: '8px', display: 'block' }}>Client Name</label>
  <TextField
    id="clientName"
    name="clientName"
    value={firmData.clientName}
    onChange={handleChange}
    variant="outlined"
    sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
    required
  />
</Grid>

<Grid item>
  <label htmlFor="gstPercentage" style={{ marginBottom: '8px', display: 'block' }}>GST %</label>
  <TextField
    id="gstPercentage"
    name="gstPercentage"
    select
    value={firmData.gstPercentage}
    onChange={handleChange}
    variant="outlined"
    sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
  >
    {[0, 5, 12, 18, 28].map((val) => (
      <MenuItem key={val} value={val}>
        {val}%
      </MenuItem>
    ))}
  </TextField>
</Grid>

<Grid item>
  <label htmlFor="gstin" style={{ marginBottom: '8px', display: 'block' }}>GSTIN</label>
  <TextField
    id="gstin"
    name="gstin"
    value={firmData.gstin}
    onChange={handleChange}
    variant="outlined"
    sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
  />
</Grid>

<Grid item>
  <label htmlFor="pan" style={{ marginBottom: '8px', display: 'block' }}>PAN</label>
  <TextField
    id="pan"
    name="pan"
    value={firmData.pan}
    onChange={handleChange}
    variant="outlined"
    sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
  />
</Grid>

      </>
    )}

    {/* Step 1: Address Info */}
    {activeStep === 1 && (
      <>
   <Grid item>
  <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>Flat</label>
  <TextField
    id="flat"
    name="flat"
    value={firmData.flat}
    onChange={handleChange}
    variant="outlined"
    sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
  />
</Grid>

<Grid item>
  <label htmlFor="premiseOrBuilding" style={{ marginBottom: '8px', display: 'block' }}>Premise/Building</label>
  <TextField
    id="premiseOrBuilding"
    name="premiseOrBuilding"
    value={firmData.premiseOrBuilding}
    onChange={handleChange}
    variant="outlined"
    sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
  />
</Grid>

<Grid item>
  <label htmlFor="roadStreetLane" style={{ marginBottom: '8px', display: 'block' }}>Road/Street/Lane</label>
  <TextField
    id="roadStreetLane"
    name="roadStreetLane"
    value={firmData.roadStreetLane}
    onChange={handleChange}
    variant="outlined"
    sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
  />
</Grid>

<Grid item>
  <label htmlFor="areaLocation" style={{ marginBottom: '8px', display: 'block' }}>Area/Location</label>
  <TextField
    id="areaLocation"
    name="areaLocation"
    value={firmData.areaLocation}
    onChange={handleChange}
    variant="outlined"
    sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
  />
</Grid>

<Grid item>
  <label htmlFor="townCityDistrict" style={{ marginBottom: '8px', display: 'block' }}>Town/City/District</label>
  <TextField
    id="townCityDistrict"
    name="townCityDistrict"
    value={firmData.townCityDistrict}
    onChange={handleChange}
    variant="outlined"
    sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
  />
</Grid>

<Grid item>
  <label htmlFor="pincode" style={{ marginBottom: '8px', display: 'block' }}>Pincode</label>
  <TextField
    id="pincode"
    name="pincode"
    value={firmData.pincode}
    onChange={handleChange}
    variant="outlined"
    sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
  />
</Grid>

<Grid item>
  <label htmlFor="state" style={{ marginBottom: '8px', display: 'block' }}>State</label>
  <TextField
    id="state"
    name="state"
    value={firmData.state}
    onChange={handleChange}
    variant="outlined"
    sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
  />
</Grid>

      </>
    )}

    {/* Step 2: Bank & Tax Info */}
    {activeStep === 2 && (
      <>
      <Grid item>
  <label htmlFor="bankName" style={{ marginBottom: '8px', display: 'block' }}>Bank Name</label>
  <TextField
    id="bankName"
    name="bankName"
    value={firmData.bankName}
    onChange={handleChange}
    variant="outlined"
    sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
    required
  />
</Grid>

<Grid item>
  <label htmlFor="accountNumber" style={{ marginBottom: '8px', display: 'block' }}>Account Number</label>
  <TextField
    id="accountNumber"
    name="accountNumber"
    value={firmData.accountNumber}
    onChange={handleChange}
    variant="outlined"
    sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
    required
  />
</Grid>

<Grid item>
  <label htmlFor="ifscCode" style={{ marginBottom: '8px', display: 'block' }}>IFSC Code</label>
  <TextField
    id="ifscCode"
    name="ifscCode"
    value={firmData.ifscCode}
    onChange={handleChange}
    variant="outlined"
    sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
    required
  />
</Grid>

<Grid item>
  <label htmlFor="phoneNumber" style={{ marginBottom: '8px', display: 'block' }}>Phone Number</label>
  <TextField
    id="phoneNumber"
    name="phoneNumber"
    value={firmData.phoneNumber}
    onChange={handleChange}
    variant="outlined"
    sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
  />
</Grid>

<Grid item>
  <label htmlFor="email" style={{ marginBottom: '8px', display: 'block' }}>Email</label>
  <TextField
    id="email"
    name="email"
    value={firmData.email}
    onChange={handleChange}
    variant="outlined"
    sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
  />
</Grid>

<Grid item>
  <label htmlFor="currency" style={{ marginBottom: '8px', display: 'block' }}>Currency</label>
  <TextField
    id="currency"
    name="currency"
    value={firmData.currency}
    onChange={handleChange}
    variant="outlined"
    sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
  />
</Grid>

<Grid item>
  <label htmlFor="status" style={{ marginBottom: '8px', display: 'block' }}>Status</label>
  <TextField
    id="status"
    select
    name="status"
    value={firmData.status}
    onChange={handleChange}
    variant="outlined"
    sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
  >
    <MenuItem value="Active">Active</MenuItem>
    <MenuItem value="Inactive">Inactive</MenuItem>
  </TextField>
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
      <Button onClick={resetForm} variant="outlined" color="secondary" sx={{ ml: 2 }}>
        Cancel
      </Button>
    )}
  </Box>
  
</form>
</Paper>
    </Box>
    
  );
};

export default FirmMasterPage;
