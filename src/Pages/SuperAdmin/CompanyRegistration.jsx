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
  DialogActions,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { DataGrid } from '@mui/x-data-grid';
import { PlanService } from '../../API/SuperAdmin/PlanSubcription.Service';
import { CompanyService } from '../../API/SuperAdmin/Company.Service';
import { toast } from 'react-toastify';
import { LocationService } from '../../API/SuperAdmin/Location.service';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const planService = new PlanService();
const companyService = new CompanyService();
const locationService = new LocationService();

const steps = [
  'Company Details',
  'Compliance & Documents',
  'Authorized Person Name',
];

const initialCompanyData = {
  code: '',
  cin: '',
  name: '',
  flat: '',
  premiseOrBuilding: '',
  roadStreetLane: '',
  areaLocation: '',
  townCityDistrict: '',
  pincode: '',
  state: '',
  typeOfCompany: '',
  pan: '',
  tan: '',
  registrationYear: '',
  registrationNo: '',

  email: '',
  website: '',
  logo: '',
  pfNumber: '',
  pfCoverageDate: '',
  esicNumber: '',
  esicCoverageDate: '',
  ptRegCertificateNumber: '',
  ptEnrCertificateNumber: '',
  plan: '',
  leaveSetupType: '',
  responsiblePerson: '',
  authorizedPersonName: '',
  designation: '',
  establishmentCode: '',
  regionCode: '',
  officeCode: '',
  extensionCode: '',
  estId: '',
  fromYear: '',
  toYear: '',
  pfContribution: '',
  emprPercentage: '',
  emplPercentage: '',
  account2: '',
  account21: '',
  account22: '',
  retirementAge: '',
  salaryLimit: '',
  pfSalaryLimit: '',
  groupNo: '',
  pensionSalaryLimit: '',
  dateOfBirth: '',
  sex: '',
  authPersonFlat: '',
  authPersonPremiseOrBuilding: '',
  authPersonRoadStreetLane: '',
  authPersonAreaLocation: '',
  authPersonTownCityDistrict: '',
  authPersonPincode: '',
  authPersonState: '',

  gstin: '',
  typeOfDeductor: '',
  tdsCircle: '',
  tanRegNo: '',
  ainOfPAO_TO_CDDO: '',
  lwfRegNumber: '',
  labourIdentificationNo: '',
  branchOrDivision: '',
  principleEmployerName: '',
  principleEmployerAddress: '',

  authPersonPhone: '',
  authPersonEmail: '',
  authPersonPAN: '',
  countryCode: '',
  phone: '',
  documentUpload: null,
  branchOrDivision: '',

  bankName: '',
  accountNumber: '',
  labourIdentificationNo: '',
  branch: '',
  principleEmployerName: '',
  address: '',
};

