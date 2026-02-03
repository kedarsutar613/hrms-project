import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Grid,
  Paper,
  TextField,
  Typography
} from '@mui/material';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { ComplianceService } from '../../API/HR Services/Compliance.Service';
import { LocationService } from '../../API/SuperAdmin/Location.service';

import { MenuItem, Select } from '@mui/material';


// ---------------- SERVICE INSTANCE ----------------

const complianceService = new ComplianceService();


// ---------------- UI HELPERS ----------------

const labelSx = {
  fontWeight: 600,
  mb: 0.5,
  display: 'block'
};

const fieldSx = {
  width: '100%',
  '& .MuiInputBase-root': { height: 44 },
  '& .MuiOutlinedInput-input': { padding: '10px' },
};

const LabeledField = ({ label, children }) => (
  <Grid item xs={12} sm={6} md={4}>
    <Typography variant="body2" sx={labelSx}>
      {label}
    </Typography>
    {children}
  </Grid>
);


// ---------------- INITIAL STATE ----------------
const initialState = {
  state: "",
  office: "",

  establishmentCode: '',
  regionCode: '',
  officeCode: '',
  extensionCode: '',
  estId: '',
  pfNumber: '',
  pfCoverageDate: '',
  esicNumber: '',
  esicCoverageDate: '',
  ptRegCertificateNumber: '',
  ptEnrCertificateNumber: '',
  lwfRegNumber: '',
  labourIdentificationNo: '',
  pfContribution: '12.000',
  emprPercentage: '8.330',
  emplPercentage: '0.000',
  account2: '0.50',
  account21: '0.500',
  account22: '0.00',
  retirementAge: '58',
  pensionSalaryLimit: '1500',
  salaryLimit: '',
  groupNo: '',
  documentUpload: null
};



// ---------------- MAIN COMPONENT ----------------

const Compliance = () => {

  const [view, setView] = useState('form');
  const [formData, setFormData] = useState(initialState);
  const [editId, setEditId] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
   const [states, setStates] = useState([]);
   const [offices, setOffices] = useState([]);
const locationService = new LocationService();

  // ---------------- LOAD DATA ----------------

  useEffect(() => {
    fetchCompliance();
    fetchLocations();
  
  }, []);


const handleStateChange = (e) => {

  const selectedState = e.target.value;

  setFormData(prev => ({
    ...prev,
    state: selectedState,
    office: "",
    establishmentCode: "" // reset old code
  }));

  getofficeCode(selectedState);
};

useEffect(() => {

  if (formData.state && formData.office) {
    generateEstablishmentCode();
  }

}, [formData.state, formData.office]);

  const fetchCompliance = async () => {
    try {
      const res = await complianceService.getCompliance();
      console.log(res.data);
      setCompanies(res.data || []);
    } catch (err) {
      toast.error("Failed to load compliance");
    }
  };


  // ---------------- INPUT HANDLER ----------------

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };


  // ---------------- FILE HANDLER ----------------

  const handleFileChange = (e) => {

    const file = e.target.files[0];

    setFormData((prev) => ({
      ...prev,
      documentUpload: file
    }));

  };

