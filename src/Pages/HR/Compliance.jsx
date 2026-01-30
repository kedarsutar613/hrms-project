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

import CompanyList from '../../components/SuperAdmin/CompanyList';
import { ComplianceService } from '../../API/HR Services/Compliance.Service';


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


  // ---------------- LOAD DATA ----------------

  useEffect(() => {
    fetchCompliance();
  }, []);


  const fetchCompliance = async () => {
    try {
      const res = await complianceService.getCompliance();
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


  // ---------------- SUBMIT ----------------

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      setLoading(true);

      const submitData = new FormData();

      Object.entries(formData).forEach(([key, value]) => {

        if (key === 'documentUpload') {

          if (value) submitData.append(key, value);

        } else {

          submitData.append(key, value ?? '');

        }

      });

      if (editId) {

        await complianceService.updateCompliance(editId, submitData);
        toast.success("Compliance Updated");

      } else {

        await complianceService.addCompliance(submitData);
        toast.success("Compliance Created");

      }

      resetForm();
      fetchCompliance();
      setView('list');

    } catch (err) {

      toast.error(err.message || "Save failed");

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


  // ---------------- FORM ----------------

  const renderComplianceForm = () => (

    <Grid container spacing={2} rowSpacing={3}>

      {/* BASIC DETAILS */}

      <LabeledField label="Establishment Code">
        <TextField name="establishmentCode" value={formData.establishmentCode} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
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

  if (view === 'list') {
    return (
      <>
        <CompanyList
          companies={companies}
          onAddNew={() => setView('form')}
          onEdit={handleEdit}
          onDelete={(row) => deleteCompany(row._id)}
          onToggleStatus={toggleCompanyStatus}
        />

        <ToastContainer />
      </>
    );
  }


  // ---------------- UI ----------------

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
