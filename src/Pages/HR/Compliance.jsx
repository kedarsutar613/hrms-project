import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Grid,
  Paper,
  TextField,
  Typography,
  Stepper,
  Step,
  StepLabel,
  MenuItem,
  Select
} from '@mui/material';

import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { ComplianceService } from '../../API/HR Services/Compliance.Service';
import { LocationService } from '../../API/SuperAdmin/Location.service';

const complianceService = new ComplianceService();
const locationService = new LocationService();

const steps = ['PF', 'ESIC', 'PT', 'MLWF', 'Document'];

const labelSx = {
  fontWeight: 600,
  mb: 0.5,
  display: 'block'
};

const LabeledField = ({ label, children }) => (
  <Grid item xs={12} sm={6} md={4}>
    <Typography variant="body2" sx={labelSx}>
      {label}
    </Typography>
    {children}
  </Grid>
);

const initialState = {
  state: "",
  office: "",
  establishmentCode: '',

  pfContribution: '12.000',
  emprPercentage: '8.330',
  emplPercentage: '0.000',

  account2: "0.50",
  account21: "0.500",
  account22: "0.00",

  retirementAge: "58",
  pensionSalaryLimit: "15000",
  salaryLimit: "",
  groupNo: "",

  esicRegionCode: '',
  esicEmployerShare: '',
  esicEmployeeShare: '',
  subCodes: [''],

  documentUpload: null,
  estId: '',
  documents: {
  gst: null,
  shopAct: null,
  incorporation: null,
  companyPan: null,
  proprietorDoc: null
}

};

export default function Compliance() {

  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState(initialState);
  const [states, setStates] = useState([]);
  const [offices, setOffices] = useState([]);
  const [loading, setLoading] = useState(false);

  // ---------------- LOAD ----------------
  useEffect(() => {
    fetchStates();
  }, []);

  useEffect(() => {
    if (formData.state && formData.office) {
      generateEstablishmentCode();
    }
  }, [formData.state, formData.office]);

const fieldSx = {
  width: '100%',
  '& .MuiInputBase-root': { height: 44 },
  '& .MuiOutlinedInput-input': { padding: '10px' },
};
const handleSubCodeChange = (index, value) => {
  const updated = [...formData.subCodes];
  updated[index] = value;

  setFormData(prev => ({
    ...prev,
    subCodes: updated
  }));
};
const addSubCode = () => {
  setFormData(prev => ({
    ...prev,
    subCodes: [...prev.subCodes, ""]
  }));
};

const removeSubCode = (index) => {
  const updated = formData.subCodes.filter((_, i) => i !== index);

  setFormData(prev => ({
    ...prev,
    subCodes: updated
  }));
};

  const fetchStates = async () => {
    try {
      const res = await locationService.getStates();
      setStates(res?.data || []);
    } catch {
      toast.error("Failed to load states");
    }
  };

  const getOffices = async (state) => {
    try {
      const res = await locationService.getoffice(state);
      setOffices(res?.data || []);
    } catch {
      setOffices([]);
    }
  };

  const generateEstablishmentCode = async () => {
    try {
      const res = await locationService.geneartecode({
        state: formData.state,
        office: formData.office
      });

      const code =
        res?.establishmentCode ||
        res?.data?.establishmentCode ||
        res?.data?.data?.establishmentCode;

      setFormData(prev => ({
        ...prev,
        establishmentCode: code || ''
      }));

    } catch {
      toast.error("Code generation failed");
    }
  };

const handleDocumentChange = (docType, file) => {
  setFormData(prev => ({
    ...prev,
    documents: {
      ...prev.documents,
      [docType]: file
    }
  }));
};
const documentList = [
  { key: "gst", label: "GST Certificate" },
  { key: "shopAct", label: "Shop Act License" },
  { key: "incorporation", label: "Incorporation Certificate" },
  { key: "companyPan", label: "Company PAN Card" },
  { key: "proprietorDoc", label: "Proprietor Document" }
];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(p => ({ ...p, [name]: value }));
  };

  const handleStateChange = (e) => {
    const state = e.target.value;

    setFormData(p => ({
      ...p,
      state,
      office: '',
      establishmentCode: ''
    }));

    getOffices(state);
  };

  const handleOfficeChange = (e) => {
    const office = e.target.value;

    setFormData(p => ({
      ...p,
      office,
      establishmentCode: ''
    }));
  };

  // ---------------- STEPPER NAV ----------------

  const handleNext = () => setActiveStep(p => p + 1);
  const handleBack = () => setActiveStep(p => p - 1);

  // ---------------- SUBMIT ----------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.estId) {
      toast.error("EST ID Required");
      return;
    }

    try {
      setLoading(true);

      const fd = new FormData();

      Object.entries(formData).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) {
          fd.append(k, v);
        }
      });

      await complianceService.addCompliance(fd);

      toast.success("Saved Successfully");
      setFormData(initialState);
      setActiveStep(0);

    } catch {
      toast.error("Save Failed");
    } finally {
      setLoading(false);
    }
  };

  // ---------------- STEP CONTENT ----------------

 const renderPFStep = () => (
 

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




      {/* PF DETAILS */}


      {/* <LabeledField label="PF Coverage Date">
        <TextField type="date" name="pfCoverageDate" value={formData.pfCoverageDate} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField> */}


      {/* ESIC */}
      {/* 
      <LabeledField label="ESIC Number">
        <TextField name="esicNumber" value={formData.esicNumber} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField> */}


      {/* PT */}




      {/* LWF */}


      {/* <LabeledField label="Labour Identification No">
        <TextField name="labourIdentificationNo" value={formData.labourIdentificationNo} onChange={handleChange} sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} />
      </LabeledField> */}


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



    </Grid>
  );