const handleSubmit = async (e) => {
  e.preventDefault();

  // ✅ SAFE VALIDATION
  if (!formData.estId || String(formData.estId).trim() === '') {
    toast.error("EST ID is required");
    return;
  }

  try {
    setLoading(true);

    const submitData = new FormData();

    // ✅ ALWAYS APPEND EST ID FIRST (IMPORTANT)
    submitData.append("estId", String(formData.estId).trim());

    // ✅ Append remaining fields
    Object.entries(formData).forEach(([key, value]) => {

      if (key === "estId") return; // already added

      if (
        value !== null &&
        value !== undefined &&
        value !== ''
      ) {
        submitData.append(key, value);
      }
    });

    // ✅ DEBUG — confirm estId is sent
    console.log("FORM DATA SENT:");
    for (let pair of submitData.entries()) {
      console.log(pair[0], pair[1]);
    }

    if (editId) {
      await complianceService.updateCompliance(editId, submitData);
      toast.success("Compliance Updated");
    } else {
      await complianceService.addCompliance(submitData);
      toast.success("Compliance Created");
    }

    resetForm();
    fetchCompliance();

  } catch (err) {
    console.error(err);
    toast.error(err?.response?.data?.message || "Save failed");
  } finally {
    setLoading(false);
  }
};


  // ---------------- EDIT ----------------

  const handleEdit = (row) => {

    setFormData({
      ...row,
      documentUpload: null
    });

    setEditId(row._id);
    setView('form');

  };


  // ---------------- DELETE ----------------

  const deleteCompany = async (id) => {

    if (!window.confirm("Delete this record?")) return;

    try {

      await complianceService.deleteCompliance(id);
      toast.success("Deleted");
      fetchCompliance();

    } catch (err) {

      toast.error("Delete failed");

    }

  };


  // ---------------- STATUS TOGGLE ----------------
  const toggleCompanyStatus = async (row) => {

    try {

      const fd = new FormData();
      fd.append("isActive", !row.isActive);

      await complianceService.updateCompliance(row._id, fd);

      fetchCompliance();

    } catch {

      toast.error("Status update failed");

    }

  };


  // ---------------- RESET ----------------

  const resetForm = () => {

    setFormData(initialState);
    setEditId(null);

  };

  const fetchLocations = async () => {
    try {
      const response = await locationService.getStates();
      console.log('States fetched:', response?.data);
      setStates(response?.data || []);
    } catch (err) {
      console.error('Error fetching locations:', err.message);
    }
  };

const getofficeCode = async (stateName) => {

  try {

    const response = await locationService.getoffice(stateName);

    console.log("Office API Response:", response.data);

    // ✅ DIRECT ARRAY
    setOffices(response.data || []);

  } catch (err) {

    console.error("Error fetching offices:", err);

    setOffices([]); // safety fallback
  }
};


const generateEstablishmentCode = async () => {

  if (!formData.state || !formData.office) {
    toast.error("Please select State and Office");
    return;
  }

  try {

    const res = await locationService.geneartecode({
      state: formData.state,
      office: formData.office
    });

    console.log("Generate Response:", res);

    // ✅ SUPPORT ALL RESPONSE TYPES
    const generatedCode =
      res?.establishmentCode ||
      res?.data?.establishmentCode ||
      res?.data?.data?.establishmentCode;

    if (!generatedCode) {
      toast.error("Invalid server response");
      return;
    }

    setFormData(prev => ({
      ...prev,
      establishmentCode: generatedCode
    }));

    toast.success("Establishment Code Generated");

  } catch (err) {

    console.error(err);
    toast.error("Generation failed");

  }
};

const handleOfficeChange = (e) => {

  const selectedOffice = e.target.value;

  setFormData(prev => ({
    ...prev,
    office: selectedOffice,
    establishmentCode: ""
  }));
};

  // ---------------- FORM ----------------

  const renderComplianceForm = () => (

    <Grid container spacing={2} rowSpacing={3}>

      {/* BASIC DETAILS */}
      <LabeledField label="State">

<Select
  name="state"
  value={formData.state}
  onChange={handleStateChange}   // ✅ CORRECT
  displayEmpty
  fullWidth
  sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} 
>

    <MenuItem value="">
      Select State
    </MenuItem>

    {states.map((item) => (
      <MenuItem
        key={item.stateCode}
        value={item.stateName}
      >
        {item.stateName}
      </MenuItem>
    ))}

  </Select>

</LabeledField>
<LabeledField label="Office">

  <TextField
    select
    name="office"
    value={formData.office}
   onChange={handleOfficeChange}

    fullWidth
    disabled={!offices || offices.length === 0}
    sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} 
  >

    <MenuItem value="">Select Office</MenuItem>

    {offices?.map((item) => (
      <MenuItem key={item.officeCode} value={item.officeName}>
        {item.officeName}
      </MenuItem>
    ))}

  </TextField>

</LabeledField>



     <LabeledField label="Establishment Code">

  <TextField
    name="establishmentCode"
    value={formData.establishmentCode}
    sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} 
    InputProps={{
      readOnly: true
    }}
  />

