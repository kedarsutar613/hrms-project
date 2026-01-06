import React, { useState } from 'react';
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

const steps = ['Company Details', 'Compliance & Documents', 'Authorized Person'];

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
  const {
    companyData,
    setCompanyData,
    editId,
    handleChange,
    handleSubmit,
    handleEdit,
    resetForm,
    deleteCompany,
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
    }));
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

  const renderCompanyBasics = () => (
    <Grid container spacing={2} rowSpacing={3}>
      <LabeledField label="Code">
        <TextField
          name="code"
          value={companyData.code}
          onChange={handleChange}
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
      <LabeledField label="Type of Company">
        <TextField
          select
          name="typeOfCompany"
          value={companyData.typeOfCompany}
          onChange={handleChange}
          sx={fieldSx()}
        >
          <MenuItem value="">Select</MenuItem>
          <MenuItem value="Proprietorship">Proprietorship</MenuItem>
          <MenuItem value="Partnership">Partnership</MenuItem>
          <MenuItem value="Private Limited">Private Limited</MenuItem>
          <MenuItem value="Public Limited">Public Limited</MenuItem>
          <MenuItem value="LLP">LLP</MenuItem>
        </TextField>
      </LabeledField>
      <LabeledField label="Registration Year">
        <TextField
          name="registrationYear"
          value={companyData.registrationYear}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Registration No">
        <TextField
          name="registrationNo"
          value={companyData.registrationNo}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Branch / Division">
        <TextField
          name="branchOrDivision"
          value={companyData.branchOrDivision}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
    </Grid>
  );

  const renderAddress = () => (
    <Grid container spacing={2} rowSpacing={3} sx={{ mt: 1 }}>
      <LabeledField label="Flat">
        <TextField
          name="flat"
          value={companyData.flat}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Premise / Building">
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
      </LabeledField>
      <LabeledField label="District">
        <TextField
          select
          name="townCityDistrict"
          value={companyData.townCityDistrict}
          onChange={handleChange}
          sx={fieldSx()}
        >
          {districts.length ? (
            districts.map((district) => (
              <MenuItem key={district} value={district}>
                {district}
              </MenuItem>
            ))
          ) : (
            <MenuItem disabled>Select a state first</MenuItem>
          )}
        </TextField>
      </LabeledField>
      <LabeledField label="State">
        <TextField
          select
          name="state"
          value={companyData.state}
          onChange={handleStateChange}
          sx={fieldSx()}
        >
          {states.length ? (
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
      <LabeledField label="Pincode">
        <TextField
          name="pincode"
          value={companyData.pincode}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
    </Grid>
  );

  const renderContact = () => (
    <Grid container spacing={2} rowSpacing={3} sx={{ mt: 1 }}>
      <LabeledField label="Country Code">
        <TextField
          select
          name="countryCode"
          value={companyData.countryCode}
          onChange={handleChange}
          sx={fieldSx()}
        >
          {countryCodes.map((code) => (
            <MenuItem key={code._id} value={code.dialCode}>
              +{code.dialCode}
            </MenuItem>
          ))}
        </TextField>
      </LabeledField>
      <LabeledField label="Phone">
        <TextField
          name="phone"
          value={companyData.phone}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Email">
        <TextField
          name="email"
          value={companyData.email}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Website">
        <TextField
          name="website"
          value={companyData.website}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Bank Name">
        <TextField
          name="bankName"
          value={companyData.bankName}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Account Number">
        <TextField
          name="accountNumber"
          value={companyData.accountNumber}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
    </Grid>
  );

  const renderTax = () => (
    <Grid container spacing={2} rowSpacing={3} sx={{ mt: 1 }}>
      <LabeledField label="PAN">
        <TextField
          name="pan"
          value={companyData.pan}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="TAN">
        <TextField
          name="tan"
          value={companyData.tan}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="GSTIN">
        <TextField
          name="gstin"
          value={companyData.gstin}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Type of Deductor">
        <TextField
          select
          name="typeOfDeductor"
          value={companyData.typeOfDeductor}
          onChange={handleChange}
          sx={fieldSx()}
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
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="AIN of PAO / TO / CDDO">
        <TextField
          name="ainOfPAO_TO_CDDO"
          value={companyData.ainOfPAO_TO_CDDO}
          onChange={handleChange}
          sx={fieldSx()}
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
      <Typography variant="h6" fontWeight={700}>
        Address
      </Typography>
      {renderAddress()}
      <Divider sx={{ my: 2 }} />
      <Typography variant="h6" fontWeight={700}>
        Contact & Banking
      </Typography>
      {renderContact()}
      <Divider sx={{ my: 2 }} />
      <Typography variant="h6" fontWeight={700}>
        Tax & Registration
      </Typography>
      {renderTax()}
      <Divider sx={{ my: 2 }} />
      <Grid container spacing={2} rowSpacing={3}>
        <LabeledField label="Plan">
          <TextField
            select
            name="plan"
            value={companyData.plan}
            onChange={handleChange}
            sx={fieldSx()}
          >
            <MenuItem value="">Select Plan</MenuItem>
            {plans.map((p) => (
              <MenuItem key={p._id} value={p._id}>
                {p.planName}
              </MenuItem>
            ))}
          </TextField>
        </LabeledField>
        <LabeledField label="Leave Setup Type">
          <TextField
            select
            name="leaveSetupType"
            value={companyData.leaveSetupType}
            onChange={handleChange}
            sx={fieldSx()}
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
        <LabeledField label="Principal Employer Name">
          <TextField
            name="principleEmployerName"
            value={companyData.principleEmployerName}
            onChange={handleChange}
            sx={fieldSx()}
          />
        </LabeledField>
        <LabeledField label="Principal Employer Address">
          <TextField
            name="principleEmployerAddress"
            value={companyData.principleEmployerAddress}
            onChange={handleChange}
            sx={{ ...fieldSx(), '& .MuiInputBase-root': { height: 'auto' } }}
            multiline
            minRows={3}
          />
        </LabeledField>
      </Grid>
    </Box>
  );

  const renderStep2 = () => (
    <Grid container spacing={2} rowSpacing={3}>
      <LabeledField label="Establishment Code">
        <TextField
          name="establishmentCode"
          value={companyData.establishmentCode}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Region Code">
        <TextField
          name="regionCode"
          value={companyData.regionCode}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Office Code">
        <TextField
          name="officeCode"
          value={companyData.officeCode}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Extension Code">
        <TextField
          name="extensionCode"
          value={companyData.extensionCode}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="EST ID">
        <TextField
          name="estId"
          value={companyData.estId}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="From Year">
        <TextField
          name="fromYear"
          value={companyData.fromYear}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="To Year">
        <TextField
          name="toYear"
          value={companyData.toYear}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="PF Number">
        <TextField
          name="pfNumber"
          value={companyData.pfNumber}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="PF Coverage Date">
        <TextField
          type="date"
          name="pfCoverageDate"
          value={companyData.pfCoverageDate}
          onChange={handleChange}
          sx={fieldSx()}
          InputLabelProps={{ shrink: true }}
        />
      </LabeledField>
      <LabeledField label="ESIC Number">
        <TextField
          name="esicNumber"
          value={companyData.esicNumber}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="ESIC Coverage Date">
        <TextField
          type="date"
          name="esicCoverageDate"
          value={companyData.esicCoverageDate}
          onChange={handleChange}
          sx={fieldSx()}
          InputLabelProps={{ shrink: true }}
        />
      </LabeledField>
      <LabeledField label="PT Reg Certificate Number">
        <TextField
          name="ptRegCertificateNumber"
          value={companyData.ptRegCertificateNumber}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="PT Enr Certificate Number">
        <TextField
          name="ptEnrCertificateNumber"
          value={companyData.ptEnrCertificateNumber}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="LWF Reg Number">
        <TextField
          name="lwfRegNumber"
          value={companyData.lwfRegNumber}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Labour Identification No">
        <TextField
          name="labourIdentificationNo"
          value={companyData.labourIdentificationNo}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="PF Contribution">
        <TextField
          name="pfContribution"
          value={companyData.pfContribution}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Employer %">
        <TextField
          type="number"
          name="emprPercentage"
          value={companyData.emprPercentage}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Employee %">
        <TextField
          type="number"
          name="emplPercentage"
          value={companyData.emplPercentage}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="A/C 2">
        <TextField
          name="account2"
          value={companyData.account2}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="A/C 21">
        <TextField
          name="account21"
          value={companyData.account21}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="A/C 22">
        <TextField
          name="account22"
          value={companyData.account22}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Salary Limit">
        <TextField
          type="number"
          name="salaryLimit"
          value={companyData.salaryLimit}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="PF Salary Limit">
        <TextField
          type="number"
          name="pfSalaryLimit"
          value={companyData.pfSalaryLimit}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Pension Salary Limit">
        <TextField
          type="number"
          name="pensionSalaryLimit"
          value={companyData.pensionSalaryLimit}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Retirement Age">
        <TextField
          type="number"
          name="retirementAge"
          value={companyData.retirementAge}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Group No">
        <TextField
          name="groupNo"
          value={companyData.groupNo}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Upload Document">
        <Button
          variant="outlined"
          component="label"
          sx={{ width: 240, height: 44 }}
        >
          Choose File
          <input
            type="file"
            hidden
            name="documentUpload"
            onChange={handleChange}
          />
        </Button>
        {companyData.documentUpload instanceof File && (
          <Typography variant="caption" display="block" mt={0.5}>
            {companyData.documentUpload.name}
          </Typography>
        )}
      </LabeledField>
    </Grid>
  );

  const renderStep3 = () => (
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
          name="designation"
          value={companyData.designation}
          onChange={handleChange}
          sx={fieldSx()}
        />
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
          value={companyData.sex}
          onChange={handleChange}
          sx={fieldSx()}
        >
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
      <LabeledField label="Authorized PAN">
        <TextField
          name="authPersonPAN"
          value={companyData.authPersonPAN}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Country Code (Authorized)">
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
      </LabeledField>
      <LabeledField label="Authorized Phone">
        <TextField
          name="authPersonPhone"
          value={companyData.authPersonPhone}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Flat">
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
      </LabeledField>
      <LabeledField label="State">
        <TextField
          name="authPersonState"
          value={companyData.authPersonState}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Pincode">
        <TextField
          name="authPersonPincode"
          value={companyData.authPersonPincode}
          onChange={handleChange}
          sx={fieldSx()}
        />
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
        />
        <ToastContainer position="top-right" autoClose={3000} />
      </>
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
        <Typography variant="h4" fontWeight={700}>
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

        <form onSubmit={handleFormSubmit} noValidate>
          {activeStep === 0 && renderStep1()}
          {activeStep === 1 && renderStep2()}
          {activeStep === 2 && renderStep3()}

          <Box mt={4} display="flex" justifyContent="space-between">
            <Button
              disabled={activeStep === 0}
              variant="outlined"
              onClick={handleBack}
            >
              Back
            </Button>

            <Box display="flex" gap={1}>
              {editId && (
                <Button variant="text" onClick={resetForm}>
                  Cancel Edit
                </Button>
              )}
              <Button
                variant="contained"
                color="primary"
                type="submit"
                disabled={loading.isSaving}
              >
                {activeStep === steps.length - 1
                  ? editId
                    ? 'Update Company'
                    : 'Submit'
                  : 'Next'}
              </Button>
            </Box>
          </Box>
        </form>
      </Paper>
      <ToastContainer position="top-right" autoClose={3000} />
    </Box>
  );
};

export default CompanyManagement;
