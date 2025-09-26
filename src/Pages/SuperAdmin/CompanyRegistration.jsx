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
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  Card,
  CardContent,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import axios from "axios";
import { PlanService } from "../../API/SuperAdmin/PlanSubcription.Service";
import { CompanyService } from "../../API/SuperAdmin/Company.Service";
import { toast } from "react-toastify"; 

const planService = new PlanService();
const companyService = new CompanyService();

const steps = ["Company Details", "Compliance & Documents", "Authorized Person"];


const initialCompanyData = {
  companyName: "",
  address: "",
  registrationYear: "",
  registrationNo: "",
  natureOfCompany: "",
  email: "",
  phoneNumber: "",
  natureOfBusiness: "",
  website: "",
  logo: null,
  plan: "",
  leaveSetupType: "",
  branch: "",
  pfCoverageDate: "",
  esiNumber: "",
  ptRegCertificate: null,
  ptEnrCertificateNumber: "",
  pfRegionalOffice: "",
  pensionCoverageDate: "",
  esiLocalOffice: "",
  ptoCircleNumber: "",
  gstin: "",
  tanRegNumber: "",
  tdsCircle: "",
  lwfRegNumber: "",
  labourIdentification: "",
  typeOfDeduction: "",
  paoCode: "",
  ddoCode: "",
  ministryName: "",
  paoRegNo: "",
  ddoRegNo: "",
  authorizedPersonName: "",
  designation: "",
  dob: "",
  fathersName: "",
  sex: "",
  authorizedPersonAddress: "",
  authorizedPersonPhone: "",
  authorizedPersonEmail: "",
  password: "",
};

const CompanyManagement = () => {
  const [plans, setPlans] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [activeStep, setActiveStep] = useState(0);
  const [editId, setEditId] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null);

  const [companyData, setCompanyData] = useState({
    companyName: "",
    address: "",
    registrationYear: "",
    registrationNo: "",
    natureOfCompany: "",
    email: "",
    phoneNumber: "",
    natureOfBusiness: "",
    website: "",
    logo: null,
    plan: "",
    leaveSetupType: "",
    branch: "",
    pfCoverageDate: "",
    esiNumber: "",
    ptRegCertificate: null,
    ptEnrCertificateNumber: "",
    pfRegionalOffice: "",
    pensionCoverageDate: "",
    esiLocalOffice: "",
    ptoCircleNumber: "",
    gstin: "",
    tanRegNumber: "",
    tdsCircle: "",
    lwfRegNumber: "",
    labourIdentification: "",
    typeOfDeduction: "",
    paoCode: "",
    ddoCode: "",
    ministryName: "",
    paoRegNo: "",
    ddoRegNo: "",
    authorizedPersonName: "",
    designation: "",
    dob: "",
    fathersName: "",
    sex: "",
    authorizedPersonAddress: "",
    authorizedPersonPhone: "",
    authorizedPersonEmail: "",
    password: "",
  });

  useEffect(() => {
    fetchPlans();
    fetchCompanies();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await planService.getPlans();
      console.log("Fetched plans:", response?.data);  
      setPlans(response?.data || []);
    } catch (err) {
      console.error("Error fetching plans:", err.message);
    }
  };

  const fetchCompanies = async () => {
    try {
      const response = await companyService.getCompanies();
      setCompanies(response?.data || []);
      console.log("Fetched companiesddd:", response?.data); 
    } catch (err) {
      console.error("Error fetching companies:", err.message);
    }
  };

  const handleNext = () => setActiveStep((prev) => prev + 1);
  const handleBack = () => setActiveStep((prev) => prev - 1);