</LabeledField>



      <LabeledField label="Region Code">
        <TextField name="regionCode" value={formData.regionCode} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField>

      <LabeledField label="Office Code">
        <TextField name="officeCode" value={formData.officeCode} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField>

      <LabeledField label="Extension Code">
        <TextField name="extensionCode" value={formData.extensionCode} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField>

      <LabeledField label="EST ID">
        <TextField name="estId" value={formData.estId} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField>


      {/* PF DETAILS */}

      <LabeledField label="PF Number">
        <TextField name="pfNumber" value={formData.pfNumber} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField>

      <LabeledField label="PF Coverage Date">
        <TextField type="date" name="pfCoverageDate" value={formData.pfCoverageDate} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField>


      {/* ESIC */}

      <LabeledField label="ESIC Number">
        <TextField name="esicNumber" value={formData.esicNumber} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField>

      <LabeledField label="ESIC Coverage Date">
        <TextField type="date" name="esicCoverageDate" value={formData.esicCoverageDate} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField>


      {/* PT */}

      <LabeledField label="PT Reg Certificate Number">
        <TextField name="ptRegCertificateNumber" value={formData.ptRegCertificateNumber} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField>

      <LabeledField label="PT Enr Certificate Number">
        <TextField name="ptEnrCertificateNumber" value={formData.ptEnrCertificateNumber} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField>


      {/* LWF */}

      <LabeledField label="LWF Reg Number">
        <TextField name="lwfRegNumber" value={formData.lwfRegNumber} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField>

      <LabeledField label="Labour Identification No">
        <TextField name="labourIdentificationNo" value={formData.labourIdentificationNo} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField>


      {/* CONTRIBUTION */}

      <LabeledField label="PF Contribution %">
        <TextField name="pfContribution" value={formData.pfContribution} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField>

      <LabeledField label="Employer %">
        <TextField name="emprPercentage" value={formData.emprPercentage} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField>

      <LabeledField label="Employee %">
        <TextField name="emplPercentage" value={formData.emplPercentage} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField>


      {/* ACCOUNTS */}

      <LabeledField label="Account 2">
        <TextField name="account2" value={formData.account2} onChange={handleChange} sx={fieldSx} />
      </LabeledField>

      <LabeledField label="Account 21">
        <TextField name="account21" value={formData.account21} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField>

      <LabeledField label="Account 22">
        <TextField name="account22" value={formData.account22} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField>


      {/* RETIREMENT */}

      <LabeledField label="Retirement Age">
        <TextField name="retirementAge" value={formData.retirementAge} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField>

      <LabeledField label="Pension Salary Limit">
        <TextField name="pensionSalaryLimit" value={formData.pensionSalaryLimit} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField>

      <LabeledField label="Employer PF Salary Limit">
        <TextField type="number" name="salaryLimit" value={formData.salaryLimit} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField>


      {/* GROUP */}

      <LabeledField label="Group No">
        <TextField name="groupNo" value={formData.groupNo} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField>


      {/* DOCUMENT */}

      <LabeledField label="Upload Document">

        <Button component="label" variant="outlined">
          Choose File
          <input type="file" hidden onChange={handleFileChange} />
        </Button>

        {formData.documentUpload && (
          <Typography variant="caption">{formData.documentUpload.name}</Typography>
        )}

      </LabeledField>

    </Grid>
  );

  // ---------------- LIST ----------------

  return (

    <Box sx={{
        p: 3,
        maxWidth: 1230,
        mx: 'auto',
        fontFamily: 'Montserrat, sans-serif',
        mt: -4,
        mr: -4,
        ml: -4,
      }}>

      <Box display="flex" justifyContent="space-between" mb={2}>
        <Typography variant="h4"           fontWeight="bold"
          sx={{ color: '#222', fontFamily: 'Montserrat' }}>
          {editId ? 'Update Compliance & Document' : 'Add Compliance & Document'}
        </Typography>

        <Button variant="outlined" onClick={() => setView('list')}>
          View All Compliances 
        </Button>
      </Box>

      <Paper sx={{ p: 3 }}>

        <form onSubmit={handleSubmit}>

          {renderComplianceForm()}

          <Box mt={3} display="flex" justifyContent="flex-end">

            <Button
              type="submit"
              variant="contained"
              disabled={loading}
            >
              {editId ? 'Update' : 'Save'}
            </Button>

          </Box>

        </form>

      </Paper>

      <ToastContainer />

    </Box>

  );

};

export default Compliance;