const renderESICStep = () => (
  <Grid container spacing={2} rowSpacing={3}>

    {/* State */}
    <LabeledField label="State">
      <Select
        name="state"
        value={formData.state}
        onChange={handleStateChange}
   
       sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} 
        
      >
        <MenuItem value="">Select State</MenuItem>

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

    {/* Region Code */}
    <LabeledField label="Region Code">
      <TextField
        name="esicRegionCode"
        value={formData.esicRegionCode}
        onChange={handleChange}
        fullWidth
        sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} 
      />
    </LabeledField>

    {/* Employer Share */}
    <LabeledField label="Employer Share %">
      <TextField
        name="esicEmployerShare"
        value={formData.esicEmployerShare}
        onChange={handleChange}
        fullWidth
        sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} 
      />
    </LabeledField>

    {/* Employee Share */}
    <LabeledField label="Employee Share %">
      <TextField
        name="esicEmployeeShare"
        value={formData.esicEmployeeShare}
        onChange={handleChange}
        fullWidth
        sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} 
      />
    </LabeledField>

    {/* SUB CODE DYNAMIC */}
    <Grid item xs={12}>
      <Typography fontWeight={600}>Sub Codes</Typography>

      {formData.subCodes.map((code, index) => (
        <Box key={index} display="flex" gap={2} mb={1}>

          <TextField
            fullWidth
            label={`Sub Code ${index + 1}`}
            value={code}
            onChange={(e) =>
              handleSubCodeChange(index, e.target.value)
            }
            sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} 
          />

          {/* Add Button */}
          {index === formData.subCodes.length - 1 && (
            <Button
  type="button"
  variant="contained"
  onClick={addSubCode}
>
  +
</Button>

          )}

          {/* Remove Button */}
          {formData.subCodes.length > 1 && (
           <Button
  type="button"
  color="error"
  onClick={() => removeSubCode(index)}
>
  -
</Button>

          )}

        </Box>
      ))}
    </Grid>

  </Grid>
);

const renderPTStep = () => (
  <Typography variant="h6">
    PT Step Content (Coming Soon)
  </Typography>
);

const renderMLWFStep = () => (
  <Typography variant="h6">
    MLWF Step Content (Coming Soon)
  </Typography>
);

const renderDocumentStep = () => (
  <Grid container spacing={2}>

    {documentList.map((doc) => (
      <Grid item xs={12} md={6} key={doc.key}>

        <Typography fontWeight={600} mb={1}>
          {doc.label}
        </Typography>

        <TextField
          type="file"
          fullWidth
          InputLabelProps={{ shrink: true }}
          onChange={(e) =>
            handleDocumentChange(doc.key, e.target.files[0])
          }
          sx={{
          '& .MuiOutlinedInput-input': {
            fontFamily: 'Montserrat',
            py: 1,
          },
        }} 
        />

        {/* Show Selected File Name */}
        {formData.documents?.[doc.key] && (
          <Typography variant="caption" color="green">
            {formData.documents[doc.key].name}
          </Typography>
        )}

      </Grid>
    ))}

  </Grid>
);

 const renderStepContent = () => {
  switch (activeStep) {
    case 0:
      return renderPFStep();
    case 1:
      return renderESICStep(); // Placeholder for ESIC step
    case 2:
      return renderPTStep(); // Placeholder for PT step
    case 3:
      return renderMLWFStep(); // Placeholder for MLWF step>;
    case 4:
      return renderDocumentStep(); // Placeholder for Document step
    default:
      return null;
  }
};


  // ---------------- UI ----------------

  return (
    <Box  sx={{ p: 3, maxWidth: 1200, mx: 'auto', mt: -4, mr: -4, ml: -4 }}>

      <Typography variant="h4" mb={3} fontWeight="bold">
        Add Compliance
      </Typography>

      <Paper elevation={3} sx={{ p: 3, borderRadius: 1,mt: -2

       }}>

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map(label => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        <form onSubmit={handleSubmit}>

          {renderStepContent()}

          <Box mt={4} display="flex" justifyContent="space-between">

            <Button
              disabled={activeStep === 0}
              onClick={handleBack}
            >
              Back
            </Button>

            {activeStep === steps.length - 1 ? (
              <Button
                type="submit"
                variant="contained"
                disabled={loading}
              >
                Save
              </Button>
            ) : (
              <Button
                variant="contained"
                onClick={handleNext}
              >
                Next
  
              </Button>
            )}

          </Box>

        </form>

      </Paper>

      <ToastContainer />

    </Box>
  );
}
