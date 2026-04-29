import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Divider,
  Grid,
  MenuItem,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
  InputAdornment,
  IconButton,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import CompanyList from '../../components/SuperAdmin/CompanyList';
import { useCompany } from '../../hooks/SuperAdmin/useCompany';
import { CompanyService } from '../../API/SuperAdmin/Company.Service';
import LocationDataService from '../../API/LocationData.service';
import CommonPageLayout from "../HR/CommonPageLayout";

const companyService = new CompanyService();

// ✅ Updated steps — Registration is now step 0
const steps = ['Registration', 'Company Details', 'Employer Details'];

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

  // ✅ Registration step state
  const [regData, setRegData] = useState({
    companyName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [regErrors, setRegErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
    setCompanyData(prev => ({ ...prev, pincode }));
    setPincodeError("");
    if (pincode.length !== 6) return;
    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
      if (!res.ok) throw new Error("Network response not OK");
      const data = await res.json();
      if (!data || data[0]?.Status !== "Success" || !data[0]?.PostOffice?.length) {
        setPincodeError("Invalid Pincode");
        return;
      }
      const postOffice = data[0].PostOffice[0];
      const apiState = postOffice.State?.trim();
      const apiDistrict = postOffice.District?.trim();
      const matchedState = states.find(s => s.stateName?.toLowerCase().trim() === apiState?.toLowerCase().trim());
      if (!matchedState) { setPincodeError("State mapping failed"); return; }
      let distList = [];
      try { distList = await LocationDataService.getDistrictsByState(matchedState.stateCode); } catch (err) {}
      setCompanyData(prev => ({ ...prev, state: matchedState.stateCode, townCityDistrict: apiDistrict, pincode }));
      try { await fetchPincodes(apiDistrict); } catch (err) {}
    } catch (error) {
      setPincodeError("Pincode service error");
    }
  };

  const handleAuthPincodeAutoFill = async (e) => {
    const pincode = e.target.value.replace(/\D/g, "");
    setCompanyData(prev => ({ ...prev, authPersonPincode: pincode }));
    if (pincode.length !== 6) return;
    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
      const data = await res.json();
      if (!data || data[0]?.Status !== "Success" || !data[0]?.PostOffice?.length) return;
      const postOffice = data[0].PostOffice[0];
      const matchedState = states.find(s => s.stateName?.toLowerCase().trim() === postOffice.State?.trim().toLowerCase());
      if (!matchedState) return;
      setCompanyData(prev => ({ ...prev, authPersonState: matchedState.stateCode, authPersonPincode: pincode }));
      const distList = await LocationDataService.getDistrictsByState(matchedState.stateCode);
      setAuthPersonDistricts(distList || []);
      setCompanyData(prev => ({ ...prev, authPersonDistrict: postOffice.District?.trim() }));
      fetchAuthPersonPincodes(postOffice.District?.trim());
    } catch (err) {}
  };

  const fetchPincodes = async (districtName) => {
    if (!districtName || districtName.trim() === '') { setPincodes([]); return; }
    setLoadingPincodes(true);
    try {
      try {
        const res = await companyService.getPincodesByDistrict(districtName);
        if (res?.data?.data) { setPincodes(res.data.data); setLoadingPincodes(false); return; }
      } catch (apiError) {}
      const pincodesFromLocal = await LocationDataService.getPincodesByDistrict(districtName);
      setPincodes(pincodesFromLocal);
    } catch (error) {
      setPincodes([]);
    } finally {
      setLoadingPincodes(false);
    }
  };

  const fetchAuthPersonPincodes = async (districtName) => {
    if (!districtName || districtName.trim() === '') { setAuthPersonPincodes([]); return; }
    setLoadingPincodes(true);
    try {
      try {
        const res = await companyService.getPincodesByDistrict(districtName);
        if (res?.data?.data) { setAuthPersonPincodes(res.data.data); setLoadingPincodes(false); return; }
      } catch (apiError) {}
      const pincodesFromLocal = await LocationDataService.getPincodesByDistrict(districtName);
      setAuthPersonPincodes(pincodesFromLocal);
    } catch (error) {
      setAuthPersonPincodes([]);
    } finally {
      setLoadingPincodes(false);
    }
  };

  // ✅ Updated handleFormSubmit with registration validation
  const handleFormSubmit = (e) => {
    e.preventDefault();

    // Step 0 — Registration validation
    if (activeStep === 0) {
      const errors = {};
      if (!regData.companyName.trim()) errors.companyName = 'Company name is required';
      if (!regData.email.trim()) errors.email = 'Email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regData.email)) errors.email = 'Enter valid email';
      if (!regData.password) errors.password = 'Password is required';
      else if (regData.password.length < 8) errors.password = 'Minimum 8 characters';
      if (!regData.confirmPassword) errors.confirmPassword = 'Please confirm password';
      else if (regData.password !== regData.confirmPassword) errors.confirmPassword = 'Passwords do not match';

      if (Object.keys(errors).length > 0) {
        setRegErrors(errors);
        return;
      }

      setRegErrors({});
      // ✅ Pre-fill company name and email into companyData for step 1
      setCompanyData(prev => ({
        ...prev,
        name: regData.companyName,
        email: regData.email,
      }));
      handleNext();
      return;
    }

    // Last step → submit
    if (activeStep === steps.length - 1) {
      handleSubmit(e);
      return;
    }

    handleNext();
  };

  const startNewCompany = () => {
    resetForm();
    setRegData({ companyName: '', email: '', password: '', confirmPassword: '' });
    setRegErrors({});
    setActiveStep(0);
    setView('form');
  };

  useEffect(() => {
    if (editId) return;
    const fetchCompanyCode = async () => {
      try {
        const res = await companyService.getNextCompanyCode();
        if (res?.success) {
          setCompanyData(prev => ({ ...prev, code: res.nextCode }));
        }
      } catch (error) {
        console.error('Company code fetch failed', error);
      }
    };
    fetchCompanyCode();
  }, [editId]);

  // ✅ Step 0 — Registration form
  const renderStep0 = () => (
    <Box display="flex" flexDirection="column" gap={3}>
      <Typography variant="h6" fontWeight={700}>
        Company Registration
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Enter basic details to register the company. Login credentials will be sent to the email provided.
      </Typography>
      <Grid container spacing={2} rowSpacing={3}>

        <LabeledField label={<>Company Name <span style={{ color: 'red' }}>*</span></>}>
          <TextField
            name="companyName"
            value={regData.companyName}
            onChange={(e) => {
              setRegData(prev => ({ ...prev, companyName: e.target.value }));
              if (regErrors.companyName) setRegErrors(prev => ({ ...prev, companyName: '' }));
            }}
            sx={fieldSx()}
            error={Boolean(regErrors.companyName)}
            helperText={regErrors.companyName}
            placeholder="Enter company name"
          />
        </LabeledField>

        <LabeledField label={<>Email <span style={{ color: 'red' }}>*</span></>}>
          <TextField
            name="email"
            type="email"
            value={regData.email}
            onChange={(e) => {
              setRegData(prev => ({ ...prev, email: e.target.value }));
              if (regErrors.email) setRegErrors(prev => ({ ...prev, email: '' }));
            }}
            sx={fieldSx()}
            error={Boolean(regErrors.email)}
            helperText={regErrors.email}
            placeholder="company@example.com"
          />
        </LabeledField>

        <LabeledField label={<>Password <span style={{ color: 'red' }}>*</span></>}>
          <TextField
            name="password"
            type={showPassword ? 'text' : 'password'}
            value={regData.password}
            onChange={(e) => {
              setRegData(prev => ({ ...prev, password: e.target.value }));
              if (regErrors.password) setRegErrors(prev => ({ ...prev, password: '' }));
            }}
            sx={fieldSx()}
            error={Boolean(regErrors.password)}
            helperText={regErrors.password}
            placeholder="Min 8 characters"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPassword(p => !p)} edge="end" size="small">
                    {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </LabeledField>

        <LabeledField label={<>Confirm Password <span style={{ color: 'red' }}>*</span></>}>
          <TextField
            name="confirmPassword"
            type={showConfirmPassword ? 'text' : 'password'}
            value={regData.confirmPassword}
            onChange={(e) => {
              setRegData(prev => ({ ...prev, confirmPassword: e.target.value }));
              if (regErrors.confirmPassword) setRegErrors(prev => ({ ...prev, confirmPassword: '' }));
            }}
            sx={fieldSx()}
            error={Boolean(regErrors.confirmPassword)}
            helperText={regErrors.confirmPassword}
            placeholder="Re-enter password"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowConfirmPassword(p => !p)} edge="end" size="small">
                    {showConfirmPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </LabeledField>

      </Grid>
    </Box>
  );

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
        <TextField name="cin" value={companyData.cin} onChange={handleChange} sx={fieldSx()} />
      </LabeledField>
      {/* ✅ Company Name pre-filled from registration step */}
      <LabeledField label="Company Name">
        <TextField name="name" value={companyData.name} onChange={handleChange} sx={fieldSx()} />
      </LabeledField>
      <LabeledField label="Sector(Ownership Type)">
        <TextField select name="typeOfCompany" value={companyData.typeOfCompany} onChange={handleChange}
          sx={{ width: 350, '& .MuiInputBase-root': { height: 40 } }}>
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
      <LabeledField label="Registration No">
        <TextField name="registrationNo" value={companyData.registrationNo} onChange={handleChange} sx={fieldSx()} />
      </LabeledField>
    </Grid>
  );

  const renderAddress = () => (
    <Grid container spacing={2} rowSpacing={3} sx={{ mt: -2 }}>
      <LabeledField label="Address">
        <TextField name="flat" value={companyData.flat} onChange={handleChange} multiline minRows={1}
          sx={{ ...fieldSx(), width: '300px', '& .MuiInputBase-root': { height: 'auto' } }} />
      </LabeledField>
      <LabeledField label="Pincode">
        <TextField name="pincode" value={companyData.pincode} onChange={handlePincodeAutoFill}
          inputProps={{ maxLength: 6 }} error={Boolean(pincodeError)} helperText={pincodeError}
          sx={{ ...fieldSx(), width: 100 }} />
      </LabeledField>
      <LabeledField label="State">
        <TextField select name="state" value={companyData.state || ""} onChange={handleStateChange} fullWidth
          sx={{ width: 200, '& .MuiInputBase-root': { height: 40 } }}
          SelectProps={{ MenuProps: { disablePortal: true, PaperProps: { sx: { maxHeight: 250, width: 200 } }, anchorOrigin: { vertical: "bottom", horizontal: "left" }, transformOrigin: { vertical: "top", horizontal: "left" } } }}>
          <MenuItem value="">Select State</MenuItem>
          {states.length > 0 ? states.map((st) => (<MenuItem key={st.stateCode} value={st.stateCode}>{st.stateName}</MenuItem>)) : (<MenuItem disabled>Loading states...</MenuItem>)}
        </TextField>
      </LabeledField>
      <LabeledField label="District">
        <TextField select name="townCityDistrict" value={companyData.townCityDistrict || ""} onChange={handleDistrictChange} fullWidth
          sx={{ width: 200, '& .MuiInputBase-root': { height: 40 }, '& .MuiSelect-select': { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }}
          SelectProps={{ MenuProps: { disablePortal: true, PaperProps: { sx: { maxHeight: 250, width: 200 } }, anchorOrigin: { vertical: "bottom", horizontal: "left" }, transformOrigin: { vertical: "top", horizontal: "left" } } }}>
          <MenuItem value="">Select District</MenuItem>
          {districts.length > 0 ? districts.map((district, index) => (<MenuItem key={index} value={district}>{district}</MenuItem>)) : (<MenuItem disabled>Select a state first</MenuItem>)}
        </TextField>
      </LabeledField>
      <LabeledField label={<>Phone <span style={{ color: "red" }}>*</span></>}>
        <TextField name="phone" value={companyData.phone}
          onChange={(e) => { const value = e.target.value.replace(/\D/g, ""); if (value.length <= 10) handleChange({ target: { name: "phone", value } }); }}
          sx={fieldSx()} inputProps={{ maxLength: 10, inputMode: "numeric", pattern: "[0-9]*" }}
          error={companyData.phone.length > 0 && companyData.phone.length !== 10}
          helperText={companyData.phone.length > 0 && companyData.phone.length !== 10 ? "Enter 10 digit mobile number" : ""} />
      </LabeledField>
      {/* ✅ Email pre-filled from registration step */}
      <LabeledField label={<>Email <span style={{ color: "red" }}>*</span></>}>
        <TextField name="email" value={companyData.email} onChange={handleChange} sx={fieldSx()} type="email"
          error={companyData.email.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(companyData.email)}
          helperText={companyData.email.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(companyData.email) ? "Enter valid email address" : ""} />
      </LabeledField>
    </Grid>
  );

  const renderTax = () => (
    <Grid container spacing={2} rowSpacing={3} sx={{ mt: -2 }}>
      <LabeledField label={<>PAN <span style={{ color: "red" }}>*</span></>}>
        <TextField name="pan" value={companyData.pan}
          onChange={(e) => { const value = e.target.value.toUpperCase(); if (value.length <= 10) handleChange({ target: { name: "pan", value } }); }}
          sx={fieldSx()} inputProps={{ maxLength: 10 }}
          error={companyData.pan.length > 0 && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(companyData.pan)}
          helperText={companyData.pan.length > 0 && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(companyData.pan) ? "Enter valid PAN (ABCDE1234F)" : ""} />
      </LabeledField>
      <LabeledField label="TAN">
        <TextField name="tan" value={companyData.tan}
          onChange={(e) => { const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""); if (value.length <= 10) handleChange({ target: { name: "tan", value } }); }}
          sx={fieldSx()} inputProps={{ maxLength: 10 }}
          error={companyData.tan.length > 0 && !/^[A-Z]{4}[0-9]{5}[A-Z]$/.test(companyData.tan)}
          helperText={companyData.tan.length > 0 && !/^[A-Z]{4}[0-9]{5}[A-Z]$/.test(companyData.tan) ? "Enter valid TAN (ABCD12345E)" : ""} />
      </LabeledField>
      <LabeledField label="GSTIN">
        <TextField name="gstin" value={companyData.gstin}
          onChange={(e) => { const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""); if (value.length <= 15) handleChange({ target: { name: "gstin", value } }); }}
          sx={fieldSx()} inputProps={{ maxLength: 15 }}
          error={companyData.gstin.length > 0 && !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/.test(companyData.gstin)}
          helperText={companyData.gstin.length > 0 && !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/.test(companyData.gstin) ? "Enter valid GSTIN (Example: 27ABCDE1234F1Z5)" : ""} />
      </LabeledField>
      <LabeledField label="Type of Deductor">
        <TextField select name="typeOfDeductor" value={companyData.typeOfDeductor || ""} onChange={handleChange} fullWidth
          sx={{ width: 200, '& .MuiInputBase-root': { height: 40 }, '& .MuiSelect-select': { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }}
          SelectProps={{ MenuProps: { disablePortal: true, PaperProps: { sx: { maxHeight: 200, width: 200 } }, anchorOrigin: { vertical: "bottom", horizontal: "left" }, transformOrigin: { vertical: "top", horizontal: "left" } } }}>
          <MenuItem value="">Select</MenuItem>
          <MenuItem value="Government">Government</MenuItem>
          <MenuItem value="Union Government">Union Government</MenuItem>
          <MenuItem value="Other">Other</MenuItem>
        </TextField>
      </LabeledField>
      <LabeledField label="TDS Circle">
        <TextField name="tdsCircle" value={companyData.tdsCircle}
          onChange={(e) => { const value = e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ""); if (value.length <= 15) handleChange({ target: { name: "tdsCircle", value } }); }}
          sx={fieldSx()} inputProps={{ maxLength: 15 }}
          error={companyData.tdsCircle.length > 0 && !/^[A-Z0-9-]{3,15}$/.test(companyData.tdsCircle)}
          helperText={companyData.tdsCircle.length > 0 && !/^[A-Z0-9-]{3,15}$/.test(companyData.tdsCircle) ? "Enter valid TDS Circle (Ex: MUM-WD-01)" : ""} />
      </LabeledField>
      <LabeledField label="AIN of PAO / TO / CDDO">
        <TextField name="ainOfPAO_TO_CDDO" value={companyData.ainOfPAO_TO_CDDO}
          onChange={(e) => { const value = e.target.value.replace(/\D/g, ""); if (value.length <= 7) handleChange({ target: { name: "ainOfPAO_TO_CDDO", value } }); }}
          sx={fieldSx()} inputProps={{ maxLength: 7, inputMode: "numeric", pattern: "[0-9]*" }}
          error={companyData.ainOfPAO_TO_CDDO.length > 0 && companyData.ainOfPAO_TO_CDDO.length !== 7}
          helperText={companyData.ainOfPAO_TO_CDDO.length > 0 && companyData.ainOfPAO_TO_CDDO.length !== 7 ? "Enter valid 7 digit AIN number" : ""} />
      </LabeledField>
    </Grid>
  );

  const renderStep1 = () => (
    <Box display="flex" flexDirection="column" gap={3}>
      <Typography variant="h6" fontWeight={700}>Company Basics</Typography>
      {renderCompanyBasics()}
      <Divider sx={{ my: 2 }} />
      <Typography variant="h6" fontWeight={700} sx={{ mt: -4 }}>Contact</Typography>
      {renderAddress()}
      <Divider sx={{ my: 2 }} />
      <Typography variant="h6" fontWeight={700} mt={-4}>Tax & Registration</Typography>
      {renderTax()}
      <Divider sx={{ my: 2 }} />
      <Grid container spacing={2} rowSpacing={3} sx={{ mt: -2 }}>
        <LabeledField label="Plan">
          <TextField select name="plan" value={companyData.plan || ""} onChange={handleChange} fullWidth
            sx={{ width: 200, '& .MuiInputBase-root': { height: 40 }, '& .MuiSelect-select': { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }}
            SelectProps={{ MenuProps: { disablePortal: true, PaperProps: { sx: { maxHeight: 250, width: 200 } }, anchorOrigin: { vertical: "bottom", horizontal: "left" }, transformOrigin: { vertical: "top", horizontal: "left" } } }}>
            <MenuItem value="">Select Plan</MenuItem>
            {plans.length > 0 ? plans.map((p) => (<MenuItem key={p._id} value={p._id}>{p.planName}</MenuItem>)) : (<MenuItem disabled>Loading plans...</MenuItem>)}
          </TextField>
        </LabeledField>
        <LabeledField label="Leave Setup Type">
          <TextField select name="leaveSetupType" value={companyData.leaveSetupType} onChange={handleChange}
            sx={{ width: 200, '& .MuiInputBase-root': { height: 40 }, '& .MuiSelect-select': { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }}>
            <MenuItem value="">Select</MenuItem>
            <MenuItem value="Financial Year">Financial Year</MenuItem>
            <MenuItem value="Regular Year">Regular Year</MenuItem>
          </TextField>
        </LabeledField>
        <LabeledField label="Responsible Person">
          <TextField name="responsiblePerson" value={companyData.responsiblePerson} onChange={handleChange} sx={fieldSx()} />
        </LabeledField>
        <LabeledField label="Logo">
          <Button variant="outlined" component="label" sx={{ width: 240, height: 44 }}>
            Choose File
            <input type="file" hidden name="logo" onChange={handleChange} />
          </Button>
          {companyData.logo instanceof File && (
            <Typography variant="caption" display="block" mt={0.5}>{companyData.logo.name}</Typography>
          )}
        </LabeledField>
      </Grid>
    </Box>
  );

  const renderStep2 = () => (
    <Grid container spacing={2} rowSpacing={3}>
      <LabeledField label="Authorized Person Name">
        <TextField name="authorizedPersonName" value={companyData.authorizedPersonName} onChange={handleChange} sx={fieldSx()} />
      </LabeledField>
      <LabeledField label="Designation">
        <TextField select name="designation" value={companyData.designation || ""} onChange={handleChange} fullWidth
          sx={{ width: 200, '& .MuiInputBase-root': { height: 40 }, '& .MuiSelect-select': { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }}
          SelectProps={{ MenuProps: { disablePortal: true, PaperProps: { sx: { maxHeight: 200, width: 200 } }, anchorOrigin: { vertical: "bottom", horizontal: "left" }, transformOrigin: { vertical: "top", horizontal: "left" } } }}>
          <MenuItem value="">Select Designation</MenuItem>
          <MenuItem value="Owner">Owner</MenuItem>
          <MenuItem value="Partner">Partner</MenuItem>
          <MenuItem value="Director">Director</MenuItem>
          <MenuItem value="Other">Other</MenuItem>
        </TextField>
      </LabeledField>
      <LabeledField label="Date of Birth">
        <TextField type="date" name="dateOfBirth" value={companyData.dateOfBirth} onChange={handleChange} sx={fieldSx()} InputLabelProps={{ shrink: true }} />
      </LabeledField>
      <LabeledField label="Gender">
        <TextField select name="sex" value={companyData.gender || ""} onChange={handleChange} fullWidth
          sx={{ width: 150, '& .MuiInputBase-root': { height: 40 }, '& .MuiSelect-select': { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }}
          SelectProps={{ MenuProps: { disablePortal: true, PaperProps: { sx: { maxHeight: 200, width: 200 } }, anchorOrigin: { vertical: "bottom", horizontal: "left" }, transformOrigin: { vertical: "top", horizontal: "left" } } }}>
          <MenuItem value="">Select</MenuItem>
          <MenuItem value="Male">Male</MenuItem>
          <MenuItem value="Female">Female</MenuItem>
          <MenuItem value="Other">Other</MenuItem>
        </TextField>
      </LabeledField>
      <LabeledField label="Authorized Email">
        <TextField name="authPersonEmail" value={companyData.authPersonEmail} onChange={handleChange} sx={fieldSx()} />
      </LabeledField>
      <LabeledField label="Authorized Phone">
        <TextField name="authPersonPhone" value={companyData.authPersonPhone}
          onChange={(e) => { const value = e.target.value.replace(/\D/g, ''); if (value.length <= 10) setCompanyData({ ...companyData, authPersonPhone: value }); }}
          error={companyData.authPersonPhone && !/^[6-9]\d{9}$/.test(companyData.authPersonPhone)}
          helperText={companyData.authPersonPhone && !/^[6-9]\d{9}$/.test(companyData.authPersonPhone) ? 'Enter valid 10-digit mobile number' : ''}
          inputProps={{ maxLength: 10, inputMode: 'numeric', pattern: '[0-9]*' }} sx={fieldSx()} />
      </LabeledField>
      <LabeledField label="Address">
        <TextField name="authPersonAreaLocation" value={companyData.authPersonAreaLocation} onChange={handleChange} multiline minRows={1}
          sx={{ ...fieldSx(), width: '300px', '& .MuiInputBase-root': { height: 'auto' } }} />
      </LabeledField>
      <LabeledField label="Pincode">
        <TextField name="authPersonPincode" value={companyData.authPersonPincode || ''} onChange={handleAuthPincodeAutoFill}
          inputProps={{ maxLength: 6 }} sx={{ width: 150, '& .MuiInputBase-root': { height: 40 } }} />
      </LabeledField>
      <LabeledField label="State">
        <TextField select name="authPersonState" value={companyData.authPersonState || ""} onChange={handleAuthStateChange} fullWidth
          sx={{ width: 200, '& .MuiInputBase-root': { height: 40 }, '& .MuiSelect-select': { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }}
          SelectProps={{ MenuProps: { disablePortal: true, PaperProps: { sx: { maxHeight: 250, width: 200 } }, anchorOrigin: { vertical: "bottom", horizontal: "left" }, transformOrigin: { vertical: "top", horizontal: "left" } } }}>
          <MenuItem value="">Select State</MenuItem>
          {states.length > 0 ? states.map((st) => (<MenuItem key={st.stateCode} value={st.stateCode}>{st.stateName}</MenuItem>)) : (<MenuItem disabled>Loading states...</MenuItem>)}
        </TextField>
      </LabeledField>
      <LabeledField label="District">
        <TextField select name="authPersonDistrict" value={companyData.authPersonDistrict || ""} onChange={handleAuthDistrictChange}
          disabled={!companyData.authPersonState} fullWidth
          sx={{ width: 200, '& .MuiInputBase-root': { height: 40 }, '& .MuiSelect-select': { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }}
          SelectProps={{ MenuProps: { disablePortal: true, PaperProps: { sx: { maxHeight: 250, width: 200 } }, anchorOrigin: { vertical: "bottom", horizontal: "left" }, transformOrigin: { vertical: "top", horizontal: "left" } } }}>
          <MenuItem value="">Select District</MenuItem>
          {authPersonDistricts.length > 0 ? authPersonDistricts.map((district, index) => (<MenuItem key={index} value={district}>{district}</MenuItem>)) : (<MenuItem disabled>Select state first</MenuItem>)}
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
          onEdit={(company) => { handleEdit(company); setActiveStep(0); setView('form'); }}
          onDelete={deleteCompany}
          onToggleStatus={toggleCompanyStatus}
        />
        <ToastContainer position="top-right" autoClose={3000} />
      </>
    );
  }

  return (
    <CommonPageLayout title={editId ? "Update Company" : "Add Company"}>

      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button variant="outlined" onClick={() => setView("list")}
          sx={{ height: 40, textTransform: "none", mt: -10 }}>
          View All Companies
        </Button>
      </Box>

      <Stepper activeStep={activeStep} sx={{ mb: 3, flexWrap: "wrap" }}>
        {steps.map((label, index) => (
          <Step key={label}>
            <StepLabel
              onClick={() => {
                // ✅ Only allow clicking back, not forward skipping
                if (index < activeStep) setActiveStep(index);
              }}
              sx={{ cursor: index < activeStep ? "pointer" : "default" }}
            >
              {label}
            </StepLabel>
          </Step>
        ))}
      </Stepper>

      <form onSubmit={handleFormSubmit} noValidate>
        {/* ✅ Step 0 = Registration, Step 1 = Company Details, Step 2 = Employer Details */}
        {activeStep === 0 && renderStep0()}
        {activeStep === 1 && renderStep1()}
        {activeStep === 2 && renderStep2()}

        <Box mt={3} display="flex" flexDirection={{ xs: "column", sm: "row" }} justifyContent="space-between" gap={2}>
          <Button disabled={activeStep === 0} variant="outlined" onClick={handleBack}
            fullWidth={{ xs: true, sm: false }}>
            Back
          </Button>

          <Box display="flex" gap={1} width={{ xs: "100%", sm: "auto" }}>
            {editId && (
              <Button variant="text" onClick={resetForm} fullWidth={{ xs: true, sm: false }}>
                Cancel Edit
              </Button>
            )}
            <Button variant="contained" type="submit" disabled={loading.isSaving}
              fullWidth={{ xs: true, sm: false }}>
              {activeStep === steps.length - 1
                ? editId ? "Update Company" : "Save"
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