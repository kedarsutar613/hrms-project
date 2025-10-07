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
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { FirmMasterService } from "../../API/SuperAdmin/Firm.Service";
import { CompanyService } from "../../API/SuperAdmin/Company.Service";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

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
  const [view, setView] = useState("form");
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
      console.log("Full response:", response);


      const data = response?.data || response;
      console.log("Data to set in state:", data);

      setFirms(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error("Error fetching firms:", err);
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



    try {
      // Find selected company object
      const selectedCompany = companies.find(c => c.name === firmData.firmName);

      const payload = {
        company: selectedCompany ? selectedCompany._id : null,
        bankName: firmData.bankName,
        gstSlab: `${firmData.gstPercentage}%`,   // build string like "0%", "5%", etc.
        accountNumber: firmData.accountNumber,
        ifscCode: firmData.ifscCode,
        currency: firmData.currency,
        status: firmData.status,
      };


      console.log("Payload to send:", payload);

      if (editId) {
        await firmService.updateFirm(editId, payload);
        toast.success("Firm updated successfully!");
      } else {
        await firmService.addFirm(payload);
        toast.success("Firm added successfully!");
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
      firmName: firm.company?.name || "",
      clientName: firm.clientName || "",
      gstin: firm.company?.gstin || "",
      pan: firm.company?.pan || "",
      flat: firm.company?.flat || "",
      premiseOrBuilding: firm.company?.premiseOrBuilding || "",
      roadStreetLane: firm.company?.roadStreetLane || "",
      areaLocation: firm.company?.areaLocation || "",
      townCityDistrict: firm.company?.townCityDistrict || "",
      pincode: firm.company?.pincode || "",
      state: firm.company?.state || "",
      phoneNumber: firm.phoneNo || "",
      email: firm.company?.email || "",
      currency: firm.currency || "",
      status: firm.status || "Active",
      bankName: firm.bankName || "",
      accountNumber: firm.accountNumber || "",
      ifscCode: firm.ifsc || "",
      gstPercentage: firm.gstPercentage || 0,
      defaultTax: firm.defaultTax || "",
      otherLicense: firm.otherLicense || "",
      otherDetails: firm.otherDetails || "",
    });
    setEditId(firm._id);
    setActiveStep(0);
  };


  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this firm?")) {
      try {
        await firmService.deleteFirm(id);
        toast.success("Firm deleted successfully!");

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

        <Button variant="outlined" onClick={() => setOpenListModal(true)}>
          View All Firm
        </Button>


      </Box>

      <Paper elevation={3} sx={{ p: 3 }}>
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
      <Dialog open={openListModal} onClose={() => setOpenListModal(false)} maxWidth="md" fullWidth>
        <Box p={3}>
          <Typography variant="h6" mb={2}>
            All Firms
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Company Name</TableCell>

                  <TableCell>GST %</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {firms.map((firm) => (
                  <TableRow key={firm._id}>
                    <TableCell>{firm.company?.name}</TableCell>

                    <TableCell>{firm.gstSlab}</TableCell>
                    <TableCell>{firm.status}</TableCell>
                    <TableCell>
                      <IconButton onClick={() => { handleEdit(firm); setOpenListModal(false); }} color="primary">
                        <EditIcon />
                      </IconButton>
                      <IconButton onClick={() => handleDelete(firm._id)} color="primary">
                        <DeleteIcon />
                      </IconButton>
                      <IconButton onClick={() => setSelectedFirm(firm)} color="primary">
                        <VisibilityIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>

            </Table>
          </TableContainer>
          <Box mt={2} display="flex" justifyContent="flex-end">
            <Button onClick={() => setOpenListModal(false)} variant="outlined">
              Close
            </Button>
          </Box>
        </Box>
      </Dialog>

      {/* Firm Details Dialog */}
      <Dialog open={!!selectedFirm} onClose={() => setSelectedFirm(null)} maxWidth="sm" fullWidth>
        <Box p={3}>
          <Typography variant="h6" mb={2}>
            Firm Details
          </Typography>
          {selectedFirm && (
            <TableContainer>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell><b>Company Name</b></TableCell>
                    <TableCell>{selectedFirm.company?.name}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><b>Email</b></TableCell>
                    <TableCell>{selectedFirm.company.email}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><b>Phone</b></TableCell>
                    <TableCell>{selectedFirm.company.countryCodePhoneNo}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><b>GSTIN</b></TableCell>
                    <TableCell>{selectedFirm.company.gstin}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><b>PAN</b></TableCell>
                    <TableCell>{selectedFirm.company.pan}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><b>Bank Name</b></TableCell>
                    <TableCell>{selectedFirm.bankName}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><b>Account Number</b></TableCell>
                    <TableCell>{selectedFirm.accountNumber}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><b>IFSC</b></TableCell>
                    <TableCell>{selectedFirm.ifscCode}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><b>Currency</b></TableCell>
                    <TableCell>{selectedFirm.currency}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><b>Address</b></TableCell>
                    <TableCell>
                      {`${selectedFirm.company.flat || ""}, ${selectedFirm.company.premiseOrBuilding || ""}, 
      ${selectedFirm.company.roadStreetLane || ""}, ${selectedFirm.company.areaLocation || ""}, 
      ${selectedFirm.company.townCityDistrict || ""}, ${selectedFirm.company.state || ""}, 
      ${selectedFirm.company.pincode || ""}`}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><b>Status</b></TableCell>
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

    </Box>

  );
};

export default FirmMasterPage;