const CompanyManagement = () => {
  const [plans, setPlans] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [activeStep, setActiveStep] = useState(0);
  const [editId, setEditId] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [view, setView] = useState('form'); // 'form' or 'list'
  const [companyData, setCompanyData] = useState(initialCompanyData);
  const [locations, setLocations] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [contrtrycode, setCountrycode] = useState([]);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === 'file') {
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
  const payload = {};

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
      console.error('Error fetching plans:', err.message);
    }
  };

  const fetchLocations = async () => {
    try {
      const response = await locationService.getStates();
      console.log(response?.data);
      setStates(response?.data || []);
    } catch (err) {
      console.error('Error fetching locations:', err.message);
    }
  };

  const fetchDistricts = async (stateCode) => {
    try {
      const response = await locationService.getDistricts(stateCode);

      setDistricts(response?.data || []);
    } catch (err) {
      console.error('Error fetching districts:', err.message);
    }
  };

  const fetchCountrycode = async () => {
    try {
      const response = await locationService.getCountrycode();

      setCountrycode(response?.data || []);
    } catch (err) {
      console.log('Error fetching contrtrycode:', err.message);
    }
  };
  const fetchCompanies = async () => {
    try {
      const response = await companyService.getCompanies();
      console.log('Fetched Companies Response:', response);

      if (response?.data) {
        console.log('Companies List:', response.data);
        setCompanies(response.data);
      } else {
        console.log('No companies found in response');
        setCompanies([]);
      }
    } catch (err) {
      console.error('Error fetching companies:', err.message);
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
    companyData.authPersonCountryCodePhone = undefined;
    const formData = new FormData();

    // FIXED HERE
    for (const key in companyData) {
      if (companyData[key] !== undefined && companyData[key] !== null) {
        formData.append(key, companyData[key]);
      }
    }

    formData.append(
      'countryCodePhoneNo',
      `${companyData.countryCode || ''}${companyData.phone || ''}`
    );

    formData.append(
      'authPersonCountryCodePhone',
      `${companyData.authPersonCountryCode || ''}${companyData.authPersonPhone || ''}`
    );

    console.log('Payload before submit:');
    for (let pair of formData.entries()) {
      console.log(pair[0], pair[1]);
    }

    try {
      if (editId) {
        await companyService.updateCompany(editId, formData);
        toast.success('Company updated successfully!');
      } else {
        await companyService.addCompany(formData);
        toast.success('Company added successfully!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save company');
    }
  };
  const handleEdit = (company) => {
    const formatDate = (d) => (d ? d.split('T')[0] : '');

    console.log('Company Edit Data →', company);

    setCompanyData({
      // ===== BASIC COMPANY =====
      code: company.code ?? '',
      cin: company.cin ?? '',
      name: company.name ?? '',
      flat: company.flat ?? '',
      premiseOrBuilding: company.premiseOrBuilding ?? '',
      roadStreetLane: company.roadStreetLane ?? '',
      areaLocation: company.areaLocation ?? '',
      townCityDistrict: company.townCityDistrict ?? '',
      pincode: company.pincode ?? '',
      state: company.state ?? '',
      typeOfCompany: company.typeOfCompany ?? '',
      branchOrDivision: company.branchOrDivision ?? '',

      phone: company.phone ?? '',
      email: company.email ?? '',
      website: company.website ?? '',

      // ===== TAX DETAILS =====
      pan: company.pan ?? '',
      tan: company.tan ?? '',
      tdsCircle: company.tdsCircle ?? '',
      tanRegNo: company.tanRegNo ?? '',
      typeOfDeductor: company.typeOfDeductor ?? '',
      gstin: company.gstin ?? '',
      ainOfPAO_TO_CDDO: company.ainOfPAO_TO_CDDO ?? '',

      // ===== PF / ESIC / PT =====
      pfNumber: company.pfNumber ?? '',
      pfCoverageDate: formatDate(company.pfCoverageDate),
      esicNumber: company.esicNumber ?? '',
      esicCoverageDate: formatDate(company.esicCoverageDate),
      ptRegCertificateNumber: company.ptRegCertificateNumber ?? '',
      ptEnrCertificateNumber: company.ptEnrCertificateNumber ?? '',
      lwfRegNumber: company.lwfRegNumber ?? '',
      labourIdentificationNo: company.labourIdentificationNo ?? '',

      // ===== RESPONSIBLE PERSON =====
      responsiblePerson: company.responsiblePerson ?? '',
      authorizedPersonName: company.authorizedPersonName ?? '',
      designation: company.designation ?? '',
      sex: company.sex ?? '',
      dateOfBirth: formatDate(company.dateOfBirth),

      authPersonFlat: company.authPersonFlat ?? '',
      authPersonPremiseOrBuilding: company.authPersonPremiseOrBuilding ?? '',
      authPersonRoadStreetLane: company.authPersonRoadStreetLane ?? '',
      authPersonAreaLocation: company.authPersonAreaLocation ?? '',
      authPersonTownCityDistrict: company.authPersonTownCityDistrict ?? '',
      authPersonPincode: company.authPersonPincode ?? '',
      authPersonState: company.authPersonState ?? '',
      authPersonEmail: company.authPersonEmail ?? '',
      authPersonPAN: company.authPersonPAN ?? '',

      // ===== PF / ESTABLISHMENT DETAILS =====
      establishmentCode: company.establishmentCode ?? '',
      regionCode: company.regionCode ?? '',
      officeCode: company.officeCode ?? '',
      extensionCode: company.extensionCode ?? '',
      estId: company.estId ?? '',

      fromYear: company.fromYear ?? '',
      toYear: company.toYear ?? '',

      // ===== PF / CONTRIBUTION =====
      pfContribution: company.pfContribution ?? '',
      emprPercentage: company.emprPercentage ?? '',
      emplPercentage: company.emplPercentage ?? '',

      // ===== ACCOUNTS =====
      account2: company.account2 ?? '',
      account21: company.account21 ?? '',
      account22: company.account22 ?? '',

      // ===== SALARY / LIMITS =====
      salaryLimit: company.salaryLimit ?? '',
      pfSalaryLimit: company.pfSalaryLimit ?? '',
      pensionSalaryLimit: company.pensionSalaryLimit ?? '',
      retirementAge: company.retirementAge ?? '',

      // ===== REGISTRATION =====
      registrationYear: company.registrationYear ?? '',
      registrationNo: company.registrationNo ?? '',

      // ===== BANK / CONTACT =====
      countryCodePhoneNo: company.countryCodePhoneNo ?? '',
      bankName: company.bankName ?? '',
      accountNumber: company.accountNumber ?? '',

      // ===== PHONE SPLIT =====
      countryCode: company.countryCodePhoneNo?.slice(0, 2) || '',
      phone: company.countryCodePhoneNo?.slice(2) || '',

      authPersonCountryCode:
        company.authPersonCountryCodePhone?.slice(0, 2) || '',
      authPersonPhone: company.authPersonCountryCodePhone?.slice(2) || '',

      // ===== AIN of PAO / TO / CDDO =====
      ainOfPAO_TO_CDDO: company.ainOfPAO_TO_CDDO ?? '',

      // ===== EMPLOYER =====
      principleEmployerName: company.principleEmployerName ?? '',
      principleEmployerAddress: company.principleEmployerAddress ?? '',

      // ===== PLAN =====
      plan: company.plan?._id ?? '',

      // ===== FILE =====
      logo: company.logo ?? null,

      // ===== SETTINGS =====
      leaveSetupType: company.leaveSetupType ?? '',
    });

    // Enable edit mode
    setEditId(company._id);

    // Open correct step
    let stepToOpen = 0;
    if (company.gstin || company.tdsCircle) stepToOpen = 2;
    else if (company.authorizedPersonName) stepToOpen = 1;

    setActiveStep(stepToOpen);
    setView('form');
  };

  const IMAGE_BASE_URL = 'https://backend.revo.co.in/';

  const handleConfirmDelete = async () => {
    try {
      await companyService.deleteCompany(`${selectedId}?force=true`);
      toast.success('Company deleted successfully!');
      fetchCompanies();
    } catch (err) {
      console.error('Delete error:', err);
      toast.error(err.response?.data?.message || 'Failed to delete company');
    }

    setOpenDeleteDialog(false);
    setSelectedId(null);
  };

  const handleView = (company) => setSelectedCompany(company);
  const handleClose = () => setSelectedCompany(null);
  const commonTextFieldProps = {
    variant: 'outlined',
    fullWidth: true,
    onChange: handleChange,
    InputLabelProps: { shrink: true },
  };

  const renderStep1 = () => (
    <Grid container spacing={3}>
      {/* Row 1 */}

      {/* Code */}
      <Grid item>
        <label htmlFor="code" style={{ marginBottom: '8px', display: 'block' }}>
          Code
        </label>
        <TextField
          id="code"
          name="code"
          value={companyData.code}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '130px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      {/* CIN */}
      <Grid item>
        <label htmlFor="cin" style={{ marginBottom: '8px', display: 'block' }}>
          CIN
        </label>
        <TextField
          id="cin"
          name="cin"
          value={companyData.cin}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '130px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      {/* Name */}
      <Grid item>
        <label
          htmlFor="companyName"
          style={{ marginBottom: '8px', display: 'block' }}
        >
          Company Name
        </label>
        <TextField
          id="name"
          name="name"
          value={companyData.name}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '230px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      {/* Row 2 */}

      {/* Flat */}
      <Grid item>
        <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>
          Pincode
        </label>
        <TextField
          id="pincode"
          name="pincode"
          value={companyData.pincode}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '100px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      {/* Premise/Building */}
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
          select
          value={companyData.state || ''}
          onChange={(e) => {
            const selectedStateCode = e.target.value;

            setCompanyData((prev) => ({
              ...prev,
              state: selectedStateCode,
              district: '',
            }));

            fetchDistricts(selectedStateCode);
          }}
          variant="outlined"
          sx={{
            width: '150px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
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
        <label
          htmlFor="townCityDistrict"
          style={{ marginBottom: '8px', display: 'block' }}
        >
          District
        </label>
        <TextField
          id="townCityDistrict"
          name="townCityDistrict"
          select
          value={companyData.townCityDistrict || ''}
          onChange={handleChange}
          variant="outlined"
          sx={{
            width: '170px',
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

      {/* Row 3 */}

      {/* Area/Location */}
      <Grid item>
        <label
          htmlFor="area"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Area/Location
        </label>
        <TextField
          id="area"
          name="areaLocation"
          value={companyData.areaLocation}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '230px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      {/* Town/City/District */}
      <Grid item>
        <label
          htmlFor="city"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Road/Lane/Street
        </label>
        <TextField
          id="road"
          name="roadStreetLane"
          value={companyData.roadStreetLane}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '230px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      {/* Pincode */}
      <Grid item>
        <label
          htmlFor="pincode"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Premise/Building
        </label>
        <TextField
          id="premiseOrBuilding"
          name="premiseOrBuilding"
          value={companyData.premiseOrBuilding}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '230px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      {/* Row 4 */}
      {/* State */}
      <Grid item>
        <label
          htmlFor="state"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Flat
        </label>
        <TextField
          id="flat"
          name="flat"
          value={companyData.flat}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '230px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      {/* Type of Company */}
      <Grid item>
        <label
          htmlFor="typeOfCompany"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Type of Company
        </label>
        <TextField
          select
          id="typeOfCompany"
          name="typeOfCompany"
          value={companyData.typeOfCompany}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '180px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        >
          <MenuItem value="Proprietorship">Proprietorship</MenuItem>
          <MenuItem value="Partnership">Partnership</MenuItem>
          <MenuItem value="Private Limited">Private Limited</MenuItem>
          <MenuItem value="Public Limited">Public Limited</MenuItem>
          <MenuItem value="LLP">LLP</MenuItem>
        </TextField>
      </Grid>

      {/* PAN */}
      <Grid item>
        <label
          htmlFor="pan"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          PAN
        </label>
        <TextField
          id="pan"
          name="pan"
          value={companyData.pan}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '180px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      {/* Row 5 */}

      {/* TAN */}
      <Grid item>
        <label
          htmlFor="tan"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          TAN
        </label>
        <TextField
          id="tan"
          name="tan"
          value={companyData.tan}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '130px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="gstin"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          GSTIN
        </label>
        <TextField
          id="gstin"
          name="gstin"
          value={companyData.gstin}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '170px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="typeOfDeductor"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Type of Deductor
        </label>
        <TextField
          select
          id="typeOfDeductor"
          name="typeOfDeductor"
          value={companyData.typeOfDeductor}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '180px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        >
          <MenuItem value="Government">Government</MenuItem>
          <MenuItem value="Union Government">Union Government</MenuItem>
          <MenuItem value="Other">Other</MenuItem>
        </TextField>
      </Grid>
      {/* Registration Year */}
      <Grid item>
        <label
          htmlFor="registrationYear"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Registration Year
        </label>
        <TextField
          id="registrationYear"
          name="registrationYear"
          value={companyData.registrationYear}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '120px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      {/* Registration No */}
      <Grid item>
        <label
          htmlFor="registrationNo"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Registration No
        </label>
        <TextField
          id="registrationNo"
          name="registrationNo"
          value={companyData.registrationNo}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '120px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      {/* Row 6 */}

      {/* Country Code - Phone No */}
      {/* Country Code + Phone Number */}
      <Grid item>
        <label
          htmlFor="authPersonCountryCodePhone"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Country Code - Phone Number
        </label>
        <Box display="flex" gap={1}>
          {/* Country Code */}
          <TextField
            select
            id="countryCode"
            name="countryCode"
            value={companyData.countryCode || ''}
            onChange={handleChange}
            sx={{
              width: '120px',
              '& .MuiInputBase-root': { height: '40px' },
              '& .MuiOutlinedInput-input': { padding: '8px' },
            }}
          >
            {contrtrycode.map((codeObj) => (
              <MenuItem key={codeObj._id} value={codeObj.dialCode}>
                +{codeObj.dialCode}
              </MenuItem>
            ))}
          </TextField>

          {/* Phone Number */}
          <TextField
            id="phone"
            name="phone"
            value={companyData.phone || ''}
            onChange={handleChange}
            sx={{
              width: '200px',
              '& .MuiInputBase-root': { height: '40px' },
              '& .MuiOutlinedInput-input': { padding: '8px' },
            }}
          />
        </Box>
      </Grid>

      <Grid item>
        <label
          htmlFor="email"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Email
        </label>
        <TextField
          id="email"
          name="email"
          value={companyData.email}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '230px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      {/* Bank Name */}
      <Grid item>
        <label
          htmlFor="bankName"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Bank Name
        </label>
        <TextField
          id="bankName"
          name="bankName"
          value={companyData.bankName}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '230px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      {/* Row 7 */}
      <Grid item>
        <label
          htmlFor="accountNumber"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Account Number
        </label>
        <TextField
          id="accountNumber"
          name="accountNumber"
          value={companyData.accountNumber}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '180px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      {/* PF Number */}

      <Grid item>
        <label
          htmlFor="labourIdentificationNo"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Labour Identification No
        </label>

        <TextField
          id="labourIdentificationNo"
          name="labourIdentificationNo"
          value={companyData.labourIdentificationNo || ''}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '160px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="branchOrDivision"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Branch/Division
        </label>

        <TextField
          id="branchOrDivision"
          name="branchOrDivision"
          value={companyData.branchOrDivision || ''}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '160px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="principleEmployerName"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Principal Employer Name
        </label>

        <TextField
          id="principleEmployerName"
          name="principleEmployerName"
          value={companyData.principleEmployerName || ''}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '230px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      {/* Leave Setup Type */}
      <Grid item>
        <label
          htmlFor="leaveSetupType"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Leave Setup Type
        </label>
        <TextField
          select
          id="leaveSetupType"
          name="leaveSetupType"
          value={companyData.leaveSetupType}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '180px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        >
          <MenuItem value="Financial Year">Financial Year</MenuItem>
          <MenuItem value="Regular Year">Regular Year</MenuItem>
        </TextField>
      </Grid>

      {/* Responsible Person */}
      <Grid item>
        <label
          htmlFor="responsiblePerson"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Responsible Person
        </label>
        <TextField
          id="responsiblePerson"
          name="responsiblePerson"
          value={companyData.responsiblePerson}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '230px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      {/* Website */}
      <Grid item>
        <label
          htmlFor="website"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Website
        </label>
        <TextField
          id="website"
          name="website"
          value={companyData.website}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '230px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="logo"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Logo
        </label>
        <Button
          variant="contained"
          component="label"
          sx={{ width: '230px', height: '45px' }}
        >
          Choose File
          <input type="file" hidden name="logo" onChange={handleChange} />
        </Button>
        {companyData.logo instanceof File && (
          <Typography variant="body2" mt={1}>
            {companyData.logo.name}
          </Typography>
        )}
      </Grid>

      <Grid item>
        <label
          htmlFor="plan"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Plan
        </label>
        <TextField
          select
          id="plan"
          name="plan"
          value={companyData.plan}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '230px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        >
          <MenuItem value="">Select Plan</MenuItem>
          {plans.map((p) => (
            <MenuItem key={p._id} value={p._id}>
              {p.planName}
            </MenuItem>
          ))}
        </TextField>
      </Grid>
      <Grid item>
        <label
          htmlFor="principleEmployerAddress"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Address
        </label>

        <TextField
          id="principleEmployerAddress"
          name="principleEmployerAddress"
          multiline
          rows={3}
          value={companyData.principleEmployerAddress || ''}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '700px',
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>
    </Grid>
  );

  const renderStep2 = () => (
    <Grid container spacing={3}>
      <Grid item>
        <label
          htmlFor="establishmentCode"
          style={{ marginBottom: '8px', display: 'block' }}
        >
          Establishment Code
        </label>
        <TextField
          id="establishmentCode"
          name="establishmentCode"
          value={companyData.establishmentCode || ''}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '160px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="regionCode"
          style={{ marginBottom: '8px', display: 'block' }}
        >
          Region Code
        </label>
        <TextField
          id="regionCode"
          name="regionCode"
          value={companyData.regionCode || ''}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '130px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="officeCode"
          style={{ marginBottom: '8px', display: 'block' }}
        >
          Office Code
        </label>
        <TextField
          id="officeCode"
          name="officeCode"
          value={companyData.officeCode || ''}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '130px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="extensionCode"
          style={{ marginBottom: '8px', display: 'block' }}
        >
          Extension Code
        </label>
        <TextField
          id="extensionCode"
          name="extensionCode"
          value={companyData.extensionCode || ''}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '130px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="estId"
          style={{ marginBottom: '8px', display: 'block' }}
        >
          EST ID
        </label>
        <TextField
          id="estId"
          name="estId"
          value={companyData.estId || ''}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '160px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid container spacing={2}>
        <Grid item>
          <label
            htmlFor="fromYear"
            style={{ marginBottom: '8px', display: 'block' }}
          >
            From Year
          </label>
          <TextField
            id="fromYear"
            name="fromYear"
            value={companyData.fromYear || ''}
            variant="outlined"
            onChange={handleChange}
            sx={{
              width: '100px',
              '& .MuiInputBase-root': { height: '40px' },
              '& .MuiOutlinedInput-input': { padding: '8px' },
            }}
          />
        </Grid>

        <Grid item>
          <label
            htmlFor="toYear"
            style={{ marginBottom: '8px', display: 'block' }}
          >
            To Year
          </label>
          <TextField
            id="toYear"
            name="toYear"
            value={companyData.toYear || ''}
            variant="outlined"
            onChange={handleChange}
            sx={{
              width: '100px',
              '& .MuiInputBase-root': { height: '40px' },
              '& .MuiOutlinedInput-input': { padding: '8px' },
            }}
          />
        </Grid>
      </Grid>

      <Grid item>
        <label
          htmlFor="pfContribution"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          PF Contribution
        </label>
        <TextField
          id="pfContribution"
          name="pfContribution"
          value={companyData.pfContribution || ''}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '200px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="employerPercentage"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Empr Percentage
        </label>
        <TextField
          id="employerPercentage"
          name="emprPercentage"
          value={companyData.emprPercentage}
          variant="outlined"
          onChange={handleChange}
          type="number"
          sx={{
            width: '100px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="employeePercentage"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Empl Percentage
        </label>
        <TextField
          id="employeePercentage"
          name="emplPercentage"
          value={companyData.emplPercentage}
          variant="outlined"
          onChange={handleChange}
          type="number"
          sx={{
            width: '100px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="account2"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          A/C 2
        </label>
        <TextField
          id="account2"
          name="account2"
          value={companyData.account2 || ''}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '230px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>
      <Grid item>
        <label
          htmlFor="account21"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          A/C 21
        </label>
        <TextField
          id="account21"
          name="account21"
          value={companyData.account21 || ''}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '230px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="account22"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          A/C 22
        </label>
        <TextField
          id="account22"
          name="account22"
          value={companyData.account22 || ''}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '230px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="salaryLimit"
          style={{
            marginBottom: '8px',
            display: 'block',
            marginTop: '-14px',
          }}
        >
          Salary Limit
        </label>
        <TextField
          id="salaryLimit"
          name="salaryLimit"
          value={companyData.salaryLimit || ''}
          variant="outlined"
          onChange={handleChange}
          type="number"
          sx={{
            width: '120px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="retirementAge"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Retirement Age
        </label>
        <TextField
          id="retirementAge"
          name="retirementAge"
          value={companyData.retirementAge || ''}
          variant="outlined"
          onChange={handleChange}
          type="number"
          sx={{
            width: '80px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="pensionSalaryLimit"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Pension Salary Limit
        </label>
        <TextField
          id="pensionSalaryLimit"
          name="pensionSalaryLimit"
          value={companyData.pensionSalaryLimit || ''}
          variant="outlined"
          onChange={handleChange}
          type="number"
          sx={{
            width: '130px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="pfSalaryLimit"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          PF Salary Limit
        </label>
        <TextField
          id="pfSalaryLimit"
          name="pfSalaryLimit"
          value={companyData.pfSalaryLimit || ''}
          variant="outlined"
          onChange={handleChange}
          type="number"
          sx={{
            width: '180px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="groupNo"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Group No
        </label>
        <TextField
          id="groupNo"
          name="groupNo"
          value={companyData.groupNo || ''}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '80px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>
      <Grid item>
        <label
          htmlFor="documentUpload"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Upload Document
        </label>
        <TextField
          id="documentUpload"
          name="documentUpload"
          type="file"
          variant="outlined"
          onChange={(e) =>
            setCompanyData((prev) => ({
              ...prev,
              documentUpload: e.target.files[0],
            }))
          }
          sx={{
            width: '230px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '6px' },
          }}
          InputLabelProps={{ shrink: true }}
        />
      </Grid>
      <Grid item>
        <label
          htmlFor="pfNumber"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          PF Number
        </label>
        <TextField
          id="pfNumber"
          name="pfNumber"
          value={companyData.pfNumber}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '180px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      {/* PF Coverage Date */}
      <Grid item>
        <label
          htmlFor="pfCoverageDate"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          PF Coverage Date
        </label>
        <TextField
          id="pfCoverageDate"
          name="pfCoverageDate"
          type="date"
          value={companyData.pfCoverageDate}
          variant="outlined"
          onChange={handleChange}
          InputLabelProps={{ shrink: true }}
          sx={{
            width: '170px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="esicNumber"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          ESIC Number
        </label>
        <TextField
          id="esicNumber"
          name="esicNumber"
          value={companyData.esicNumber}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '230px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="esicCoverageDate"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          ESIC Coverage Date
        </label>
        <TextField
          id="esicCoverageDate"
          name="esicCoverageDate"
          type="date"
          value={companyData.esicCoverageDate}
          variant="outlined"
          onChange={handleChange}
          InputLabelProps={{ shrink: true }}
          sx={{
            width: '170px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      {/* PT Reg Certificate Number */}
      <Grid item>
        <label
          htmlFor="ptRegCertificateNumber"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          PT Reg Certificate Number
        </label>
        <TextField
          id="ptRegCertificateNumber"
          name="ptRegCertificateNumber"
          value={companyData.ptRegCertificateNumber}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '190px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      {/* Row 9 */}

      <Grid item>
        <label
          htmlFor="ptEnrCertificateNumber"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          PT Enr Certificate Number
        </label>
        <TextField
          id="ptEnrCertificateNumber"
          name="ptEnrCertificateNumber"
          value={companyData.ptEnrCertificateNumber}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '180px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="tdsCircle"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          TDS Circle
        </label>
        <TextField
          id="tdsCircle"
          name="tdsCircle"
          value={companyData.tdsCircle}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '180px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>
      <Grid item>
        <label
          htmlFor="ain"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          AIN of PAO/TO/CDDO
        </label>
        <TextField
          id="ainOfPAO_TO_CDDO"
          name="ainOfPAO_TO_CDDO"
          value={companyData.ainOfPAO_TO_CDDO || ''}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '190px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>
      <Grid item>
        <label
          htmlFor="lwfRegNumber"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          LWF Reg No
        </label>

        <TextField
          id="lwfRegNumber"
          name="lwfRegNumber"
          value={companyData.lwfRegNumber || ''}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '130px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>
    </Grid>
  );

  const renderStep3 = () => (
    <Grid container spacing={3}>
      <Grid item>
        <label
          htmlFor="authorizedPersonName"
          style={{ marginBottom: '8px', display: 'block' }}
        >
          Authorized Person Name
        </label>
        <TextField
          id="authorizedPersonName"
          name="authorizedPersonName"
          value={companyData.authorizedPersonName}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '330px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="designation"
          style={{ marginBottom: '8px', display: 'block' }}
        >
          Designation
        </label>
        <TextField
          id="designation"
          name="designation"
          value={companyData.designation}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '230px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="dateOfBirth"
          style={{ marginBottom: '8px', display: 'block' }}
        >
          Date of Birth
        </label>
        <TextField
          id="dateOfBirth"
          name="dateOfBirth"
          type="date"
          value={companyData.dateOfBirth}
          variant="outlined"
          onChange={handleChange}
          InputLabelProps={{ shrink: true }}
          sx={{
            width: '170px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label htmlFor="sex" style={{ marginBottom: '8px', display: 'block' }}>
          Sex
        </label>
        <TextField
          select
          id="sex"
          name="sex"
          value={companyData.sex}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '160px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        >
          <MenuItem value="Male">Male</MenuItem>
          <MenuItem value="Female">Female</MenuItem>
          <MenuItem value="Other">Other</MenuItem>
        </TextField>
      </Grid>

      <Grid item>
        <label
          htmlFor="authPersonFlat"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Flat
        </label>
        <TextField
          id="authPersonFlat"
          name="authPersonFlat"
          value={companyData.authPersonFlat}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '280px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="authPersonPremiseOrBuilding"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Premise/Building
        </label>
        <TextField
          id="authPersonPremiseOrBuilding"
          name="authPersonPremiseOrBuilding"
          value={companyData.authPersonPremiseOrBuilding}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '280px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="authPersonRoadStreetLane"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Road/Street/Lane
        </label>
        <TextField
          id="authPersonRoadStreetLane"
          name="authPersonRoadStreetLane"
          value={companyData.authPersonRoadStreetLane}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '330px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="authPersonAreaLocation"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Area/Location
        </label>
        <TextField
          id="authPersonAreaLocation"
          name="authPersonAreaLocation"
          value={companyData.authPersonAreaLocation}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '280px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="authPersonTownCityDistrict"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Town/City/District
        </label>
        <TextField
          id="authPersonTownCityDistrict"
          name="authPersonTownCityDistrict"
          value={companyData.authPersonTownCityDistrict}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '280px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="authPersonPincode"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Pincode
        </label>
        <TextField
          id="authPersonPincode"
          name="authPersonPincode"
          value={companyData.authPersonPincode}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '120px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="authPersonState"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          State
        </label>
        <TextField
          id="authPersonState"
          name="authPersonState"
          value={companyData.authPersonState}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '230px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="authPersonPAN"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          PAN
        </label>
        <TextField
          id="authPersonPAN"
          name="authPersonPAN"
          value={companyData.authPersonPAN}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '230px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>

      <Grid item>
        <label
          htmlFor="authPersonCountryCodePhone"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Country Code - Phone Number
        </label>
        <Box display="flex" gap={1}>
          <TextField
            select
            id="authPersonCountryCode"
            name="authPersonCountryCode"
            value={companyData.authPersonCountryCode || ''}
            onChange={handleChange}
            sx={{
              width: '120px',
              '& .MuiInputBase-root': { height: '40px' },
              '& .MuiOutlinedInput-input': { padding: '8px' },
            }}
          >
            {contrtrycode.map((codeObj) => (
              <MenuItem key={codeObj._id} value={codeObj.dialCode}>
                +{codeObj.dialCode}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            id="authPersonPhone"
            name="authPersonPhone"
            value={companyData.authPersonPhone || ''}
            onChange={handleChange}
            sx={{
              width: '200px',
              '& .MuiInputBase-root': { height: '40px' },
              '& .MuiOutlinedInput-input': { padding: '8px' },
            }}
          />
        </Box>
      </Grid>

      <Grid item>
        <label
          htmlFor="authPersonEmail"
          style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
        >
          Email
        </label>
        <TextField
          id="authPersonEmail"
          name="authPersonEmail"
          value={companyData.authPersonEmail}
          variant="outlined"
          onChange={handleChange}
          sx={{
            width: '230px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        />
      </Grid>
    </Grid>
  );

  if (view === 'list') {
    return (
      <Box p={3}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={2}
        >
          <Typography variant="h5">Companies List</Typography>
          <Button variant="contained" onClick={() => setView('form')}>
            Add New Company
          </Button>
        </Box>

        <div style={{ height: 500, width: '100%' }}>
          <DataGrid
            rows={companies}
            getRowId={(row) => row.company_id || row._id}
            columns={[
              { field: 'name', headerName: 'Company Name', flex: 1 },
              { field: 'email', headerName: 'Email', flex: 1 },
              { field: 'countryCodePhoneNo', headerName: 'Phone', flex: 1 },

              {
                field: 'plan',
                headerName: 'Plan',
                flex: 1,
                renderCell: (params) => params.row?.plan?.planName || '-',
              },

              {
                field: 'actions',
                headerName: 'Actions',
                flex: 1,
                renderCell: (params) => (
                  <>
                    <IconButton
                      onClick={() => handleView(params.row)}
                      color="info"
                      sx={{
                        border: '1px solid',
                        padding: '4px',
                        borderRadius: '8px',
                      }}
                    >
                      <VisibilityIcon />
                    </IconButton>

                    <IconButton
                      onClick={() => handleEdit(params.row)}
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
                      onClick={() => {
                        setSelectedId(params.row._id);
                        setOpenDeleteDialog(true);
                      }}
                      color="error"
                      sx={{
                        border: '1px solid',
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
          />
        </div>

        <Dialog
          open={!!selectedCompany}
          onClose={handleClose}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>Company Details</DialogTitle>
          <DialogContent>
            {selectedCompany && (
              <TableContainer>
                <Table>
                  <TableBody>
                    {/* === Basic Info === */}
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Company Code
                      </TableCell>
                      <TableCell>{selectedCompany.code || '-'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Company Name
                      </TableCell>
                      <TableCell>{selectedCompany.name || '-'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>CIN</TableCell>
                      <TableCell>{selectedCompany.cin || '-'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>PAN</TableCell>
                      <TableCell>{selectedCompany.pan || '-'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>TAN</TableCell>
                      <TableCell>{selectedCompany.tan || '-'}</TableCell>
                    </TableRow>

                    {/* === Contact Info === */}
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                      <TableCell>{selectedCompany.email || '-'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Phone</TableCell>
                      <TableCell>
                        {selectedCompany.countryCodePhoneNo ||
                          selectedCompany.countryCodePhoneNo ||
                          '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Website</TableCell>
                      <TableCell>{selectedCompany.website || '-'}</TableCell>
                    </TableRow>

                    {/* === Address === */}
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Flat / Premise
                      </TableCell>
                      <TableCell>
                        {`${selectedCompany.flat || ''} ${selectedCompany.premiseOrBuilding || ''}`.trim() ||
                          '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Road / Area
                      </TableCell>
                      <TableCell>
                        {`${selectedCompany.roadStreetLane || ''}, ${selectedCompany.areaLocation || ''}`.trim() ||
                          '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Town / City / District
                      </TableCell>
                      <TableCell>
                        {selectedCompany.townCityDistrict || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>State</TableCell>
                      <TableCell>{selectedCompany.state || '-'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Pincode</TableCell>
                      <TableCell>{selectedCompany.pincode || '-'}</TableCell>
                    </TableRow>

                    {/* === Registration & Legal Info === */}
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Registration Year
                      </TableCell>
                      <TableCell>
                        {selectedCompany.registrationYear || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Registration No
                      </TableCell>
                      <TableCell>
                        {selectedCompany.registrationNo || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Type of Company
                      </TableCell>
                      <TableCell>
                        {selectedCompany.typeOfCompany || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Branch / Division
                      </TableCell>
                      <TableCell>
                        {selectedCompany.branchOrDivision || '-'}
                      </TableCell>
                    </TableRow>

                    {/* === Plan Info === */}
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Plan</TableCell>
                      <TableCell>
                        {selectedCompany.plan?.planName ||
                          selectedCompany.plan ||
                          '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Plan Amount
                      </TableCell>
                      <TableCell>
                        {selectedCompany.plan?.amount || '-'}
                      </TableCell>
                    </TableRow>

                    {/* === PF & ESIC === */}
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>PF Number</TableCell>
                      <TableCell>{selectedCompany.pfNumber || '-'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        PF Coverage Date
                      </TableCell>
                      <TableCell>
                        {selectedCompany.pfCoverageDate || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        ESIC Number
                      </TableCell>
                      <TableCell>{selectedCompany.esicNumber || '-'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        ESIC Coverage Date
                      </TableCell>
                      <TableCell>
                        {selectedCompany.esicCoverageDate || '-'}
                      </TableCell>
                    </TableRow>

                    {/* === Contribution Details === */}
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Employer %</TableCell>
                      <TableCell>
                        {selectedCompany.emprPercentage || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Employee %</TableCell>
                      <TableCell>
                        {selectedCompany.emplPercentage || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        PF Salary Limit
                      </TableCell>
                      <TableCell>
                        {selectedCompany.pfSalaryLimit || '-'}
                      </TableCell>
                    </TableRow>

                    {/* === Authorized Person === */}
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Authorized Person Name
                      </TableCell>
                      <TableCell>
                        {selectedCompany.authorizedPersonName || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Designation
                      </TableCell>
                      <TableCell>
                        {selectedCompany.designation || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Date of Birth
                      </TableCell>
                      <TableCell>
                        {selectedCompany.dateOfBirth || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Sex</TableCell>
                      <TableCell>{selectedCompany.sex || '-'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Authorized Email
                      </TableCell>
                      <TableCell>
                        {selectedCompany.authPersonEmail || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Authorized Phone
                      </TableCell>
                      <TableCell>
                        {selectedCompany.authPersonCountryCodePhone || '-'}
                      </TableCell>
                    </TableRow>

                    {/* === Govt Identifiers === */}
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>GSTIN</TableCell>
                      <TableCell>{selectedCompany.gstin || '-'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>TDS Circle</TableCell>
                      <TableCell>{selectedCompany.tdsCircle || '-'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        LWF Reg Number
                      </TableCell>
                      <TableCell>
                        {selectedCompany.lwfRegNumber || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Labour Identification No
                      </TableCell>
                      <TableCell>
                        {selectedCompany.labourIdentificationNo || '-'}
                      </TableCell>
                    </TableRow>

                    {/* === Employer Info === */}
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Principle Employer Name
                      </TableCell>
                      <TableCell>
                        {selectedCompany.principleEmployerName || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Principle Employer Address
                      </TableCell>
                      <TableCell>
                        {selectedCompany.principleEmployerAddress || '-'}
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Logo</TableCell>
                      <TableCell>
                        {selectedCompany.logo ? (
                          <a
                            href={`${IMAGE_BASE_URL}${selectedCompany.logo.replace('public/', '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <img
                              src={`${IMAGE_BASE_URL}${selectedCompany.logo.replace('public/', '')}`}
                              alt="Logo"
                              style={{
                                maxWidth: '100px',
                                borderRadius: '6px',
                                cursor: 'pointer',
                              }}
                            />
                          </a>
                        ) : (
                          '-'
                        )}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </DialogContent>
        </Dialog>

        <Dialog
          open={openDeleteDialog}
          onClose={() => setOpenDeleteDialog(false)}
        >
          <DialogTitle>Confirm Delete</DialogTitle>

          <DialogContent>
            Are you sure you want to delete this company?
          </DialogContent>

          <DialogActions>
            <Button onClick={() => setOpenDeleteDialog(false)}>No</Button>
            <Button color="error" onClick={handleConfirmDelete}>
              Yes, Delete
            </Button>
          </DialogActions>
        </Dialog>

        <ToastContainer position="top-right" autoClose={3000} />
      </Box>
    );
  }

  return (
    <Box p={3} sx={{ mt: -4, mr: -4, ml: -4 }}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h4" fontWeight={600}>
          {editId ? 'Update Company' : 'Add Company'}
        </Typography>
        <Button variant="outlined" onClick={() => setView('list')}>
          View All Companies
        </Button>
      </Box>
      <Paper elevation={3} sx={{ p: 3 }}>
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

        <form
          onSubmit={(e) => {
            if (activeStep === steps.length - 1) {
              handleSubmit(e);
            } else {
              e.preventDefault(); // 👈 prevent default only for Next button
              handleNext();
            }
          }}
          noValidate
        >
          {activeStep === 0 && renderStep1()}
          {activeStep === 1 && renderStep2()}
          {activeStep === 2 && renderStep3()}

          <Box mt={3} display="flex" justifyContent="space-between">
            <Button
              disabled={activeStep === 0}
              variant="outlined"
              onClick={handleBack}
            >
              Back
            </Button>

            <Button variant="contained" color="primary" type="submit">
              {activeStep === steps.length - 1
                ? editId
                  ? 'Update Company'
                  : 'Submit'
                : 'Next'}
            </Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
};

export default CompanyManagement;
