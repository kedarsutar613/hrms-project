import React, { useState ,useContext, useEffect } from 'react';
import {
  Box,
  Button,
  Divider,
  Grid,
  MenuItem,
  Paper,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
} from '@mui/material';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import CompanyList from '../../components/SuperAdmin/CompanyList';
import { useCompany } from '../../hooks/SuperAdmin/useCompany';
import { CompanyService } from '../../API/SuperAdmin/Company.Service';
import LocationDataService from '../../API/LocationData.service';
 import CommonPageLayout from "../HR/CommonPageLayout";
const companyService = new CompanyService();
const steps = ['Company Details', 'Employer Details'];


const labelSx = { fontWeight: 600, mb: 0.5, display: 'block' };
const fieldSx = () => ({
  width: '100%',
  '& .MuiInputBase-root': { height: 44 },
  '& .MuiOutlinedInput-input': { padding: '10px' },
});

const LabeledField = ({ label, children }) => (
  <Grid item xs={12} sm={6} md={4}>
    <Typography variant="body2" sx={labelSx}>
      {label}
    </Typography>
    {children}
  </Grid>
);

const CompanyManagement = () => {
  const [view, setView] = useState('form');
  const [activeStep, setActiveStep] = useState(0);
  const [pincodes, setPincodes] = useState([]);
  const [authPersonDistricts, setAuthPersonDistricts] = useState([]);
  const [pincodeError, setPincodeError] = useState("");

  const [authPersonPincodes, setAuthPersonPincodes] = useState([]);
  const [loadingPincodes, setLoadingPincodes] = useState(false);
  const {
    companyData,
    setCompanyData,
    editId,
    handleChange,
    handleSubmit,
    handleEdit,
    resetForm,
    deleteCompany,
    toggleCompanyStatus, 
    queries: { plans, states, districts, countryCodes, companies },
    loading,
  } = useCompany();

  const handleNext = () => setActiveStep((prev) => prev + 1);
  const handleBack = () => setActiveStep((prev) => Math.max(prev - 1, 0));

  const handleStateChange = (e) => {
    const { value } = e.target;
    setCompanyData((prev) => ({
      ...prev,
      state: value,
      townCityDistrict: '',
      pincode: '',
    }));
    setPincodes([]);
  };

  const handleDistrictChange = (e) => {
    const { value } = e.target;
    setCompanyData((prev) => ({
      ...prev,
      townCityDistrict: value,
      pincode: '',
    }));
    fetchPincodes(value);
  };

  const handleAuthStateChange = (e) => {
    const { value } = e.target;
    setCompanyData((prev) => ({
      ...prev,
      authPersonState: value,
      authPersonDistrict: '',
      authPersonPincode: '',
    }));
    setAuthPersonPincodes([]);
    fetchAuthPersonDistricts(value);
  };

  const fetchAuthPersonDistricts = async (stateCode) => {
    if (!stateCode) {
      setAuthPersonDistricts([]);
      return;
    }
    try {
      const distList = await LocationDataService.getDistrictsByState(stateCode);
      setAuthPersonDistricts(distList || []);
    } catch (error) {
      console.error('Error fetching authorized person districts:', error);
      setAuthPersonDistricts([]);
    }
  };

  const handleAuthDistrictChange = (e) => {
    const { value } = e.target;
    setCompanyData((prev) => ({
      ...prev,
      authPersonDistrict: value,
      authPersonPincode: '',
    }));
    fetchAuthPersonPincodes(value);
  };
  
const handlePincodeAutoFill = async (e) => {
  const pincode = e.target.value.replace(/\D/g, "");

  setCompanyData(prev => ({
    ...prev,
    pincode
  }));

  setPincodeError("");

  if (pincode.length !== 6) return;

  try {
    const res = await fetch(
      `https://api.postalpincode.in/pincode/${pincode}`
    );

    if (!res.ok) {
      throw new Error("Network response not OK");
    }

    const data = await res.json();

    if (
      !data ||
      data[0]?.Status !== "Success" ||
      !data[0]?.PostOffice?.length
    ) {
      setPincodeError("Invalid Pincode");
      return;
    }

    const postOffice = data[0].PostOffice[0];

    const apiState = postOffice.State?.trim();
    const apiDistrict = postOffice.District?.trim();

    const matchedState = states.find(
      s =>
        s.stateName?.toLowerCase().trim() ===
        apiState?.toLowerCase().trim()
    );

    if (!matchedState) {
      setPincodeError("State mapping failed");
      return;
    }

    
    let distList = [];
    try {
      distList = await LocationDataService.getDistrictsByState(
        matchedState.stateCode
      );
    } catch (err) {
      console.log("District API Error", err);
    }

    setCompanyData(prev => ({
      ...prev,
      state: matchedState.stateCode,
      townCityDistrict: apiDistrict,
      pincode
    }));

    // Safe pincode fetch
    try {
      await fetchPincodes(apiDistrict);
    } catch (err) {
      console.log("fetchPincodes error", err);
    }

  } catch (error) {
    console.error("Main Pincode Error:", error);
    setPincodeError("Pincode service error");
  }
};


const handleAuthPincodeAutoFill = async (e) => {
  const pincode = e.target.value.replace(/\D/g, "");

  setCompanyData(prev => ({
    ...prev,
    authPersonPincode: pincode
  }));

  if (pincode.length !== 6) return;

  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
    const data = await res.json();

    if (!data || data[0]?.Status !== "Success" || !data[0]?.PostOffice?.length)
      return;

    const postOffice = data[0].PostOffice[0];

    const apiState = postOffice.State?.trim();
    const apiDistrict = postOffice.District?.trim();

    const matchedState = states.find(
      s =>
        s.stateName?.toLowerCase().trim() ===
        apiState?.toLowerCase().trim()
    );

    if (!matchedState) return;

    // ✅ STEP 1 — set state
    setCompanyData(prev => ({
      ...prev,
      authPersonState: matchedState.stateCode,
      authPersonPincode: pincode
    }));

    // ✅ STEP 2 — load districts
    const distList =
      await LocationDataService.getDistrictsByState(
        matchedState.stateCode
      );

    setAuthPersonDistricts(distList || []);

    // ✅ STEP 3 — AFTER districts loaded → set district
    setCompanyData(prev => ({
      ...prev,
      authPersonDistrict: apiDistrict
    }));

    // optional
    fetchAuthPersonPincodes(apiDistrict);

  } catch (err) {
    console.log("Auth Pincode Error:", err);
  }
};

  const fetchPincodes = async (districtName) => {
    if (!districtName || districtName.trim() === '') {
      setPincodes([]);
      return;
    }
    setLoadingPincodes(true);
    try {
      // First try API, then fallback to local JSON data
      try {
        const res = await companyService.getPincodesByDistrict(districtName);
        if (res?.data?.data) {
          setPincodes(res.data.data);
          setLoadingPincodes(false);
          return;
        }
      } catch (apiError) {
        console.log('API failed, using local data:', apiError);
      }
      
      // Fallback to local LocationDataService
      const pincodesFromLocal = await LocationDataService.getPincodesByDistrict(districtName);
      setPincodes(pincodesFromLocal);
    } catch (error) {
      console.error('Error fetching pincodes:', error);
      setPincodes([]);
    } finally {
      setLoadingPincodes(false);
    }
  };

  const fetchAuthPersonPincodes = async (districtName) => {
    if (!districtName || districtName.trim() === '') {
      setAuthPersonPincodes([]);
      return;
    }
    setLoadingPincodes(true);
    try {
      // First try API, then fallback to local JSON data
      try {
        const res = await companyService.getPincodesByDistrict(districtName);
        if (res?.data?.data) {
          setAuthPersonPincodes(res.data.data);
          setLoadingPincodes(false);
          return;
        }
      } catch (apiError) {
        console.log('API failed, using local data:', apiError);
      }
      
      // Fallback to local LocationDataService
      const pincodesFromLocal = await LocationDataService.getPincodesByDistrict(districtName);
      setAuthPersonPincodes(pincodesFromLocal);
    } catch (error) {
      console.error('Error fetching auth person pincodes:', error);
      setAuthPersonPincodes([]);
    } finally {
      setLoadingPincodes(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (activeStep === steps.length - 1) {
      handleSubmit(e);
      return;
    }
    handleNext();
  };

  const startNewCompany = () => {
    resetForm();
    setActiveStep(0);
    setView('form');
  };

  useEffect(() => {
    // Only fetch a new code when adding (not editing)
    if (editId) return;

    const fetchCompanyCode = async () => {
      try {
        const res = await companyService.getNextCompanyCode();
        if (res?.success) {
          setCompanyData(prev => ({
            ...prev,
            code: res.nextCode
          }));
        }
      } catch (error) {
        console.error('Company code fetch failed', error);
      }
    };

    fetchCompanyCode();
  }, [editId]);


  const renderCompanyBasics = () => (
    <Grid container spacing={2} rowSpacing={3}>
     <LabeledField label="Code">
<TextField
  name="code"
  value={companyData.code || ''}
  InputProps={{ readOnly: true }}
  placeholder="Auto Generated"
   sx={fieldSx()}
/>



</LabeledField>


      <LabeledField label="CIN">
        <TextField
          name="cin"
          value={companyData.cin}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Company Name">
        <TextField
          name="name"
          value={companyData.name}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Sector(Ownership Type)">
      <TextField
    select
    name="typeOfCompany"
    value={companyData.typeOfCompany}
    onChange={handleChange}
   
    sx={{
      width: 350,        
     
      '& .MuiInputBase-root': {
        height: 40
      }
    }}
   
  >
          <MenuItem value="">Select</MenuItem>

<MenuItem value="Proprietorship">Proprietorship Firm</MenuItem>
<MenuItem value="Partnership">Partnership Firm</MenuItem>
<MenuItem value="Private Limited">Private Limited Company</MenuItem>
<MenuItem value="Public Limited">Public Limited Company</MenuItem>
<MenuItem value="LLP">Limited Liability Partnership (LLP)</MenuItem>

<MenuItem value="Cooperative Society">Co-operative Society</MenuItem>
<MenuItem value="Trust">Firm Run By Trust</MenuItem>
<MenuItem value="HUF">Hindu Undivided Family (HUF)</MenuItem>

<MenuItem value="Local Body">Local Bodies / Municipal Corporation</MenuItem>
<MenuItem value="Registered Society">Registered Society</MenuItem>

<MenuItem value="State Govt Controlled">State Government Controlled</MenuItem>
<MenuItem value="State Govt Department">State Government Department</MenuItem>
<MenuItem value="PSU">State Public Sector Undertaking (PSU)</MenuItem>

<MenuItem value="Association">Association / A/C</MenuItem>

        </TextField>
      </LabeledField>
      {/* <LabeledField label="Registration Year">
        <TextField
          name="registrationYear"
          value={companyData.registrationYear}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField> */}
      <LabeledField label="Registration No">
        <TextField
          name="registrationNo"
          value={companyData.registrationNo}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      {/* <LabeledField label="Branch / Division">
        <TextField
          name="branchOrDivision"
          value={companyData.branchOrDivision}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField> */}
    </Grid>
  );

  const renderAddress = () => (
    <Grid container spacing={2} rowSpacing={3} sx={{ mt: -2 }}>
      <LabeledField label="Address">
        <TextField
          name="flat"
          value={companyData.flat}
          onChange={handleChange}
          multiline
          minRows={1}
          sx={{
            ...fieldSx(),
            width: '300px',
            '& .MuiInputBase-root': { height: 'auto' }
          }}
        />

      </LabeledField>
      {/* <LabeledField label="Premise / Building">
        <TextField
          name="premiseOrBuilding"
          value={companyData.premiseOrBuilding}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Road / Street / Lane">
        <TextField
          name="roadStreetLane"
          value={companyData.roadStreetLane}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Area / Location">
        <TextField
          name="areaLocation"
          value={companyData.areaLocation}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField> */}
<LabeledField label="Pincode">
<TextField
  name="pincode"
  value={companyData.pincode}
  onChange={handlePincodeAutoFill}
  inputProps={{ maxLength: 6 }}
  error={Boolean(pincodeError)}
  helperText={pincodeError}
  sx={{
    ...fieldSx(),
    width: 100
  }}
/>

</LabeledField>
 <LabeledField label="State">
  <TextField
    select
    name="state"
    value={companyData.state || ""}
    onChange={handleStateChange}
    fullWidth
    sx={{
      width: 200,
      '& .MuiInputBase-root': {
        height: 40
      }
    }}
    SelectProps={{
      MenuProps: {
        disablePortal: true, // ✅ important for alignment
        PaperProps: {
          sx: {
            maxHeight: 250,
            width: 200 // ✅ same as TextField
          }
        },
        anchorOrigin: {
          vertical: "bottom",
          horizontal: "left"
        },
        transformOrigin: {
          vertical: "top",
          horizontal: "left"
        }
      }
    }}
  >
    <MenuItem value="">Select State</MenuItem>

    {states.length > 0 ? (
      states.map((st) => (
        <MenuItem key={st.stateCode} value={st.stateCode}>
          {st.stateName}
        </MenuItem>
      ))
    ) : (
      <MenuItem disabled>Loading states...</MenuItem>
    )}
  </TextField>
</LabeledField>

<LabeledField label="District">
  <TextField
    select
    name="townCityDistrict"
    value={companyData.townCityDistrict || ""}
    onChange={handleDistrictChange}
    fullWidth
    sx={{
      width: 200, // ✅ same width as state
      '& .MuiInputBase-root': {
        height: 40
      },
      '& .MuiSelect-select': {
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis"
      }
    }}
    SelectProps={{
      MenuProps: {
        disablePortal: true, // ✅ fix alignment
        PaperProps: {
          sx: {
            maxHeight: 250,
            width: 200 // ✅ same dropdown width
          }
        },
        anchorOrigin: {
          vertical: "bottom",
          horizontal: "left"
        },
        transformOrigin: {
          vertical: "top",
          horizontal: "left"
        }
      }
    }}
  >
    <MenuItem value="">Select District</MenuItem>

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
</LabeledField>



      <LabeledField label={
        <>
          Phone <span style={{ color: "red" }}>*</span>
        </>
      }>
        <TextField
          name="phone"
          value={companyData.phone}
          onChange={(e) => {
            const value = e.target.value.replace(/\D/g, ""); // Only digits
            if (value.length <= 10) {
              handleChange({
                target: {
                  name: "phone",
                  value: value
                }
              });
            }
          }}
          sx={fieldSx()}
          inputProps={{
            maxLength: 10,
            inputMode: "numeric",
            pattern: "[0-9]*"
          }}
          error={
            companyData.phone.length > 0 &&
            companyData.phone.length !== 10
          }
          helperText={
            companyData.phone.length > 0 &&
              companyData.phone.length !== 10
              ? "Enter 10 digit mobile number"
              : ""
          }
        />
      </LabeledField>


      <LabeledField label={
        <>
          Email <span style={{ color: "red" }}>*</span>
        </>
      }>
        <TextField
          name="email"
          value={companyData.email}
          onChange={handleChange}
          sx={fieldSx()}
          type="email"
          error={
            companyData.email.length > 0 &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(companyData.email)
          }
          helperText={
            companyData.email.length > 0 &&
              !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(companyData.email)
              ? "Enter valid email address"
              : ""
          }
        />
      </LabeledField>

    </Grid>
  );

  // const renderContact = () => (
  //   <Grid container spacing={2} rowSpacing={3} sx={{ mt: 1 }}>
  //     <LabeledField label="Country Code">
  //       <TextField
  //         select
  //         name="countryCode"
  //         value={companyData.countryCode}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       >
  //         {countryCodes.map((code) => (
  //           <MenuItem key={code._id} value={code.dialCode}>
  //             +{code.dialCode}
  //           </MenuItem>
  //         ))}
  //       </TextField>
  //     </LabeledField>
  //     <LabeledField label="Phone">
  //       <TextField
  //         name="phone"
  //         value={companyData.phone}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField>
  //     <LabeledField label="Email">
  //       <TextField
  //         name="email"
  //         value={companyData.email}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField>
  //     <LabeledField label="Website">
  //       <TextField
  //         name="website"
  //         value={companyData.website}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField>
  //     <LabeledField label="Bank Name">
  //       <TextField
  //         name="bankName"
  //         value={companyData.bankName}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField>
  //     <LabeledField label="Account Number">
  //       <TextField
  //         name="accountNumber"
  //         value={companyData.accountNumber}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField>
  //   </Grid>
  // );

  const renderTax = () => (
    <Grid container spacing={2} rowSpacing={3} sx={{ mt: -2 }}>
      <LabeledField label={
        <>
          PAN <span style={{ color: "red" }}>*</span>
        </>
      }>
        <TextField
          name="pan"
          value={companyData.pan}
          onChange={(e) => {
            const value = e.target.value.toUpperCase(); // Force uppercase
            if (value.length <= 10) {
              handleChange({
                target: {
                  name: "pan",
                  value: value
                }
              });
            }
          }}
          sx={fieldSx()}
          inputProps={{
            maxLength: 10
          }}
          error={
            companyData.pan.length > 0 &&
            !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(companyData.pan)
          }
          helperText={
            companyData.pan.length > 0 &&
              !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(companyData.pan)
              ? "Enter valid PAN (ABCDE1234F)"
              : ""
          }
        />
      </LabeledField>

      <LabeledField label="TAN">
        <TextField
          name="tan"
          value={companyData.tan}
          onChange={(e) => {
            const value = e.target.value
              .toUpperCase()
              .replace(/[^A-Z0-9]/g, ""); // Allow only alphanumeric

            if (value.length <= 10) {
              handleChange({
                target: {
                  name: "tan",
                  value: value
                }
              });
            }
          }}
          sx={fieldSx()}
          inputProps={{
            maxLength: 10
          }}
          error={
            companyData.tan.length > 0 &&
            !/^[A-Z]{4}[0-9]{5}[A-Z]$/.test(companyData.tan)
          }
          helperText={
            companyData.tan.length > 0 &&
              !/^[A-Z]{4}[0-9]{5}[A-Z]$/.test(companyData.tan)
              ? "Enter valid TAN (ABCD12345E)"
              : ""
          }
        />
      </LabeledField>

      <LabeledField label="GSTIN">
        <TextField
          name="gstin"
          value={companyData.gstin}
          onChange={(e) => {
            const value = e.target.value
              .toUpperCase()
              .replace(/[^A-Z0-9]/g, ""); // Allow only alphanumeric

            if (value.length <= 15) {
              handleChange({
                target: {
                  name: "gstin",
                  value: value
                }
              });
            }
          }}
          sx={fieldSx()}
          inputProps={{
            maxLength: 15
          }}
          error={
            companyData.gstin.length > 0 &&
            !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/.test(companyData.gstin)
          }
          helperText={
            companyData.gstin.length > 0 &&
              !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/.test(companyData.gstin)
              ? "Enter valid GSTIN (Example: 27ABCDE1234F1Z5)"
              : ""
          }
        />
      </LabeledField>

     <LabeledField label="Type of Deductor">
  <TextField
    select
    name="typeOfDeductor"
    value={companyData.typeOfDeductor || ""}
    onChange={handleChange}
    fullWidth
    sx={{
      width: 200, // ✅ fixed width
      '& .MuiInputBase-root': {
        height: 40
      },
      '& .MuiSelect-select': {
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis"
      }
    }}
    SelectProps={{
      MenuProps: {
        disablePortal: true, // ✅ fix alignment issue
        PaperProps: {
          sx: {
            maxHeight: 200,
            width: 200 // ✅ same as input
          }
        },
        anchorOrigin: {
          vertical: "bottom",
          horizontal: "left"
        },
        transformOrigin: {
          vertical: "top",
          horizontal: "left"
        }
      }
    }}
  >
    <MenuItem value="">Select</MenuItem>
    <MenuItem value="Government">Government</MenuItem>
    <MenuItem value="Union Government">Union Government</MenuItem>
    <MenuItem value="Other">Other</MenuItem>
  </TextField>
</LabeledField>

      <LabeledField label="TDS Circle">
        <TextField
          name="tdsCircle"
          value={companyData.tdsCircle}
          onChange={(e) => {
            const value = e.target.value
              .toUpperCase()
              .replace(/[^A-Z0-9-]/g, ""); // Allow only A-Z, 0-9, -

            if (value.length <= 15) {
              handleChange({
                target: {
                  name: "tdsCircle",
                  value: value
                }
              });
            }
          }}
          sx={fieldSx()}
          inputProps={{
            maxLength: 15
          }}
          error={
            companyData.tdsCircle.length > 0 &&
            !/^[A-Z0-9-]{3,15}$/.test(companyData.tdsCircle)
          }
          helperText={
            companyData.tdsCircle.length > 0 &&
              !/^[A-Z0-9-]{3,15}$/.test(companyData.tdsCircle)
              ? "Enter valid TDS Circle (Ex: MUM-WD-01)"
              : ""
          }
        />
      </LabeledField>
      <LabeledField label="AIN of PAO / TO / CDDO">
        <TextField
          name="ainOfPAO_TO_CDDO"
          value={companyData.ainOfPAO_TO_CDDO}
          onChange={(e) => {
            const value = e.target.value.replace(/\D/g, ""); // Only numbers

            if (value.length <= 7) {
              handleChange({
                target: {
                  name: "ainOfPAO_TO_CDDO",
                  value: value
                }
              });
            }
          }}
          sx={fieldSx()}
          inputProps={{
            maxLength: 7,
            inputMode: "numeric",
            pattern: "[0-9]*"
          }}
          error={
            companyData.ainOfPAO_TO_CDDO.length > 0 &&
            companyData.ainOfPAO_TO_CDDO.length !== 7
          }
          helperText={
            companyData.ainOfPAO_TO_CDDO.length > 0 &&
              companyData.ainOfPAO_TO_CDDO.length !== 7
              ? "Enter valid 7 digit AIN number"
              : ""
          }
        />
      </LabeledField>

    </Grid>
  );

  const renderStep1 = () => (
    <Box display="flex" flexDirection="column" gap={3}>
      <Typography variant="h6" fontWeight={700}>
        Company Basics
      </Typography>
      {renderCompanyBasics()}
      <Divider sx={{ my: 2 }} />
      <Typography variant="h6" fontWeight={700} sx={{ mt: -4 }}>
         Contact
      </Typography>
      {/* {renderAddress()}
      <Divider sx={{ my: 2 }} />
      <Typography variant="h6" fontWeight={700}>
        Contact & Banking
      </Typography> */}
      {renderAddress()}
      <Divider sx={{ my: 2 }} />
      <Typography variant="h6" fontWeight={700} mt={-4}>
        Tax & Registration
      </Typography>
      {renderTax()}
      <Divider sx={{ my: 2 }} />
      <Grid container spacing={2} rowSpacing={3} sx={{ mt: -2 }}>
       <LabeledField label="Plan">
  <TextField
    select
    name="plan"
    value={companyData.plan || ""}
    onChange={handleChange}
    fullWidth
    sx={{
      width: 200, // ✅ fixed width
      '& .MuiInputBase-root': {
        height: 40
      },
      '& .MuiSelect-select': {
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis"
      }
    }}
    SelectProps={{
      MenuProps: {
        disablePortal: true, // ✅ fixes alignment issue
        PaperProps: {
          sx: {
            maxHeight: 250,
            width: 200 // ✅ same as field
          }
        },
        anchorOrigin: {
          vertical: "bottom",
          horizontal: "left"
        },
        transformOrigin: {
          vertical: "top",
          horizontal: "left"
        }
      }
    }}
  >
    <MenuItem value="">Select Plan</MenuItem>

    {plans.length > 0 ? (
      plans.map((p) => (
        <MenuItem key={p._id} value={p._id}>
          {p.planName}
        </MenuItem>
      ))
    ) : (
      <MenuItem disabled>Loading plans...</MenuItem>
    )}
  </TextField>
</LabeledField>
        <LabeledField label="Leave Setup Type">
          <TextField
            select
            name="leaveSetupType"
            value={companyData.leaveSetupType}
            onChange={handleChange}
           sx={{
      width: 200, // ✅ fixed width
      '& .MuiInputBase-root': {
        height: 40
      },
      '& .MuiSelect-select': {
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis"
      }
    }}
          >
            <MenuItem value="">Select</MenuItem>
            <MenuItem value="Financial Year">Financial Year</MenuItem>
            <MenuItem value="Regular Year">Regular Year</MenuItem>
          </TextField>
        </LabeledField>
        <LabeledField label="Responsible Person">
          <TextField
            name="responsiblePerson"
            value={companyData.responsiblePerson}
            onChange={handleChange}
            sx={fieldSx()}
          />
        </LabeledField>
        <LabeledField label="Logo">
          <Button
            variant="outlined"
            component="label"
            sx={{ width: 240, height: 44 }}
          >
            Choose File
            <input type="file" hidden name="logo" onChange={handleChange} />
          </Button>
          {companyData.logo instanceof File && (
            <Typography variant="caption" display="block" mt={0.5}>
              {companyData.logo.name}
            </Typography>
          )}
        </LabeledField>
        {/* <LabeledField label="Principal Employer Name">
          <TextField
            name="principleEmployerName"
            value={companyData.principleEmployerName}
            onChange={handleChange}
            sx={fieldSx()}
          />
        </LabeledField> */}
        {/* <LabeledField label="Principal Employer Address">
          <TextField
            name="principleEmployerAddress"
            value={companyData.principleEmployerAddress}
            onChange={handleChange}
            multiline
            minRows={1}
            sx={{
              ...fieldSx(),
              width: '250px',
              '& .MuiInputBase-root': { height: 'auto' }
            }}
          />
        </LabeledField> */}
      </Grid>
    </Box>
  );

  // const renderStep2 = () => (
  //   <Grid container spacing={2} rowSpacing={3}>
  //     <LabeledField label="Establishment Code">
  //       <TextField
  //         name="establishmentCode"
  //         value={companyData.establishmentCode}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField>
  //     {/* <LabeledField label="Region Code">
  //       <TextField
  //         name="regionCode"
  //         value={companyData.regionCode}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="Office Code">
  //       <TextField
  //         name="officeCode"
  //         value={companyData.officeCode}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="Extension Code">
  //       <TextField
  //         name="extensionCode"
  //         value={companyData.extensionCode}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="EST ID">
  //       <TextField
  //         name="estId"
  //         value={companyData.estId}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="From Year">
  //       <TextField
  //         name="fromYear"
  //         value={companyData.fromYear}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="To Year">
  //       <TextField
  //         name="toYear"
  //         value={companyData.toYear}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="PF Number">
  //       <TextField
  //         name="pfNumber"
  //         value={companyData.pfNumber}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="PF Coverage Date">
  //       <TextField
  //         type="date"
  //         name="pfCoverageDate"
  //         value={companyData.pfCoverageDate}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //         InputLabelProps={{ shrink: true }}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="ESIC Number">
  //       <TextField
  //         name="esicNumber"
  //         value={companyData.esicNumber}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="ESIC Coverage Date">
  //       <TextField
  //         type="date"
  //         name="esicCoverageDate"
  //         value={companyData.esicCoverageDate}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //         InputLabelProps={{ shrink: true }}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="PT Reg Certificate Number">
  //       <TextField
  //         name="ptRegCertificateNumber"
  //         value={companyData.ptRegCertificateNumber}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="PT Enr Certificate Number">
  //       <TextField
  //         name="ptEnrCertificateNumber"
  //         value={companyData.ptEnrCertificateNumber}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="LWF Reg Number">
  //       <TextField
  //         name="lwfRegNumber"
  //         value={companyData.lwfRegNumber}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="Labour Identification No">
  //       <TextField
  //         name="labourIdentificationNo"
  //         value={companyData.labourIdentificationNo}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     <LabeledField label="PF Contribution">
  //       <TextField
  //         name="pfContribution"
  //         value={companyData.pfContribution || "12.000"}
  //         onChange={(e) => {
  //           const value = e.target.value.replace(/[^0-9.]/g, "");

  //           // Allow only one decimal
  //           if ((value.match(/\./g) || []).length <= 1) {
  //             handleChange({
  //               target: {
  //                 name: "pfContribution",
  //                 value
  //               }
  //             });
  //           }
  //         }}
  //         sx={fieldSx()}
  //         inputProps={{
  //           maxLength: 6
  //         }}
  //         InputProps={{
  //           endAdornment: <span style={{ marginLeft: 6 }}>%</span>
  //         }}
  //       />
  //     </LabeledField>

  //     <LabeledField label="Employer %">
  //       <TextField
  //         name="emprPercentage"
  //         value={companyData.emprPercentage || "8.330"}
  //         onChange={(e) => {
  //           const value = e.target.value.replace(/[^0-9.]/g, "");

  //           // Allow only one decimal point
  //           if ((value.match(/\./g) || []).length <= 1) {
  //             handleChange({
  //               target: {
  //                 name: "emprPercentage",
  //                 value
  //               }
  //             });
  //           }
  //         }}
  //         sx={fieldSx()}
  //         inputProps={{
  //           maxLength: 6
  //         }}
  //         InputProps={{
  //           endAdornment: <span style={{ marginLeft: 6 }}>%</span>
  //         }}
  //       />
  //     </LabeledField>
  //     <LabeledField label="Employee %">
  //       <TextField
  //         name="emplPercentage"
  //         value={companyData.emplPercentage || "0.000"}
  //         onChange={(e) => {
  //           const value = e.target.value.replace(/[^0-9.]/g, "");

  //           // Allow only one decimal point
  //           if ((value.match(/\./g) || []).length <= 1) {
  //             handleChange({
  //               target: {
  //                 name: "emplPercentage",
  //                 value
  //               }
  //             });
  //           }
  //         }}
  //         sx={fieldSx()}
  //         inputProps={{
  //           maxLength: 6
  //         }}
  //         InputProps={{
  //           endAdornment: <span style={{ marginLeft: 6 }}>%</span>
  //         }}
  //       />
  //     </LabeledField>
  //     <LabeledField label="A/C 2">
  //       <TextField
  //         name="account2"
  //         value={companyData.account2 || "0.50"}
  //         onChange={(e) => {
  //           const value = e.target.value.replace(/[^0-9.]/g, "");

  //           // Allow only one decimal
  //           if ((value.match(/\./g) || []).length <= 1) {
  //             handleChange({
  //               target: {
  //                 name: "account2",
  //                 value
  //               }
  //             });
  //           }
  //         }}
  //         sx={fieldSx()}
  //         inputProps={{
  //           maxLength: 5
  //         }}
  //       />
  //     </LabeledField>

  //     <LabeledField label="A/C 21">
  //       <TextField
  //         name="account21"
  //         value={companyData.account21 || "0.500"}
  //         onChange={(e) => {
  //           const value = e.target.value.replace(/[^0-9.]/g, "");

  //           // Allow only one decimal
  //           if ((value.match(/\./g) || []).length <= 1) {
  //             handleChange({
  //               target: {
  //                 name: "account21",
  //                 value
  //               }
  //             });
  //           }
  //         }}
  //         sx={fieldSx()}
  //         inputProps={{
  //           maxLength: 6
  //         }}
  //       />
  //     </LabeledField>

  //     <LabeledField label="A/C 22">
  //       <TextField
  //         name="account22"
  //         value={companyData.account22 || "0.00"}
  //         onChange={(e) => {
  //           const value = e.target.value.replace(/[^0-9.]/g, "");

  //           // Allow only one decimal point
  //           if ((value.match(/\./g) || []).length <= 1) {
  //             handleChange({
  //               target: {
  //                 name: "account22",
  //                 value
  //               }
  //             });
  //           }
  //         }}
  //         sx={fieldSx()}
  //         inputProps={{
  //           maxLength: 5
  //         }}
  //       />
  //     </LabeledField>
  //     <LabeledField label="Retirement Age">
  //       <TextField
  //         name="retirementAge"
  //         value={companyData.retirementAge || "58"}
  //         onChange={(e) => {
  //           const value = e.target.value.replace(/\D/g, ""); // Only digits

  //           // Allow typing freely (max 2 digits)
  //           if (value.length <= 2) {
  //             handleChange({
  //               target: {
  //                 name: "retirementAge",
  //                 value
  //               }
  //             });
  //           }
  //         }}
  //         onBlur={(e) => {
  //           const num = Number(e.target.value);

  //           // Validate when user leaves input
  //           if (num < 18 || num > 70) {
  //             handleChange({
  //               target: {
  //                 name: "retirementAge",
  //                 value: "58" // Reset to default if invalid
  //               }
  //             });
  //           }
  //         }}
  //         sx={fieldSx()}
  //         inputProps={{
  //           maxLength: 2,
  //           inputMode: "numeric",
  //           pattern: "[0-9]*"
  //         }}
  //       />
  //     </LabeledField>
  //     <LabeledField label="Pension Salary Limit">
  //       <TextField
  //         name="pensionSalaryLimit"
  //         value={companyData.pensionSalaryLimit || "1500"}
  //         onChange={(e) => {
  //           const value = e.target.value.replace(/\D/g, ""); // Only digits

  //           // Allow editing (max 5 digits)
  //           if (value.length <= 5) {
  //             handleChange({
  //               target: {
  //                 name: "pensionSalaryLimit",
  //                 value
  //               }
  //             });
  //           }
  //         }}
  //         sx={fieldSx()}
  //         inputProps={{
  //           maxLength: 5,
  //           inputMode: "numeric",
  //           pattern: "[0-9]*"
  //         }}
  //       />
  //     </LabeledField>

  //     <LabeledField label="Employer PF Salary Limit">
  //       <TextField
  //         type="number"
  //         name="salaryLimit"
  //         value={companyData.salaryLimit}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField>
  //     {/* <LabeledField label="PF Salary Limit">
  //       <TextField
  //         type="number"
  //         name="pfSalaryLimit"
  //         value={companyData.pfSalaryLimit}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}


  //     <LabeledField label="Group No">
  //       <TextField
  //         name="groupNo"
  //         value={companyData.groupNo}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField>
  //     <LabeledField label="Upload Document">
  //       <Button
  //         variant="outlined"
  //         component="label"
  //         sx={{ width: 240, height: 44 }}
  //       >
  //         Choose File
  //         <input
  //           type="file"
  //           hidden
  //           name="documentUpload"
  //           onChange={handleChange}
  //         />
  //       </Button>
  //       {companyData.documentUpload instanceof File && (
  //         <Typography variant="caption" display="block" mt={0.5}>
  //           {companyData.documentUpload.name}
  //         </Typography>
  //       )}
  //     </LabeledField>
  //   </Grid>
  // );

  const renderStep2 = () => (
    <Grid container spacing={2} rowSpacing={3}>
      <LabeledField label="Authorized Person Name">
        <TextField
          name="authorizedPersonName"
          value={companyData.authorizedPersonName}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
 <LabeledField label="Designation">
  <TextField
    select
    name="designation"
    value={companyData.designation || ""}
    onChange={handleChange}
    fullWidth
    sx={{
      width: 200, // ✅ fixed width
      '& .MuiInputBase-root': {
        height: 40
      },
      '& .MuiSelect-select': {
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis"
      }
    }}
    SelectProps={{
      MenuProps: {
        disablePortal: true, // ✅ fix alignment
        PaperProps: {
          sx: {
            maxHeight: 200,
            width: 200 // ✅ same as input
          }
        },
        anchorOrigin: {
          vertical: "bottom",
          horizontal: "left"
        },
        transformOrigin: {
          vertical: "top",
          horizontal: "left"
        }
      }
    }}
  >
    <MenuItem value="">Select Designation</MenuItem>
    <MenuItem value="Owner">Owner</MenuItem>
    <MenuItem value="Partner">Partner</MenuItem>
    <MenuItem value="Director">Director</MenuItem>
    <MenuItem value="Other">Other</MenuItem>
  </TextField>
</LabeledField>

      <LabeledField label="Date of Birth">
        <TextField
          type="date"
          name="dateOfBirth"
          value={companyData.dateOfBirth}
          onChange={handleChange}
          sx={fieldSx()}
          InputLabelProps={{ shrink: true }}
        />
      </LabeledField>
     <LabeledField label="Sex">
  <TextField
    select
    name="sex"
    value={companyData.sex || ""}
    onChange={handleChange}
    fullWidth
    sx={{
      width: 150, // ✅ fixed width
      '& .MuiInputBase-root': {
        height: 40
      },
      '& .MuiSelect-select': {
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis"
      }
    }}
    SelectProps={{
      MenuProps: {
        disablePortal: true, // ✅ fix dropdown alignment
        PaperProps: {
          sx: {
            maxHeight: 200,
            width: 200 // ✅ match input width
          }
        },
        anchorOrigin: {
          vertical: "bottom",
          horizontal: "left"
        },
        transformOrigin: {
          vertical: "top",
          horizontal: "left"
        }
      }
    }}
  >
    <MenuItem value="">Select</MenuItem> {/* ✅ added default */}
    <MenuItem value="Male">Male</MenuItem>
    <MenuItem value="Female">Female</MenuItem>
    <MenuItem value="Other">Other</MenuItem>
  </TextField>
</LabeledField>
      <LabeledField label="Authorized Email">
        <TextField
          name="authPersonEmail"
          value={companyData.authPersonEmail}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      {/* <LabeledField label="Authorized PAN">
        <TextField
          name="authPersonPAN"
          value={companyData.authPersonPAN}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField> */}
      {/* <LabeledField label="Country Code (Authorized)">
        <TextField
          select
          name="authPersonCountryCode"
          value={companyData.authPersonCountryCode}
          onChange={handleChange}
          sx={fieldSx()}

        >
          {countryCodes.map((code) => (
            <MenuItem key={code._id} value={code.dialCode}>
              +{code.dialCode}
            </MenuItem>
          ))}
        </TextField>
      </LabeledField> */}
    <LabeledField label="Authorized Phone">
  <TextField
    name="authPersonPhone"
    value={companyData.authPersonPhone}
    onChange={(e) => {
      const value = e.target.value.replace(/\D/g, ''); // only digits
      if (value.length <= 10) {
        setCompanyData({
          ...companyData,
          authPersonPhone: value
        });
      }
    }}
    error={
      companyData.authPersonPhone &&
      !/^[6-9]\d{9}$/.test(companyData.authPersonPhone)
    }
    helperText={
      companyData.authPersonPhone &&
      !/^[6-9]\d{9}$/.test(companyData.authPersonPhone)
        ? 'Enter valid 10-digit mobile number'
        : ''
    }
    inputProps={{
      maxLength: 10,
      inputMode: 'numeric',
      pattern: '[0-9]*'
    }}
    sx={fieldSx()}
  />
</LabeledField>

      {/* <LabeledField label="Flat">
        <TextField
          name="authPersonFlat"
          value={companyData.authPersonFlat}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Premise / Building">
        <TextField
          name="authPersonPremiseOrBuilding"
          value={companyData.authPersonPremiseOrBuilding}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Road / Street / Lane">
        <TextField
          name="authPersonRoadStreetLane"
          value={companyData.authPersonRoadStreetLane}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Area / Location">
        <TextField
          name="authPersonAreaLocation"
          value={companyData.authPersonAreaLocation}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Town / City / District">
        <TextField
          name="authPersonTownCityDistrict"
          value={companyData.authPersonTownCityDistrict}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField> */}

        <LabeledField label="Address">
        <TextField
          name="authPersonAreaLocation"
          value={companyData.authPersonAreaLocation}
          onChange={handleChange}
          multiline
          minRows={1}
          sx={{
            ...fieldSx(),
            width: '300px',
            '& .MuiInputBase-root': { height: 'auto' }
          }}
        />

      </LabeledField>
      {/* <LabeledField label="State">
        <TextField
          name="authPersonState"
          value={companyData.authPersonState}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField> */}

<LabeledField label="Pincode">
  <TextField
    name="authPersonPincode"
    value={companyData.authPersonPincode || ''}
    onChange={handleAuthPincodeAutoFill}
    inputProps={{ maxLength: 6 }}
   sx={{
      width: 150, // ✅ same width
      '& .MuiInputBase-root': {
        height: 40
      },
      '& .MuiSelect-select': {
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis"
      }
    }}
  />
</LabeledField>

   <LabeledField label="State">
  <TextField
    select
    name="authPersonState"
    value={companyData.authPersonState || ""}
    onChange={handleAuthStateChange}
    fullWidth
    sx={{
      width: 200, // ✅ same width
      '& .MuiInputBase-root': {
        height: 40
      },
      '& .MuiSelect-select': {
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis"
      }
    }}
    SelectProps={{
      MenuProps: {
        disablePortal: true, // ✅ fix alignment issue
        PaperProps: {
          sx: {
            maxHeight: 250,
            width: 200 // ✅ same as field
          }
        },
        anchorOrigin: {
          vertical: "bottom",
          horizontal: "left"
        },
        transformOrigin: {
          vertical: "top",
          horizontal: "left"
        }
      }
    }}
  >
    <MenuItem value="">Select State</MenuItem>

    {states.length > 0 ? (
      states.map((st) => (
        <MenuItem key={st.stateCode} value={st.stateCode}>
          {st.stateName}
        </MenuItem>
      ))
    ) : (
      <MenuItem disabled>Loading states...</MenuItem>
    )}
  </TextField>
</LabeledField>

      
     <LabeledField label="District">
  <TextField
    select
    name="authPersonDistrict"
    value={companyData.authPersonDistrict || ""}
    onChange={handleAuthDistrictChange}
    disabled={!companyData.authPersonState}
    fullWidth
    sx={{
      width: 200, // ✅ same width
      '& .MuiInputBase-root': {
        height: 40
      },
      '& .MuiSelect-select': {
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis"
      }
    }}
    SelectProps={{
      MenuProps: {
        disablePortal: true, // ✅ fix alignment
        PaperProps: {
          sx: {
            maxHeight: 250,
            width: 200 // ✅ same as input
          }
        },
        anchorOrigin: {
          vertical: "bottom",
          horizontal: "left"
        },
        transformOrigin: {
          vertical: "top",
          horizontal: "left"
        }
      }
    }}
  >
    <MenuItem value="">Select District</MenuItem>

    {authPersonDistricts.length > 0 ? (
      authPersonDistricts.map((district, index) => (
        <MenuItem key={index} value={district}>
          {district}
        </MenuItem>
      ))
    ) : (
      <MenuItem disabled>Select state first</MenuItem>
    )}
  </TextField>
</LabeledField>
      
   

    </Grid>
  );

  if (view === 'list') {
    return (
      <>
        <CompanyList
          companies={companies}
          isLoading={loading.isCompaniesLoading}
          onAddNew={startNewCompany}
          onEdit={(company) => {
            handleEdit(company);
            setActiveStep(0);
            setView('form');
          }}
          onDelete={deleteCompany}
          onToggleStatus={toggleCompanyStatus} 
        />
        <ToastContainer position="top-right" autoClose={3000} />
      </>
    );
  }

  return (
 <CommonPageLayout title={editId ? "Update Company" : "Add Company"}>

  {/* TOP ACTION BUTTON */}
  <Box display="flex" justifyContent="flex-end" mb={2}>
    <Button
      variant="outlined"
      onClick={() => setView("list")}
      sx={{
        height: 40,
        textTransform: "none",
        mt: -10
      }}
    >
      View All Companies
    </Button>
  </Box>

  {/* STEPPER */}
  <Stepper
    activeStep={activeStep}
    sx={{
      mb: 3,
      flexWrap: "wrap" // ✅ responsive
    }}
  >
    {steps.map((label, index) => (
      <Step key={label}>
        <StepLabel
          onClick={() => setActiveStep(index)}
          sx={{ cursor: "pointer" }}
        >
          {label}
        </StepLabel>
      </Step>
    ))}
  </Stepper>

  {/* FORM */}
  <form onSubmit={handleFormSubmit} noValidate>

    {/* STEP CONTENT */}
    {activeStep === 0 && renderStep1()}
    {activeStep === 1 && renderStep2()}

    {/* BUTTONS */}
    <Box
      mt={3}
      display="flex"
      flexDirection={{ xs: "column", sm: "row" }}
      justifyContent="space-between"
      gap={2}
    >
      <Button
        disabled={activeStep === 0}
        variant="outlined"
        onClick={handleBack}
        fullWidth={{ xs: true, sm: false }}
      >
        Back
      </Button>

      <Box
        display="flex"
        gap={1}
        width={{ xs: "100%", sm: "auto" }}
      >
        {editId && (
          <Button
            variant="text"
            onClick={resetForm}
            fullWidth={{ xs: true, sm: false }}
          >
            Cancel Edit
          </Button>
        )}

        <Button
          variant="contained"
          type="submit"
          disabled={loading.isSaving}
          fullWidth={{ xs: true, sm: false }}
        >
          {activeStep === steps.length - 1
            ? editId
              ? "Update Company"
              : "Save"
            : "Next"}
        </Button>
      </Box>
    </Box>

  </form>

  <ToastContainer position="top-right" autoClose={3000} />

</CommonPageLayout>
  );
};

export default CompanyManagement;

