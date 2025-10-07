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

import {EmployeService} from "../../API/HR Services/Employee.service"

import { toast } from "react-toastify";
import { LocationService } from "../../API/SuperAdmin/Location.service";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css"



const employeService = new EmployeService()


const locationService = new LocationService();


const steps = ["Employe", "Finace", "Other", "Nominee", "Family"];

const initialCompanyData = {
  code: "",
  name: "",

  // Permanent Address
  permFlat: "",
  permPremiseOrBuilding: "",
  permRoadStreetLane: "",
  permAreaLocation: "",
  permTownCityDistrict: "",
  permPincode: "",
  permState: "",

  // Residential Address
  resFlat: "",
  resPremiseOrBuilding: "",
  resRoadStreetLane: "",
  resAreaLocation: "",
  resTownCityDistrict: "",
  resPincode: "",
  resState: "",

  typeOfCompany: "",
  pan: "",
  tan: "",
  registrationYear: "",
  registrationNo: "",
  countryCodePhoneNo: "",
  email: "",
  website: "",
  logo: "",
  pfNumber: "",
  pfCoverageDate: "",
  esicNumber: "",
  esicCoverageDate: "",
  ptRegCertificateNumber: "",
  ptEnrCertificateNumber: "",
  plan: "",
  leaveSetupType: "",
  responsiblePerson: "",
  authorizedPersonName: "",
  designation: "",
  dateOfBirth: "",
  sex: "",
  authPersonFlat: "",
  authPersonPremiseOrBuilding: "",
  authPersonRoadStreetLane: "",
  authPersonAreaLocation: "",
  authPersonTownCityDistrict: "",
  authPersonPincode: "",
  authPersonState: "",
  authPersonCountryCodePhone: "",
  gstin: "",
  typeOfDeductor: "",
  tdsCircle: "",
  tanRegNo: "",
  ainOfPAO_TO_CDDO: "",
  lwfRegNumber: "",
  labourIdentificationNo: "",
  branchOrDivision: "",
  principleEmployerName: "",
  principleEmployerAddress: "",
  authPersonCountryCode: "",
  authPersonPhone: "",
  authPersonEmail: "",
  authPersonPAN: "",
  countryCode: "",
  phone: "",
};



const Employee = () => {
  const [plans, setPlans] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [activeStep, setActiveStep] = useState(0);
  const [editId, setEditId] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [view, setView] = useState("form"); // 'form' or 'list'
  const [companyData, setCompanyData] = useState(initialCompanyData);
  const [locations, setLocations] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [contrtrycode, setCountrycode] = useState([]);


  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === "file") {
      setCompanyData((prev) => ({
        ...prev,
        [name]: files[0],
      }));
    } else {
      setCompanyData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };
  const payload = {
  };



  useEffect(() => {
    fetchPlans();
    fetchCompanies();
    fetchLocations();
    fetchDistricts();
    fetchCountrycode();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await planService.getPlans();
      setPlans(response?.data || []);
    } catch (err) {
      console.error("Error fetching plans:", err.message);
    }
  };

  const fetchLocations = async () => {
    try {
      const response = await locationService.getStates();
      console.log(response?.data)
      setStates(response?.data || []);
    } catch (err) {
      console.error("Error fetching locations:", err.message);
    }
  };

  const fetchDistricts = async (stateCode) => {
    try {
      const response = await locationService.getDistricts(stateCode);
      console.log("kkk", response?.data)
      setDistricts(response?.data || []);
    } catch (err) {
      console.error("Error fetching districts:", err.message);
    }
  };

  const fetchCountrycode = async () => {
    try {
      const response = await locationService.getCountrycode();
      console.log("kkpp", response)
      setCountrycode(response?.data || []);
    } catch (err) {
      console.log("Error fetching contrtrycode:", err.message);
    }
  }
  const fetchCompanies = async () => {
    try {
      const response = await employeService.getEmploye();
      console.log("Fetched Companies Response:", response);


      if (response?.data) {
        console.log("Companies List:", response.data);
        setCompanies(response.data);
      } else {
        console.log("No companies found in response");
        setCompanies([]);
      }
    } catch (err) {
      console.error("Error fetching companies:", err.message);
    }
  };

  const handleNext = () => setActiveStep((prev) => prev + 1);
  const handleBack = () => setActiveStep((prev) => prev - 1);

  // Add PAN validation
  const validatePAN = (pan) => {
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    return panRegex.test(pan.toUpperCase());
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  const formData = new FormData();

  // Add files first
  if (companyData.employeePhoto) {
    formData.append("photo", companyData.employeePhoto);
  }
  if (companyData.familyPhoto) {
    formData.append("familyPhoto", companyData.familyPhoto);
  }

  // Add other fields
  for (const key in companyData) {
    if (key !== "employeePhoto" && key !== "familyPhoto" && companyData[key] != null) {
      if (typeof companyData[key] === "object" && !Array.isArray(companyData[key])) {
        formData.append(key, JSON.stringify(companyData[key]));
      } else if (Array.isArray(companyData[key])) {
        formData.append(key, JSON.stringify(companyData[key]));
      } else {
        formData.append(key, companyData[key]);
      }
    }
  }

  // Combine phone numbers
  formData.append('countryCodePhoneNo', `${companyData.countryCode || ""}${companyData.phone || ""}`);
  formData.append('authPersonCountryCodePhone', `${companyData.authPersonCountryCode || ""}${companyData.authPersonPhone || ""}`);

  // 🔹 Log all FormData key-value pairs
  console.log("FormData contents:");
  for (let [key, value] of formData.entries()) {
    if (value instanceof File) {
      console.log(key, value.name); // show file name
    } else {
      console.log(key, value);
    }
  }

  try {
    if (editId) {
      await employeService.updateEmploye(editId, formData);
      toast.success("Employee updated successfully!");
    } else {
      await employeService.addEmploye(formData);
      toast.success("Employee added successfully!");
    }
  } catch (err) {
    console.error("Full error object:", err);
    console.error("Error response:", err.response);
    toast.error(err.response?.data?.message || "Failed to save employee");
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
      esicNumber: company.esicNumber || "",
      ptRegCertificate: company.ptRegCertificate || null,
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
      password: "",
    });

    setEditId(company.company_id);
    setView("form"); // Switch to form view for editing

    let stepToOpen = 0;

    // Check if step 3 fields exist
    if (company.gstin || company.tdsCircle || company.typeOfDeduction || company.deductorType) {
      stepToOpen = 2; // Step 3
    }
    // Check if step 2 fields exist (authorized person)
    else if (company.authorizedPersonName || company.designation) {
      stepToOpen = 1; // Step 2
    } else {
      stepToOpen = 0; // Step 1
    }

    setActiveStep(stepToOpen);

  };

  const [nominees, setNominees] = useState([
    {
      name: "",
      address: "",
      district: "",
      state: "",
      pin: "",
      relationWithEmployee: "",
      dateOfBirth: "",
      proportionToPratuity: "",
      maritalStatus: "",
      religion: "",
      fatherOrHusbandName: "",
      residingWithEmployee: "",
      guardianName: "",
      guardianAddress: "",
      relationWithNominee: "",
      aadhaarNumber: "",
    },
  ]);


  const handleNomineeChange = (index, field, value) => {
    const updated = [...nominees];
    updated[index][field] = value;
    setNominees(updated);
  };

  const handleAddNominee = () => {
    setNominees([
      ...nominees,
      {
        name: "",
        address: "",
        district: "",
        state: "",
        pin: "",
        relationWithEmployee: "",
        dateOfBirth: "",
        proportionToPratuity: "",
        maritalStatus: "",
        religion: "",
        fatherOrHusbandName: "",
        residingWithEmployee: "",
        guardianName: "",
        guardianAddress: "",
        relationWithNominee: "",
        aadhaarNumber: "",
      },
    ]);
  };