const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();

    Object.entries(companyData).forEach(([key, value]) => {
      // Only append a file if it's a new File object
      if (key === "logo" || key === "ptRegCertificate") {
        if (value instanceof File) {
          formData.append(key, value);
        }
      } 
     
      else if (value !== null && value !== undefined) {
        formData.append(key, value);
      }
    });

    try {
      if (editId) {
        await companyService.updateCompany(editId, formData);
        toast.success("Company updated successfully!");
      } else {
        await companyService.addCompany(formData);
        toast.success("Company added successfully!");
      }
      setCompanyData(initialCompanyData); // Reset form
      setEditId(null);
      fetchCompanies();
      setActiveStep(0);
    } catch (err) {
      console.error("Error saving company:", err.response?.data || err.message);
      toast.error(err.response?.data?.message || "Failed to save company");
    }
  };
  console.log("Company Data before submit:", editId, companyData);



 const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setCompanyData((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setCompanyData((prev) => ({ ...prev, [name]: value }));
    }
  };





 const handleEdit = (company) => {
    const formatDate = (dateString) => (dateString ? dateString.split("T")[0] : "");

    setCompanyData({
      companyName: company.companyName || "",
      address: company.address || "",
      registrationYear: company.registrationYear || "",
      registrationNo: company.registrationNo || "",
      natureOfCompany: company.natureOfCompany || "",
      email: company.email || "",
      phoneNumber: company.phoneNumber || "",
      natureOfBusiness: company.natureOfBusiness || "",
      website: company.website || "",
      logo: company.logo || null, 
      plan: company.plan?._id || company.plan || "",
      leaveSetupType: company.leaveSetupType || "",
      branch: company.branch || "",
      pfCoverageDate: formatDate(company.pfCoverageDate),
      esiNumber: company.esiNumber || "",
      ptRegCertificate: company.ptRegCertificate || null, // Keep existing cert path
      ptEnrCertificateNumber: company.ptEnrCertificateNumber || "",
      pfRegionalOffice: company.pfRegionalOffice || "",
      pensionCoverageDate: formatDate(company.pensionCoverageDate),
      esiLocalOffice: company.esiLocalOffice || "",
      ptoCircleNumber: company.ptoCircleNumber || "",
      gstin: company.gstin || "",
      tanRegNumber: company.tanRegNumber || "",
      tdsCircle: company.tdsCircle || "",
      lwfRegNumber: company.lwfRegNumber || "",
      labourIdentification: company.labourIdentification || "",
      typeOfDeduction: company.typeOfDeduction || "",
      paoCode: company.paoCode || "",
      ddoCode: company.ddoCode || "",
      ministryName: company.ministryName || "",
      paoRegNo: company.paoRegNo || "",
      ddoRegNo: company.ddoRegNo || "",
      authorizedPersonName: company.authorizedPersonName || "",
      designation: company.designation || "",
      dob: formatDate(company.dob),
      fathersName: company.fathersName || "",
      sex: company.sex || "",
      authorizedPersonAddress: company.authorizedPersonAddress || "",
      authorizedPersonPhone: company.authorizedPersonPhone || "",
      authorizedPersonEmail: company.authorizedPersonEmail || "",
      password: "", // Always clear password on edit
    });

    setEditId(company.company_id);
    setActiveStep(0);
  };




const handleDelete = async (id) => {
  if (!window.confirm("❌ Are you sure you want to delete this company?")) return;

  try {
    await companyService.deleteCompany(id);
    alert("✅ Company deleted successfully!");
    fetchCompanies(); 
  } catch (err) {
    console.error("Error deleting company:", err.response?.data || err.message);
    alert(err.response?.data?.message || "Failed to delete company");
  }
};

console.log("id to delete:", editId);
console.log("Selected Company:", selectedCompany);

  const handleView = (company) => setSelectedCompany(company);
  const handleClose = () => setSelectedCompany(null);

  const renderStep1 = () => (
    <Grid container spacing={2}>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Company Name"
          name="companyName"
          fullWidth
          value={companyData.companyName}
          onChange={handleChange}
          required
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Address"
          name="address"
          fullWidth
          value={companyData.address}
          onChange={handleChange}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Registration Year"
          name="registrationYear"
          fullWidth
          value={companyData.registrationYear}
          onChange={handleChange}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Registration No"
          name="registrationNo"
          fullWidth
          value={companyData.registrationNo}
          onChange={handleChange}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Nature Of Company"
          name="natureOfCompany"
          fullWidth
          value={companyData.natureOfCompany}
          onChange={handleChange}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Email"
          name="email"
          type="email"
          fullWidth
          value={companyData.email}
          onChange={handleChange}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Phone"
          name="phoneNumber"
          fullWidth
          value={companyData.phoneNumber}
          onChange={handleChange}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Nature Of Business"
          name="natureOfBusiness"
          fullWidth
          value={companyData.natureOfBusiness}
          onChange={handleChange}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Website"
          name="website"
          fullWidth
          value={companyData.website}
          onChange={handleChange}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
      <Button variant="contained" component="label">
  Upload Logo
  <input type="file" hidden name="logo" onChange={handleChange} />
</Button>
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          select
          label="Plan"
          name="plan"
          fullWidth
          value={companyData.plan}
          onChange={handleChange}
        >
          <MenuItem value="">Select Plan</MenuItem>
          {plans.map((p) => (
            <MenuItem key={p._id} value={p._id}>
              {p.planName}
            </MenuItem>
          ))}
        </TextField>
      </Grid>
    </Grid>
  );