const [education, setEducation] = useState([
  {
    qualification: "",
    university: "",
    subject: "",
    year: "",
    percentage: "",
  },
]);


const handleEducationChange = (index, field, value) => {
  const updated = [...education];
  updated[index][field] = value;
  setEducation(updated);
};


const handleAddEducation = () => {
  setEducation([
    ...education,
    { qualification: "", university: "", subject: "", year: "", percentage: "" },
  ]);
};

// 4. Delete row
const handleDeleteEducation = (index) => {
  const updated = [...education];
  updated.splice(index, 1);
  setEducation(updated);
};

  const handleDelete = async (id) => {
    if (!id) {
      console.log("Deleting company with ID:", id);
      toast.error("Company ID is missing");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this company?")) return;

    try {
      await companyService.deleteCompany(id);

      toast.success("Company deleted successfully!");
      fetchCompanies(); // refresh list
    } catch (err) {
      console.error("Error deleting company:", err.response?.data || err.message);
      toast.error(err.response?.data?.message || "Failed to delete company");
    }
  };

  // State
const [familyMembers, setFamilyMembers] = useState([
  {
    name: "",
    address: "",
    district: "",
    state: "",
    relationWithEmployee: "",
    dateOfBirth: "",
    residingWithEmployee: "",
    aadhaarNumber: "",
  },
]);

// Handle change
const handleFamilyChange = (index, field, value) => {
  const updated = [...familyMembers];
  updated[index][field] = value;
  setFamilyMembers(updated);
};

// Add new
const handleAddFamily = () => {
  setFamilyMembers([
    ...familyMembers,
    {
      name: "",
      address: "",
      district: "",
      state: "",
      relationWithEmployee: "",
      dateOfBirth: "",
      residingWithEmployee: "",
      aadhaarNumber: "",
    },
  ]);
};

// Delete row
const handleDeleteFamily = (index) => {
  const updated = [...familyMembers];
  updated.splice(index, 1);
  setFamilyMembers(updated);
};


  const handleView = (company) => setSelectedCompany(company);
  const handleClose = () => setSelectedCompany(null);
  const commonTextFieldProps = {
    variant: "outlined",
    fullWidth: true,
    onChange: handleChange,
    InputLabelProps: { shrink: true },
  };
  const handleDeleteNominee = (index) => {
    const updated = [...nominees];
    updated.splice(index, 1);
    setNominees(updated);
  };
  


  const renderStep1 = () => (
    <Grid container spacing={3}>
      {/* Row 1 */}
      <Grid container spacing={3} justifyContent="flex-start">
        {/* Code */}
        <Grid item>
          <label htmlFor="aadhaarNumber" style={{ marginBottom: '8px', display: 'block' }}>AadhaarNumber</label>
          <TextField
            id="aadhaarNumber"
            name="aadhaarNumber"
            value={companyData.aadhaarNumber}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>

      
<Grid item>
  <label htmlFor="code" style={{ marginBottom: '8px', display: 'block' }}>Code</label>
  <TextField
    id="code"
    name="code"
    value={companyData.code}
    variant="outlined"
    onChange={handleChange}
    sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
  />
</Grid>


        {/* Name */}
        <Grid item>
          <label htmlFor="companyName" style={{ marginBottom: '8px', display: 'block' }}>Name</label>
          <TextField
            id="name"
            name="name"
            value={companyData.name}
            variant="outlined"
            onChange={handleChange}
            sx={{
              width: '330px',
              '& .MuiInputBase-root': { height: '40px' },
              '& .MuiOutlinedInput-input': { padding: '8px' }
            }}
          />

        </Grid>
      </Grid>

     <label htmlFor="permFlat" style={{ marginBottom: '8px', display: 'block' }}>Permanent Address</label>
<Grid container spacing={3} marginTop={-1}>
  <Grid item>
     <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>Flat</label>
    <TextField
      id="permFlat"
      name="permFlat"
      value={companyData.permFlat}
      variant="outlined"
      onChange={handleChange}
  
      sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
    />
  </Grid>
  <Grid item>
     <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>Building</label>
    <TextField
      id="permPremiseOrBuilding"
      name="permPremiseOrBuilding"
      value={companyData.permPremiseOrBuilding}
      variant="outlined"
      onChange={handleChange}
     
      sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
    />
  </Grid>
  <Grid item>
     <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>Road</label>
    <TextField
      id="permRoadStreetLane"
      name="permRoadStreetLane"
      value={companyData.permRoadStreetLane}
      variant="outlined"
      onChange={handleChange}

      sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
    />
  </Grid>
  <Grid container spacing={3} marginTop={-1}>
  <Grid item>
     <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>Area</label>
    <TextField
      id="permAreaLocation"
      name="permAreaLocation"
      value={companyData.permAreaLocation}
      variant="outlined"
      onChange={handleChange}
     
      sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
    />
  </Grid>
  <Grid item>
     <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>City / District</label>
    <TextField
      id="permTownCityDistrict"
      name="permTownCityDistrict"
      value={companyData.permTownCityDistrict}
      variant="outlined"
      onChange={handleChange}
   
      sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
    />
  </Grid>
  <Grid item>
      <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>PIN</label>
    <TextField
      id="permPincode"
      name="permPincode"
      value={companyData.permPincode}
      variant="outlined"
      onChange={handleChange}
      
      sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
    />
  </Grid>
  </Grid>
   <Grid container spacing={3} marginTop={-1}>
  <Grid item>
  <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>State</label>
    <TextField
      id="permState"
      name="permState"
      select
      value={companyData.permState || ""}
      onChange={(e) => {
        const selectedState = e.target.value;
        setCompanyData(prev => ({
          ...prev,
          permState: selectedState,
          permTownCityDistrict: "",
        }));
        fetchDistricts(selectedState);
      }}
    
      sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
    >
      {states.map(s => <MenuItem key={s.stateCode} value={s.stateCode}>{s.stateName}</MenuItem>)}
    </TextField>
  </Grid>
            <Grid item>
  <label htmlFor="townCityDistrict" style={{ marginBottom: '8px', display: 'block' }}>
    District
  </label>
  <TextField
    id="townCityDistrict"
    name="townCityDistrict"
    select
    value={companyData.townCityDistrict || ""}
    onChange={handleChange}
    variant="outlined"
    sx={{
      width: '330px',
      '& .MuiInputBase-root': { height: '40px' },
      '& .MuiOutlinedInput-input': { padding: '8px' },
    }}
  >
    {districts.length > 0 ? (
      districts.map((district, index) => (
        <MenuItem key={index} value={district}>
          {district}
        </MenuItem>
      ))
    ) : (
      <MenuItem disabled>Select a state first</MenuItem>
    )}
  </TextField>
</Grid>

</Grid>
</Grid>

      <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>ResidentialAddress</label>

      <Grid container spacing={3} marginTop={-1}>

        <Grid item>
          <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>Flat</label>
          <TextField
            id="flat"
            name="flat"
            value={companyData.flat}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>

        <Grid item>
          <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>Building</label>
          <TextField
            id="building"
            name="building"
            value={companyData.building}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>
        <Grid item>
          <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>Road</label>
          <TextField
            id="road"
            name="road"
            value={companyData.road}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>

        <Grid container spacing={3} marginTop={-1}>
          <Grid item >
            <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>Area</label>
            <TextField
              id="area"
              name="area"
              value={companyData.area}
              variant="outlined"
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>
          <Grid item>
            <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>City</label>
            <TextField
              id="city"
              name="city"
              value={companyData.city}
              variant="outlined"
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>
          <Grid item>
            <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>PIN</label>
            <TextField
              id="pin"
              name="pin"
              value={companyData.pin}
              variant="outlined"
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>
        </Grid>

        <Grid container spacing={3} marginTop={-1}>
          <Grid item>
            <label
              htmlFor="state"
              style={{ marginBottom: "8px", display: "block" }}
            >
              State
            </label>
            <TextField
              id="state"
              name="state"
              select
              value={companyData.state || ""}
              onChange={(e) => {
                const selectedStateCode = e.target.value;

                setCompanyData((prev) => ({
                  ...prev,
                  state: selectedStateCode,
                  district: "",
                }));

                fetchDistricts(selectedStateCode);
              }}
              variant="outlined"
              sx={{
                width: "330px",
                "& .MuiInputBase-root": { height: "40px" },
                "& .MuiOutlinedInput-input": { padding: "8px" },
              }}
            >
              {states.length > 0 ? (
                states.map((s) => (
                  <MenuItem key={s.stateCode} value={s.stateCode}>
                    {s.stateName}
                  </MenuItem>
                ))
              ) : (
                <MenuItem disabled>No states found</MenuItem>
              )}
            </TextField>
          </Grid>



        <Grid item>
  <label htmlFor="townCityDistrict" style={{ marginBottom: '8px', display: 'block' }}>
    District
  </label>
  <TextField
    id="townCityDistrict"
    name="townCityDistrict"
    select
    value={companyData.townCityDistrict || ""}
    onChange={handleChange}
    variant="outlined"
    sx={{
      width: '330px',
      '& .MuiInputBase-root': { height: '40px' },
      '& .MuiOutlinedInput-input': { padding: '8px' },
    }}
  >
    {districts.length > 0 ? (
      districts.map((district, index) => (
        <MenuItem key={index} value={district}>
          {district}
        </MenuItem>
      ))
    ) : (
      <MenuItem disabled>Select a state first</MenuItem>
    )}
  </TextField>
</Grid>


        </Grid>
      </Grid>


      <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>Employee / HR Details</label>
      <Grid container spacing={3} marginTop={-1}>

        {/* Extra Employee / HR Fields */}

        {/* Email */}
        <Grid item>
          <label htmlFor="email" style={{ marginBottom: '8px', display: 'block' }}>Email</label>
          <TextField
            id="email"
            name="email"
            value={companyData.email || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>

        {/* Date of Birth */}
        <Grid item>
          <label htmlFor="dateOfBirth" style={{ marginBottom: '8px', display: 'block' }}>Date of Birth</label>
          <TextField
            id="dateOfBirth"
            name="dateOfBirth"
            type="date"
            value={companyData.dateOfBirth || ""}
            onChange={handleChange}
            variant="outlined"
            InputLabelProps={{ shrink: true }}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* PAN */}
        <Grid item>
          <label htmlFor="pan" style={{ marginBottom: '8px', display: 'block' }}>PAN</label>
          <TextField
            id="pan"
            name="pan"
            value={companyData.pan || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* NASSCOM Reg No */}
        <Grid item>
          <label htmlFor="nasscomRegNo" style={{ marginBottom: '8px', display: 'block' }}>NASSCOM Reg No</label>
          <TextField
            id="nasscomRegNo"
            name="nasscomRegNo"
            value={companyData.nasscomRegNo || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Gender */}
        <Grid item>
          <label htmlFor="gender" style={{ marginBottom: '8px', display: 'block' }}>Gender</label>
          <TextField
            select
            id="gender"
            name="gender"
            value={companyData.gender || ""}
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          >
            <MenuItem value="Male">Male</MenuItem>
            <MenuItem value="Female">Female</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
          </TextField>
        </Grid>

        {/* Marital Status */}
        <Grid item>
          <label htmlFor="maritalStatus" style={{ marginBottom: '8px', display: 'block' }}>Marital Status</label>
          <TextField
            select
            id="maritalStatus"
            name="maritalStatus"
            value={companyData.maritalStatus || ""}
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          >
            <MenuItem value="Single">Single</MenuItem>
            <MenuItem value="Married">Married</MenuItem>
            <MenuItem value="Divorced">Divorced</MenuItem>
            <MenuItem value="Widowed">Widowed</MenuItem>
          </TextField>
        </Grid>

        {/* Father's Name */}
        <Grid item>
          <label htmlFor="fatherName" style={{ marginBottom: '8px', display: 'block' }}>Father's Name</label>
          <TextField
            id="fatherName"
            name="fatherName"
            value={companyData.fatherName || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Mother's Name */}
        <Grid item>
          <label htmlFor="motherName" style={{ marginBottom: '8px', display: 'block' }}>Mother's Name</label>
          <TextField
            id="motherName"
            name="motherName"
            value={companyData.motherName || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Caste */}
        <Grid item>
          <label htmlFor="caste" style={{ marginBottom: '8px', display: 'block' }}>Caste</label>
          <TextField
            id="caste"
            name="caste"
            value={companyData.caste || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Religion */}
        <Grid item>
          <label htmlFor="religion" style={{ marginBottom: '8px', display: 'block' }}>Religion</label>
          <TextField
            id="religion"
            name="religion"
            value={companyData.religion || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Blood Group */}
        <Grid item>
          <label htmlFor="bloodGroup" style={{ marginBottom: '8px', display: 'block' }}>Blood Group</label>
          <TextField
            id="bloodGroup"
            name="bloodGroup"
            value={companyData.bloodGroup || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Nationality */}
        <Grid item>
          <label htmlFor="nationality" style={{ marginBottom: '8px', display: 'block' }}>Nationality</label>
          <TextField
            id="nationality"
            name="nationality"
            value={companyData.nationality || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Date of Marriage */}
        <Grid item>
          <label htmlFor="dateOfMarriage" style={{ marginBottom: '8px', display: 'block' }}>Date of Marriage</label>
          <TextField
            id="dateOfMarriage"
            name="dateOfMarriage"
            type="date"
            value={companyData.dateOfMarriage || ""}
            onChange={handleChange}
            variant="outlined"
            InputLabelProps={{ shrink: true }}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* No of Dependents */}
        <Grid item>
          <label htmlFor="noOfDependents" style={{ marginBottom: '8px', display: 'block' }}>No of Dependents</label>
          <TextField
            id="noOfDependents"
            name="noOfDependents"
            value={companyData.noOfDependents || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Spouse */}
        <Grid item>
          <label htmlFor="spouse" style={{ marginBottom: '8px', display: 'block' }}>Spouse</label>
          <TextField
            id="spouse"
            name="spouse"
            value={companyData.spouse || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>
         <Grid item>
          <label htmlFor="spouse" style={{ marginBottom: '8px', display: 'block' }}>Phone</label>
          <TextField
            id="phone"
            name="phone"
            value={companyData.phone || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>


        {/* Internal ID */}
        <Grid item>
          <label htmlFor="internalId" style={{ marginBottom: '8px', display: 'block' }}>Internal ID</label>
          <TextField
            id="internalId"
            name="internalId"
            value={companyData.internalId || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Notice Period */}
        <Grid item>
          <label htmlFor="noticePeriod" style={{ marginBottom: '8px', display: 'block' }}>Notice Period</label>
          <TextField
            id="noticePeriod"
            name="noticePeriod"
            value={companyData.noticePeriod || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Joining Date */}
        <Grid item>
          <label htmlFor="joiningDate" style={{ marginBottom: '8px', display: 'block' }}>Joining Date</label>
          <TextField
            id="joiningDate"
            name="joiningDate"
            type="date"
            value={companyData.joiningDate || ""}
            onChange={handleChange}
            variant="outlined"
            InputLabelProps={{ shrink: true }}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Probation Period */}
        <Grid item>
          <label htmlFor="probationPeriod" style={{ marginBottom: '8px', display: 'block' }}>Probation Period</label>
          <TextField
            id="probationPeriod"
            name="probationPeriod"
            value={companyData.probationPeriod || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Confirmation Date */}
        <Grid item>
          <label htmlFor="confirmationDate" style={{ marginBottom: '8px', display: 'block' }}>Confirmation Date</label>
          <TextField
            id="confirmationDate"
            name="confirmationDate"
            type="date"
            value={companyData.confirmationDate || ""}
            onChange={handleChange}
            variant="outlined"
            InputLabelProps={{ shrink: true }}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Resignation Letter Date */}
        <Grid item>
          <label htmlFor="resignationLetterDate" style={{ marginBottom: '8px', display: 'block' }}>Resignation Letter Date</label>
          <TextField
            id="resignationLetterDate"
            name="resignationLetterDate"
            type="date"
            value={companyData.resignationLetterDate || ""}
            onChange={handleChange}
            variant="outlined"
            InputLabelProps={{ shrink: true }}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Resignation Date (LWD) */}
        <Grid item>
          <label htmlFor="lastWorkingDate" style={{ marginBottom: '8px', display: 'block' }}>Resignation Date (LWD)</label>
          <TextField
            id="lastWorkingDate"
            name="lastWorkingDate"
            type="date"
            value={companyData.lastWorkingDate || ""}
            onChange={handleChange}
            variant="outlined"
            InputLabelProps={{ shrink: true }}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Appraisal Date */}
        <Grid item>
          <label htmlFor="appraisalDate" style={{ marginBottom: '8px', display: 'block' }}>Appraisal Date</label>
          <TextField
            id="appraisalDate"
            name="appraisalDate"
            type="date"
            value={companyData.appraisalDate || ""}
            onChange={handleChange}
            variant="outlined"
            InputLabelProps={{ shrink: true }}
       sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

      <Grid item>
  <label htmlFor="photo" style={{ marginBottom: '8px', display: 'block' }}>Employe Photo</label>
  
  <Button
    variant="contained"
    component="label"
    sx={{ width: '330px', height: '56px' }}
  >
    Choose File
    <input
  type="file"
  hidden
  name="employeePhoto"
  accept="image/*"
  onChange={(e) => {
    const file = e.target.files?.[0];
    if (file) {
      setCompanyData(prev => ({
        ...prev,
        employeePhoto: file
      }));
    }
  }}