const renderStep2 = () => (
  <Grid container spacing={2}>
    <Grid item xs={12} sm={6}>
      <TextField
        label="Leave Setup Type"
        name="leaveSetupType"
        fullWidth
        value={companyData.leaveSetupType}
        onChange={handleChange}
      />
    </Grid>
    <Grid item xs={12} sm={6}>
      <TextField
        label="Branch"
        name="branch"
        fullWidth
        value={companyData.branch}
        onChange={handleChange}
      />
    </Grid>
    <Grid item xs={12} sm={6}>
      <TextField
        label="PF Coverage Date"
        type="date"
        name="pfCoverageDate"
        InputLabelProps={{ shrink: true }}
        fullWidth
        value={companyData.pfCoverageDate}
        onChange={handleChange}
      />
    </Grid>
    <Grid item xs={12} sm={6}>
      <TextField
        label="ESI Number"
        name="esiNumber"
        fullWidth
        value={companyData.esiNumber}
        onChange={handleChange}
      />
    </Grid>
    <Grid item xs={12} sm={6}>
      <Button variant="contained" component="label" fullWidth>
  Upload PT Reg Certificate
  <input type="file" hidden name="ptRegCertificate" onChange={handleChange} />
</Button>
    </Grid>
    <Grid item xs={12} sm={6}>
      <TextField
        label="PT Enr Certificate No"
        name="ptEnrCertificateNumber"
        fullWidth
        value={companyData.ptEnrCertificateNumber}
        onChange={handleChange}
      />
    </Grid>
 <Grid item xs={12} sm={6}>
      <TextField
        label="PF Regional Office"
        name="pfRegionalOffice"
        fullWidth
        value={companyData.pfRegionalOffice}
        onChange={handleChange}
      />
    </Grid>
     <Grid item xs={12} sm={6}>
      <TextField
        label="Pension Coverage Date"
        name="pensionCoverageDate"
        fullWidth
        value={companyData.pensionCoverageDate}
        onChange={handleChange}
      />
    </Grid>
     <Grid item xs={12} sm={6}>
      <TextField
        label="ESI Local Office"
        name="esiLocalOffice"
        fullWidth
        value={companyData.esiLocalOffice}
        onChange={handleChange}
      />
    </Grid>
     <Grid item xs={12} sm={6}>
      <TextField
        label="PTO Circle Number"
        name="ptoCircleNumber"
        fullWidth
        value={companyData.ptoCircleNumber}
        onChange={handleChange}
      />
    </Grid>
   
    <Grid item xs={12} sm={6}>
      <TextField
        label="GSTIN"
        name="gstin"
        fullWidth
        value={companyData.gstin}
        onChange={handleChange}
      />
    </Grid>
    <Grid item xs={12} sm={6}>
      <TextField
        label="TAN Reg Number"
        name="tanRegNumber"
        fullWidth
        value={companyData.tanRegNumber}
        onChange={handleChange}
      />
    </Grid>
    <Grid item xs={12} sm={6}>
      <TextField
        label="TDS Circle"
        name="tdsCircle"
        fullWidth
        value={companyData.tdsCircle}
        onChange={handleChange}
      />
    </Grid>
    <Grid item xs={12} sm={6}>
      <TextField
        label="LWF Reg Number"
        name="lwfRegNumber"
        fullWidth
        value={companyData.lwfRegNumber}
        onChange={handleChange}
      />
    </Grid>
    <Grid item xs={12} sm={6}>
      <TextField
        label="Labour Identification"
        name="labourIdentification"
        fullWidth
        value={companyData.labourIdentification}
        onChange={handleChange}
      />
    </Grid>
    <Grid item xs={12} sm={6}>
      <TextField
        label="Type of Deduction"
        name="typeOfDeduction"
        fullWidth
        value={companyData.typeOfDeduction}
        onChange={handleChange}
      />
    </Grid>
    <Grid item xs={12} sm={6}>
      <TextField
        label="PAO Code"
        name="paoCode"
        fullWidth
        value={companyData.paoCode}
        onChange={handleChange}
      />
    </Grid>
    <Grid item xs={12} sm={6}>
      <TextField
        label="DDO Code"
        name="ddoCode"
        fullWidth
        value={companyData.ddoCode}
        onChange={handleChange}
      />
    </Grid>
    <Grid item xs={12} sm={6}>
      <TextField
        label="Ministry Name"
        name="ministryName"
        fullWidth
        value={companyData.ministryName}
        onChange={handleChange}
      />
    </Grid>
    <Grid item xs={12} sm={6}>
      <TextField
        label="PAO Reg No"
        name="paoRegNo"
        fullWidth
        value={companyData.paoRegNo}
        onChange={handleChange}
      />
    </Grid>
    <Grid item xs={12} sm={6}>
      <TextField
        label="DDO Reg No"
        name="ddoRegNo"
        fullWidth
        value={companyData.ddoRegNo}
        onChange={handleChange}
      />
    </Grid>
  </Grid>
);


  // Step 3
  const renderStep3 = () => (
    <Grid container spacing={2}>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Authorized Person Name"
          name="authorizedPersonName"
          fullWidth
          value={companyData.authorizedPersonName}
          onChange={handleChange}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Designation"
          name="designation"
          fullWidth
          value={companyData.designation}
          onChange={handleChange}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          label="DOB"
          type="date"
          name="dob"
          InputLabelProps={{ shrink: true }}
          fullWidth
          value={companyData.dob}
          onChange={handleChange}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Father's Name"
          name="fathersName"
          fullWidth
          value={companyData.fathersName}
          onChange={handleChange}
        />
      </Grid>
    <Grid item xs={12} sm={6}>
  <TextField
    select
    label="Sex"
    name="sex"
    fullWidth
    value={companyData.sex}
    onChange={handleChange}
    required
  >
    <MenuItem value="">Select Sex</MenuItem> 
    <MenuItem value="Male">Male</MenuItem>
    <MenuItem value="Female">Female</MenuItem>
    <MenuItem value="Other">Other</MenuItem>
  </TextField>
</Grid>

      <Grid item xs={12} sm={6}>
        <TextField
          label="Authorized Person Address"
          name="authorizedPersonAddress"
          fullWidth
          value={companyData.authorizedPersonAddress}
          onChange={handleChange}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Phone"
          name="authorizedPersonPhone"
          fullWidth
          value={companyData.authorizedPersonPhone}
          onChange={handleChange}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Email"
          name="authorizedPersonEmail"
          fullWidth
          value={companyData.authorizedPersonEmail}
          onChange={handleChange}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Password"
          name="password"
          type="password"
          fullWidth
          value={companyData.password}
          onChange={handleChange}
        />
      </Grid>
    </Grid>
  );

  return (
    <Box p={3}>
  <Typography variant="h5" mb={2}>
    {editId ? "Update Company" : "Add Company"}
  </Typography>

  {/* Stepper */}
  <Stepper activeStep={activeStep} sx={{ mb: 3 }}>
    {steps.map((label) => (
      <Step key={label}>
        <StepLabel>{label}</StepLabel>
      </Step>
    ))}
  </Stepper>

  {/* Render Steps */}
  {activeStep === 0 && renderStep1()}
  {activeStep === 1 && renderStep2()}
  {activeStep === 2 && renderStep3()}

  {/* Navigation Buttons */}
  <Box mt={2}>
    <Button disabled={activeStep === 0} onClick={handleBack} sx={{ mr: 2 }}>
      Back
    </Button>
    {activeStep < steps.length - 1 ? (
      <Button variant="contained" onClick={handleNext}>
        Next
      </Button>
    ) : (
      <Button variant="contained" color="primary" onClick={handleSubmit}>
        {editId ? "Update Company" : "Submit"}
      </Button>
    )}
  </Box>

  {/* Companies Table */}
  <Box mt={4}>
    <Typography variant="h6" mb={2}>
      Companies List
    </Typography>

    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Company Name</TableCell>
            <TableCell>Email</TableCell>
            <TableCell>Phone</TableCell>
            <TableCell>Plan</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {companies.map((c) => (
            <TableRow key={c._id}>
              <TableCell>{c.companyName}</TableCell>
              <TableCell>{c.email}</TableCell>
              <TableCell>{c.phoneNumber || c.phone}</TableCell>
              <TableCell>{c.plan?.planName || c.plan}</TableCell>
              <TableCell>
                <IconButton onClick={() => handleView(c)} color="secondary">
                  <VisibilityIcon />
                </IconButton>
                <IconButton onClick={() => handleEdit(c)} color="primary">
                  <EditIcon />
                </IconButton>
                <IconButton onClick={() => handleDelete(company)} color="error">
                  <DeleteIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
          {companies.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} align="center">
                No companies found
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>

   
<Dialog open={!!selectedCompany} onClose={handleClose} maxWidth="md" fullWidth>
  <DialogTitle>Company Details</DialogTitle>
  <DialogContent>
    {selectedCompany && (
      <Card variant="outlined" sx={{ mt: 2, p: 2 }}>
        <CardContent>
          <TableContainer>
            <Table>
              <TableBody>
                {[
                  { label: "Company Name", value: selectedCompany.companyName },
                  { label: "Email", value: selectedCompany.email },
                  { label: "Phone", value: selectedCompany.phoneNumber || selectedCompany.phone },
                  { label: "Plan", value: selectedCompany.plan?.planName || selectedCompany.plan },
                  { label: "Address", value: selectedCompany.address },
                  { label: "Registration Year", value: selectedCompany.registrationYear },
                  { label: "Registration No", value: selectedCompany.registrationNo },
                  { label: "Nature Of Company", value: selectedCompany.natureOfCompany },
                  { label: "Nature Of Business", value: selectedCompany.natureOfBusiness },
                  { label: "Website", value: selectedCompany.website },
                  { label: "Leave Setup Type", value: selectedCompany.leaveSetupType },
                  { label: "Branch", value: selectedCompany.branch },
                  {
                    label: "PF Coverage Date",
                    value: selectedCompany.pfCoverageDate
                      ? new Date(selectedCompany.pfCoverageDate).toLocaleDateString()
                      : "",
                  },
                  { label: "ESI Number", value: selectedCompany.esiNumber },
                  { label: "PT Enr Certificate No", value: selectedCompany.ptEnrCertificateNumber },
                  { label: "GSTIN", value: selectedCompany.gstin },
                  { label: "TAN Reg Number", value: selectedCompany.tanRegNumber },
                  { label: "TDS Circle", value: selectedCompany.tdsCircle },
                  { label: "LWF Reg Number", value: selectedCompany.lwfRegNumber },
                  { label: "Labour Identification", value: selectedCompany.labourIdentification },
                  { label: "Type Of Deduction", value: selectedCompany.typeOfDeduction },
                  { label: "PAO Code", value: selectedCompany.paoCode },
                  { label: "DDO Code", value: selectedCompany.ddoCode },
                  { label: "Ministry Name", value: selectedCompany.ministryName },
                  { label: "PAO Reg No", value: selectedCompany.paoRegNo },
                  { label: "DDO Reg No", value: selectedCompany.ddoRegNo },
                  { label: "Authorized Person Name", value: selectedCompany.authorizedPersonName },
                  { label: "Designation", value: selectedCompany.designation },
                  {
                    label: "DOB",
                    value: selectedCompany.dob ? new Date(selectedCompany.dob).toLocaleDateString() : "",
                  },
                  { label: "Father's Name", value: selectedCompany.fathersName },
                  { label: "Sex", value: selectedCompany.sex },
                  { label: "Authorized Person Address", value: selectedCompany.authorizedPersonAddress },
                  { label: "Authorized Person Phone", value: selectedCompany.authorizedPersonPhone },
                  { label: "Authorized Person Email", value: selectedCompany.authorizedPersonEmail },
                ].map((field, index) => (
                  <TableRow key={index}>
                    <TableCell sx={{ fontWeight: 600, width: "40%" }}>{field.label}</TableCell>
                    <TableCell>{field.value || "-"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    )}
  </DialogContent>
</Dialog>


  </Box>
</Box>

  );
};

export default CompanyManagement;