/>

  </Button>

 {companyData.employeePhoto instanceof File && (
  <Typography variant="body2" mt={1}>
    {companyData.employeePhoto.name}
  </Typography>
)}

</Grid>

   <Grid item>
  <label htmlFor="photo" style={{ marginBottom: '8px', display: 'block' }}>Family Photo</label>
  
  <Button
    variant="contained"
    component="label"
    sx={{ width: '330px', height: '56px' }}
  >
    Choose File
  <input
  type="file"
  hidden
  name="familyPhoto"
  accept="image/*"
  onChange={(e) => {
    const file = e.target.files?.[0];
    if (file) {
      setCompanyData(prev => ({
        ...prev,
        familyPhoto: file
      }));
    }
  }}
/>

  </Button>

{companyData.familyPhoto instanceof File && (
  <Typography variant="body2" mt={1}>
    {companyData.familyPhoto.name}
  </Typography>
)}

</Grid>


        {/* Reason */}
        <Grid item>
          <label htmlFor="reason" style={{ marginBottom: '8px', display: 'block' }}>Reason</label>
          <TextField
            id="reason"
            name="reason"
            value={companyData.reason || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Date of Death */}
        <Grid item>
          <label htmlFor="dateOfDeath" style={{ marginBottom: '8px', display: 'block' }}>Date of Death</label>
          <TextField
            id="dateOfDeath"
            name="dateOfDeath"
            type="date"
            value={companyData.dateOfDeath || ""}
            onChange={handleChange}
            variant="outlined"
            InputLabelProps={{ shrink: true }}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Commitment Completion Date */}
        <Grid item>
          <label htmlFor="commitmentCompletionDate" style={{ marginBottom: '8px', display: 'block' }}>Commitment Completion Date</label>
          <TextField
            id="commitmentCompletionDate"
            name="commitmentCompletionDate"
            type="date"
            value={companyData.commitmentCompletionDate || ""}
            onChange={handleChange}
            variant="outlined"
            InputLabelProps={{ shrink: true }}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Identity Mark */}
        <Grid item>
          <label htmlFor="identityMark" style={{ marginBottom: '8px', display: 'block' }}>Identity Mark</label>
          <TextField
            id="identityMark"
            name="identityMark"
            value={companyData.identityMark || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Reimbursement Applicable */}
        <Grid item>
          <label htmlFor="reimbursementApplicable" style={{ marginBottom: '8px', display: 'block' }}>Reimbursement Applicable</label>
          <TextField
            select
            id="reimbursementApplicable"
            name="reimbursementApplicable"
            value={companyData.reimbursementApplicable || ""}
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          >
            <MenuItem value="Yes">Yes</MenuItem>
            <MenuItem value="No">No</MenuItem>
          </TextField>
        </Grid>


      </Grid>


    </Grid>
  );

  const renderStep2 = () => (
    <Grid container spacing={3}>
      {/* Row 6 - Bank Details */}
      <Grid container spacing={3} marginTop={-1}>
        <Grid item>
          <label htmlFor="bankName" style={{ marginBottom: '8px', display: 'block' }}>Bank Name</label>
          <TextField
            id="bankName"
            name="bankName"
            value={companyData.bankName || ""}
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>
        <Grid item>
          <label htmlFor="bankBranch" style={{ marginBottom: '8px', display: 'block' }}>Bank Branch</label>
          <TextField
            id="bankBranch"
            name="bankBranch"
            value={companyData.bankBranch || ""}
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>
        <Grid item>
          <label htmlFor="bankIFSC" style={{ marginBottom: '8px', display: 'block' }}>Bank IFSC</label>
          <TextField
            id="bankIFSC"
            name="bankIFSC"
            value={companyData.bankIFSC || ""}
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>
      </Grid>

      <Grid container spacing={3} marginTop={-1}>
        <Grid item>
          <label htmlFor="bankAddress" style={{ marginBottom: '8px', display: 'block' }}>Bank Address</label>
          <TextField
            id="bankAddress"
            name="bankAddress"
            value={companyData.bankAddress || ""}
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>
        <Grid item>
          <label htmlFor="nameAsPerAccount" style={{ marginBottom: '8px', display: 'block' }}>Name as per A/C</label>
          <TextField
            id="nameAsPerAccount"
            name="nameAsPerAccount"
            value={companyData.nameAsPerAccount || ""}
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>
        <Grid item>
          <label htmlFor="salaryAccountNumber" style={{ marginBottom: '8px', display: 'block' }}>Salary A/C Number</label>
          <TextField
            id="salaryAccountNumber"
            name="salaryAccountNumber"
            value={companyData.salaryAccountNumber || ""}
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>
      </Grid>

      <Grid container spacing={3} marginTop={-1}>
        <Grid item>
          <label htmlFor="paymentMode" style={{ marginBottom: '8px', display: 'block' }}>Payment Mode</label>
          <TextField
            select
            id="paymentMode"
            name="paymentMode"
            value={companyData.paymentMode || ""}
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          >
            <MenuItem value="Cash">Cash</MenuItem>
            <MenuItem value="Cheque">Cheque</MenuItem>
            <MenuItem value="Transfer">Bank Transfer</MenuItem>
          </TextField>
        </Grid>
        <Grid item>
          <label htmlFor="accountType" style={{ marginBottom: '8px', display: 'block' }}>A/C Type</label>
          <TextField
            select
            id="accountType"
            name="accountType"
            value={companyData.accountType || ""}
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          >
            <MenuItem value="Savings">Savings</MenuItem>
            <MenuItem value="Current">Current</MenuItem>
            <MenuItem value="Salary">Salary</MenuItem>
          </TextField>
        </Grid>
        <Grid item>
          <label htmlFor="bankRefNo" style={{ marginBottom: '8px', display: 'block' }}>Bank Ref No</label>
          <TextField
            id="bankRefNo"
            name="bankRefNo"
            value={companyData.bankRefNo || ""}
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>
      </Grid>

      {/* Row 7 - LIC Details */}
      <Grid container spacing={3} marginTop={-1}>
        <Grid item>
          <label htmlFor="wardCircleRange" style={{ marginBottom: '8px', display: 'block' }}>Ward/Circle/Range</label>
          <TextField
            id="wardCircleRange"
            name="wardCircleRange"
            value={companyData.wardCircleRange || ""}
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>
        <Grid item>
          <label htmlFor="licPolicyNumber" style={{ marginBottom: '8px', display: 'block' }}>LIC Policy Number</label>
          <TextField
            id="licPolicyNumber"
            name="licPolicyNumber"
            value={companyData.licPolicyNumber || ""}
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>
        <Grid item>
          <label htmlFor="policyTerm" style={{ marginBottom: '8px', display: 'block' }}>Policy Term</label>
          <TextField
            id="policyTerm"
            name="policyTerm"
            value={companyData.policyTerm || ""}
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>

        {/* Row 8 - LIC Extra */}
        <Grid container spacing={3} marginTop={-1}>
          <Grid item>
            <label htmlFor="licId" style={{ marginBottom: '8px', display: 'block' }}>LIC ID</label>
            <TextField
              id="licId"
              name="licId"
              value={companyData.licId || ""}
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>
          <Grid item>
            <label htmlFor="annualRenewalDate" style={{ marginBottom: '8px', display: 'block' }}>Annual Renewal Date</label>
            <TextField
              type="date"
              id="annualRenewalDate"
              name="annualRenewalDate"
              value={companyData.annualRenewalDate || ""}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>
        </Grid>

        {/* Row 9 - HRA, Bonus, Gratuity, LWF */}
        <Grid container spacing={3} marginTop={-1}>
          <Grid item>
            <label htmlFor="hraApplicable" style={{ marginBottom: '8px', display: 'block' }}>HRA Applicable</label>
            <TextField
              select
              id="hraApplicable"
              name="hraApplicable"
              value={companyData.hraApplicable || ""}
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            >
              <MenuItem value="Yes">Yes</MenuItem>
              <MenuItem value="No">No</MenuItem>
            </TextField>
          </Grid>
          <Grid item>
            <label htmlFor="bonusApplicable" style={{ marginBottom: '8px', display: 'block' }}>Bonus Applicable</label>
            <TextField
              select
              id="bonusApplicable"
              name="bonusApplicable"
              value={companyData.bonusApplicable || ""}
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            >
              <MenuItem value="Yes">Yes</MenuItem>
              <MenuItem value="No">No</MenuItem>
            </TextField>
          </Grid>
          <Grid item>
            <label htmlFor="gratuityApplicable" style={{ marginBottom: '8px', display: 'block' }}>Gratuity Applicable</label>
            <TextField
              select
              id="gratuityApplicable"
              name="gratuityApplicable"
              value={companyData.gratuityApplicable || ""}
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            >
              <MenuItem value="Yes">Yes</MenuItem>
              <MenuItem value="No">No</MenuItem>
            </TextField>
          </Grid>
        </Grid>

        <Grid container spacing={3} marginTop={-1}>
          <Grid item>
            <label htmlFor="lwfApplicable" style={{ marginBottom: '8px', display: 'block' }}>LWF Applicable</label>
            <TextField
              select
              id="lwfApplicable"
              name="lwfApplicable"
              value={companyData.lwfApplicable || ""}
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            >
              <MenuItem value="Yes">Yes</MenuItem>
              <MenuItem value="No">No</MenuItem>
            </TextField>
          </Grid>
          <Grid item>
            <label htmlFor="pfApplicable" style={{ marginBottom: '8px', display: 'block' }}>PF Applicable</label>
            <TextField
              select
              id="pfApplicable"
              name="pfApplicable"
              value={companyData.pfApplicable || ""}
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            >
              <MenuItem value="Enabled">Enabled</MenuItem>
              <MenuItem value="Disabled">Disabled</MenuItem>
              <MenuItem value="International Worker">International Worker</MenuItem>
            </TextField>
          </Grid>
        </Grid>

        {/* Row 10 - Education & Personal */}
        <Grid container spacing={3} marginTop={-1}>
          <Grid item>
            <label htmlFor="educationalQualification" style={{ marginBottom: '8px', display: 'block' }}>Educational Qualification</label>
            <TextField
              id="educationalQualification"
              name="educationalQualification"
              value={companyData.educationalQualification || ""}
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>
          <Grid item>
            <label htmlFor="nationality" style={{ marginBottom: '8px', display: 'block' }}>Nationality</label>
            <TextField
              id="nationality"
              name="nationality"
              value={companyData.nationality || ""}
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>
          <Grid item>
            <label htmlFor="physicallyHandicapped" style={{ marginBottom: '8px', display: 'block' }}>Physically Handicapped</label>
            <TextField
              select
              id="physicallyHandicapped"
              name="physicallyHandicapped"
              value={companyData.physicallyHandicapped || ""}
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            >
              <MenuItem value="Yes">Yes</MenuItem>
              <MenuItem value="No">No</MenuItem>
            </TextField>
          </Grid>
        </Grid>

        <Grid container spacing={3} marginTop={-1}>
          <Grid item>
            <label htmlFor="category" style={{ marginBottom: '8px', display: 'block' }}>Category</label>
            <TextField
              id="category"
              name="category"
              value={companyData.category || ""}
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>
          <Grid item>
            <label htmlFor="registeredInPMRPY" style={{ marginBottom: '8px', display: 'block' }}>Registered in PMRPY</label>
            <TextField
              select
              id="registeredInPMRPY"
              name="registeredInPMRPY"
              value={companyData.registeredInPMRPY || ""}
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            >
              <MenuItem value="Yes">Yes</MenuItem>
              <MenuItem value="No">No</MenuItem>
            </TextField>
          </Grid>
        </Grid>

        {/* Row 11 - PF Details */}
        <Grid container spacing={3} marginTop={-1}>
          <Grid item>
            <label htmlFor="pfMember" style={{ marginBottom: '8px', display: 'block' }}>If already member, enter PF</label>
            <TextField
              id="pfMember"
              name="pfMember"
              value={companyData.pfMember || ""}
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>
          <Grid item>
            <label htmlFor="pfJoiningDate" style={{ marginBottom: '8px', display: 'block' }}>PF Joining Date</label>
            <TextField
              type="date"
              id="pfJoiningDate"
              name="pfJoiningDate"
              value={companyData.pfJoiningDate || ""}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>
          <Grid item>
            <label htmlFor="pfNumber" style={{ marginBottom: '8px', display: 'block' }}>PF Number</label>
            <TextField
              id="pfNumber"
              name="pfNumber"
              value={companyData.pfNumber || ""}
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>
        </Grid>

        <Grid container spacing={3} marginTop={-1}>
          <Grid item>
            <label htmlFor="pfLastDate" style={{ marginBottom: '8px', display: 'block' }}>PF Last Date</label>
            <TextField
              type="date"
              id="pfLastDate"
              name="pfLastDate"
              value={companyData.pfLastDate || ""}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>
          <Grid item>
            <label htmlFor="uan" style={{ marginBottom: '8px', display: 'block' }}>UAN</label>
            <TextField
              id="uan"
              name="uan"
              value={companyData.uan || ""}
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>
          <Grid item>
            <label htmlFor="pensionApplicable" style={{ marginBottom: '8px', display: 'block' }}>Pension Applicable</label>
            <TextField
              select
              id="pensionApplicable"
              name="pensionApplicable"
              value={companyData.pensionApplicable || ""}
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            >
              <MenuItem value="Yes">Yes</MenuItem>
              <MenuItem value="No">No</MenuItem>
            </TextField>
          </Grid>
        </Grid>

        {/* Row 12 - ESI Details */}
        <Grid container spacing={3} marginTop={-1}>
          <Grid item>
            <label htmlFor="noLimit" style={{ marginBottom: '8px', display: 'block' }}>No Limit</label>
            <TextField
              id="noLimit"
              name="noLimit"
              value={companyData.noLimit || ""}
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>
          <Grid item>
            <label htmlFor="esiApplicable" style={{ marginBottom: '8px', display: 'block' }}>ESI Applicable</label>
            <TextField
              select
              id="esiApplicable"
              name="esiApplicable"
              value={companyData.esiApplicable || ""}
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            >
              <MenuItem value="Yes">Yes</MenuItem>
              <MenuItem value="No">No</MenuItem>
            </TextField>
          </Grid>
          <Grid item>
            <label htmlFor="pensionOnHigherWages" style={{ marginBottom: '8px', display: 'block' }}>Pension on Higher Wages</label>
            <TextField
              select
              id="pensionOnHigherWages"
              name="pensionOnHigherWages"
              value={companyData.pensionOnHigherWages || ""}
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            >
              <MenuItem value="Yes">Yes</MenuItem>
              <MenuItem value="No">No</MenuItem>
            </TextField>
          </Grid>
        </Grid>

        <Grid container spacing={3} marginTop={-1}>
          <Grid item>
            <label htmlFor="esiJoiningDate" style={{ marginBottom: '8px', display: 'block' }}>ESI Joining Date</label>
            <TextField
              type="date"
              id="esiJoiningDate"
              name="esiJoiningDate"
              value={companyData.esiJoiningDate || ""}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>
          <Grid item>
            <label htmlFor="esiNumber" style={{ marginBottom: '8px', display: 'block' }}>ESI Number</label>
            <TextField
              id="esiNumber"
              name="esiNumber"
              value={companyData.esiNumber || ""}
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>
          <Grid item>
            <label htmlFor="esiLastDate" style={{ marginBottom: '8px', display: 'block' }}>ESI Last Date</label>
            <TextField
              type="date"
              id="esiLastDate"
              name="esiLastDate"
              value={companyData.esiLastDate || ""}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>
        </Grid>

      </Grid>

    </Grid>
  );

  const renderStep3 = () => (

    <Grid container spacing={3}>

      
      <Grid container spacing={3} marginTop={-1}>
        <Grid item>
          <label htmlFor="recruitmentAgency" style={{ marginBottom: '8px', display: 'block' }}>Recruitment Agency</label>
          <TextField
            id="recruitmentAgency"
            name="recruitmentAgency"
            value={companyData.recruitmentAgency || ""}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>

        <Grid item>
          <label htmlFor="companyVehicle" style={{ marginBottom: '8px', display: 'block' }}>Company Vehicle</label>
          <TextField
            id="companyVehicle"
            name="companyVehicle"
            value={companyData.companyVehicle || ""}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>

        <Grid item>
          <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>Bank Mandate</label>
          <TextField
            id="bankMandate"
            name="bankMandate"
            value={companyData.bankMandate || ""}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>
      </Grid>

      {/* Row 6 - Corp Credit Card, Employment Status, Transport Route */}
      <Grid container spacing={3} marginTop={-1}>
        <Grid item>
          <label htmlFor="corpCreditCard" style={{ marginBottom: '8px', display: 'block' }}>Corp Credit Card Number</label>
          <TextField
            id="corpCreditCard"
            name="corpCreditCard"
            value={companyData.corpCreditCard || ""}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>

        <Grid item>
          <label htmlFor="employmentStatus" style={{ marginBottom: '8px', display: 'block' }}>Employment Status</label>
          <TextField
            id="employmentStatus"
            name="employmentStatus"
            value={companyData.employmentStatus || ""}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>

        <Grid item>
          <label htmlFor="transportRoute" style={{ marginBottom: '8px', display: 'block' }}>Transport Route</label>
          <TextField
            id="transportRoute"
            name="transportRoute"
            value={companyData.transportRoute || ""}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>
      </Grid>

      {/* Row 7 - Laptops and Work Location */}
      <Grid container spacing={3} marginTop={-1}>
        <Grid item>
          <label htmlFor="laptops" style={{ marginBottom: '8px', display: 'block' }}>Laptops</label>
          <TextField
            id="laptops"
            name="laptops"
            value={companyData.laptops || ""}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>

        <Grid item>
          <label htmlFor="workLocation" style={{ marginBottom: '8px', display: 'block' }}>Work Location</label>
          <TextField
            id="workLocation"
            name="workLocation"
            value={companyData.workLocation || ""}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>
      </Grid>

      {/* Row 8 - Educational Qualification Table */}
      {education.map((edu, index) => (
  <Grid
    container
    spacing={3}
    key={index}
    marginTop={2}
    padding={2}
    border="1px solid #ccc"
    borderRadius="8px"
    position="relative"
    bgcolor="#f9f9f9"
  >
    <Grid item xs={12} sm={6}>
      <label style={{ marginBottom: "8px", display: "block" }}>Qualification</label>
      <TextField
        value={edu.qualification}
        onChange={(e) => handleEducationChange(index, "qualification", e.target.value)}
        sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" } }}
      />
    </Grid>

    <Grid item xs={12} sm={6}>
      <label style={{ marginBottom: "8px", display: "block" }}>University</label>
      <TextField
        value={edu.university}
        onChange={(e) => handleEducationChange(index, "university", e.target.value)}
        sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" } }}
      />
    </Grid>

    <Grid item xs={12} sm={4}>
      <label style={{ marginBottom: "8px", display: "block" }}>Subject</label>
      <TextField
        value={edu.subject}
        onChange={(e) => handleEducationChange(index, "subject", e.target.value)}
        sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" } }}
      />
    </Grid>

    <Grid item xs={12} sm={4}>
      <label style={{ marginBottom: "8px", display: "block" }}>Year</label>
      <TextField
        value={edu.year}
        onChange={(e) => handleEducationChange(index, "year", e.target.value)}
        sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" } }}
      />
    </Grid>

    <Grid item xs={12} sm={4}>
      <label style={{ marginBottom: "8px", display: "block" }}>Percentage</label>
      <TextField
        value={edu.percentage}
        onChange={(e) => handleEducationChange(index, "percentage", e.target.value)}
        sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" } }}
      />
    </Grid>

    <Grid item xs={12} display="flex" justifyContent="space-between" alignItems="center">
      <strong>Education {index + 1}</strong>
      <IconButton color="error" onClick={() => handleDeleteEducation(index)}>
        <DeleteIcon />
      </IconButton>
    </Grid>
  </Grid>
))}

<Grid item xs={12}>
  <Button variant="outlined" onClick={handleAddEducation}>
    + Add New
  </Button>
</Grid>


     


    </Grid>
  );


  const renderStep4 = () => (

    <Grid container spacing={3}>
      {/* Your existing company fields */}
    
      {nominees.map((nominee, index) => (
        <Grid container spacing={3} key={index} marginTop={2} padding={2}
        border="1px solid #ccc"
          borderRadius="8px"
          position="relative"
          bgcolor="#f9f9f9">


          <Grid item xs={12} sm={6}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>Name</label>
            <TextField

              value={nominee.name}
              onChange={(e) => handleNomineeChange(index, "name", e.target.value)}

              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>Address</label>
            <TextField

              value={nominee.address}
              onChange={(e) => handleNomineeChange(index, "address", e.target.value)}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>District</label>
            <TextField

              value={nominee.district}
              onChange={(e) => handleNomineeChange(index, "district", e.target.value)}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>State</label>
            <TextField

              value={nominee.state}
              onChange={(e) => handleNomineeChange(index, "state", e.target.value)}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>PIN</label>
            <TextField

              value={nominee.pin}
              onChange={(e) => handleNomineeChange(index, "pin", e.target.value)}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>Relation with Employee</label>
            <TextField

              value={nominee.relationWithEmployee}
              onChange={(e) => handleNomineeChange(index, "relationWithEmployee", e.target.value)}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>Date of Birth</label>
            <TextField
              l
              type="date"
              InputLabelProps={{ shrink: true }}
              value={nominee.dateOfBirth}
              onChange={(e) => handleNomineeChange(index, "dateOfBirth", e.target.value)}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>Proportion to Pratuity</label>
            <TextField

              value={nominee.proportionToPratuity}
              onChange={(e) => handleNomineeChange(index, "proportionToPratuity", e.target.value)}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>Marital Status</label>
            <TextField

              value={nominee.maritalStatus}
              onChange={(e) => handleNomineeChange(index, "maritalStatus", e.target.value)}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }} llWidth
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>Religion</label>
            <TextField

              value={nominee.religion}
              onChange={(e) => handleNomineeChange(index, "religion", e.target.value)}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>Father's/Husband's Name</label>
            <TextField

              value={nominee.fatherOrHusbandName}
              onChange={(e) => handleNomineeChange(index, "fatherOrHusbandName", e.target.value)}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>Residing with Employee</label>
            <TextField

              value={nominee.residingWithEmployee}
              onChange={(e) => handleNomineeChange(index, "residingWithEmployee", e.target.value)}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>Guardian Name</label>
            <TextField

              value={nominee.guardianName}
              onChange={(e) => handleNomineeChange(index, "guardianName", e.target.value)}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>Guardian Address</label>
            <TextField

              value={nominee.guardianAddress}
              onChange={(e) => handleNomineeChange(index, "guardianAddress", e.target.value)}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>Relation with Nominee</label>
            <TextField

              value={nominee.relationWithNominee}
              onChange={(e) => handleNomineeChange(index, "relationWithNominee", e.target.value)}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>Nominee's Aadhaar Number</label>
            <TextField

              value={nominee.aadhaarNumber}
              onChange={(e) => handleNomineeChange(index, "aadhaarNumber", e.target.value)}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>
          <Grid item xs={12} display="flex" justifyContent="space-between" alignItems="center" marginLeft={70}>
            <strong>Nominee {index + 1}</strong>
            <IconButton color="error" onClick={() => handleDeleteNominee(index)}>
              <DeleteIcon />
            </IconButton>
          </Grid>
        </Grid>
      ))}

      <Grid item xs={12}>
        <Button variant="outlined" onClick={handleAddNominee}>
          + Add New
        </Button>
      </Grid>

    </Grid>
  );

  const renderStep5 = () => (

    <Grid container spacing={3}>
      {/* Company fields */}
      <Grid container spacing={3} marginTop={-1}>

      </Grid>

  {/* Family Members */}
{familyMembers.map((member, index) => (
  <Grid
    container
    spacing={2}
    key={index}
    marginTop={2}
    padding={2}
    border="1px solid #ccc"
    borderRadius="8px"
    position="relative"
    bgcolor="#f9f9f9"
  >
    <Grid item xs={12} sm={6}>
      <label style={{ marginBottom: "8px", display: "block" }}>Name</label>
      <TextField
        value={member.name}
        onChange={(e) => handleFamilyChange(index, "name", e.target.value)}
         sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
      />
    </Grid>

    <Grid item xs={12} sm={6}>
      <label style={{ marginBottom: "8px", display: "block" }}>Address</label>
      <TextField
        value={member.address}
        onChange={(e) => handleFamilyChange(index, "address", e.target.value)}
     sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
      />
    </Grid>

    <Grid item xs={12} sm={4}>
      <label style={{ marginBottom: "8px", display: "block" }}>District</label>
      <TextField
        value={member.district}
        onChange={(e) => handleFamilyChange(index, "district", e.target.value)}
          sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
      />
    </Grid>

    <Grid item xs={12} sm={4}>
      <label style={{ marginBottom: "8px", display: "block" }}>State</label>
      <TextField
        value={member.state}
        onChange={(e) => handleFamilyChange(index, "state", e.target.value)}
       sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
      />
    </Grid>

    <Grid item xs={12} sm={4}>
      <label style={{ marginBottom: "8px", display: "block" }}>Relation with Employee</label>
      <TextField
        value={member.relationWithEmployee}
        onChange={(e) => handleFamilyChange(index, "relationWithEmployee", e.target.value)}
    sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
      />
    </Grid>

    <Grid item xs={12} sm={4}>
      <label style={{ marginBottom: "8px", display: "block" }}>Date of Birth / Age</label>
      <TextField
        type="date"
        value={member.dateOfBirth}
        onChange={(e) => handleFamilyChange(index, "dateOfBirth", e.target.value)}
         sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
      />
    </Grid>

    <Grid item xs={12} sm={4}>
      <label style={{ marginBottom: "8px", display: "block" }}>Whether Residing with Him</label>
      <TextField
        value={member.residingWithEmployee}
        onChange={(e) => handleFamilyChange(index, "residingWithEmployee", e.target.value)}
      sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
      />
    </Grid>

    <Grid item xs={12} sm={4}>
      <label style={{ marginBottom: "8px", display: "block" }}>Family Member Aadhaar Number</label>
      <TextField
        value={member.aadhaarNumber}
        onChange={(e) => handleFamilyChange(index, "aadhaarNumber", e.target.value)}
         sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
      />
    </Grid>

    <Grid item xs={12} display="flex" justifyContent="space-between" alignItems="center">
      <strong>Family Member {index + 1}</strong>
      <IconButton color="error" onClick={() => handleDeleteFamily(index)}>
        <DeleteIcon />
      </IconButton>
    </Grid>
  </Grid>
))}




      <Grid item xs={12}>
        <Button variant="outlined" onClick={handleAddFamily}>
          + Add New
        </Button>
      </Grid>
    </Grid>

  );

  if (view === "list") {
    return (
      <Box p={3}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h5">Companies List</Typography>
          <Button variant="contained" onClick={() => setView('form')}>Add New Company</Button>
        </Box>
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
                <TableRow key={c.company_id}>
                  <TableCell>{c.name}</TableCell>
                  <TableCell>{c.email}</TableCell>
                  <TableCell>{c.countryCodePhoneNo}</TableCell>
                  <TableCell>{c.plan ? c.plan.planName : "-"}</TableCell>

                  <TableCell>
                    <IconButton onClick={() => handleView(c)} color="info">
                      <VisibilityIcon />
                    </IconButton>
                    <IconButton onClick={() => handleEdit(c)} color="primary">
                      <EditIcon />
                    </IconButton>
                    <IconButton onClick={() => handleDelete(c._id)} color="error">
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}

              <Dialog open={!!selectedCompany} onClose={handleClose} maxWidth="md" fullWidth>
                <DialogTitle>Company Details</DialogTitle>
                <DialogContent>
                  {selectedCompany && (
                    <TableContainer>
                      <Table>
                        <TableBody>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Name</TableCell>
                            <TableCell>{selectedCompany.name || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                            <TableCell>{selectedCompany.email || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Phone</TableCell>
                            <TableCell>{selectedCompany.phoneNumber || selectedCompany.phone || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Address</TableCell>
                            <TableCell>{selectedCompany.address || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Authorized Person Name</TableCell>
                            <TableCell>{selectedCompany.authorizedPersonName || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Designation</TableCell>
                            <TableCell>{selectedCompany.designation || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Date of Birth</TableCell>
                            <TableCell>{selectedCompany.dateOfBirth || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>PAN</TableCell>
                            <TableCell>{selectedCompany.pan || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>CIN</TableCell>
                            <TableCell>{selectedCompany.cin || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>GSTIN</TableCell>
                            <TableCell>{selectedCompany.gstin || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Plan</TableCell>
                            <TableCell>{selectedCompany.plan?.planName || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Plan Amount</TableCell>
                            <TableCell>{selectedCompany.plan?.amount || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Website</TableCell>
                            <TableCell>{selectedCompany.website || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Type of Company</TableCell>
                            <TableCell>{selectedCompany.typeOfCompany || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Branch/Division</TableCell>
                            <TableCell>{selectedCompany.branchOrDivision || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>State</TableCell>
                            <TableCell>{selectedCompany.state || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Town/City/District</TableCell>
                            <TableCell>{selectedCompany.townCityDistrict || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Pincode</TableCell>
                            <TableCell>{selectedCompany.pincode || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Logo</TableCell>
                            <TableCell>{selectedCompany.logo ? <img src={selectedCompany.logo} alt="Logo" style={{ maxWidth: "100px" }} /> : "-"}</TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </DialogContent>
              </Dialog>


              {companies.length === 0 && (
                <TableRow><TableCell colSpan={5} align="center">No companies found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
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

      </Box>
    );
  }

  return (


    <Box p={3}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5">{editId ? "Update Company" : "Add Company"}</Typography>
        <Button variant="outlined" onClick={() => setView("list")}>View All Companies</Button>
      </Box>
      <Paper elevation={3} sx={{ p: 3 }}>
        <Stepper activeStep={activeStep} sx={{ mb: 3 }}>
          {steps.map((label) => (<Step key={label}><StepLabel>{label}</StepLabel></Step>))}
        </Stepper>

        <form
  onSubmit={(e) => {
    e.preventDefault();
    if (activeStep === steps.length - 1) {
      handleSubmit(e); // Submit only on last step
    } else {
      handleNext(); // Go to next step
    }
  }}
  noValidate
>
  {activeStep === 0 && renderStep1()}
  {activeStep === 1 && renderStep2()}
  {activeStep === 2 && renderStep3()}
  {activeStep === 3 && renderStep4()}
  {activeStep === 4 && renderStep5()}

  <Box mt={3} display="flex" justifyContent="space-between">
    <Button
      disabled={activeStep === 0}
      variant="outlined"
      onClick={handleBack}
    >
      Back
    </Button>

    <Button
      variant="contained"
      color="primary"
      type="submit"
    >
      {activeStep === steps.length - 1
        ? editId
          ? "Update Company"
          : "Submit"
        : "Next"}
    </Button>
  </Box>
</form>




      </Paper>




    </Box>
  );
};

export default Employee;