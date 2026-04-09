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
  Select, Dialog, DialogTitle, DialogContent, DialogActions, IconButton
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { DataGrid } from "@mui/x-data-grid";
import CloseIcon from "@mui/icons-material/Close";


import { ComplianceService } from '../../API/HR Services/Compliance.Service';
import { LocationService } from '../../API/SuperAdmin/Location.service';
import InputAdornment from '@mui/material/InputAdornment';
import CommonPageLayout from "../HR/CommonPageLayout";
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
  esicEmployerShare: '0.75',
  esicEmployeeShare: '3.25',

  subCodes: [''],

  documentUpload: null,
  estId: '',
  documents: {
    gst: null,
    shopAct: null,
    incorporation: null,
    companyPan: null,
    proprietorDoc: null

  },
  ptSlabs: [

    // MALE
    {
      gender: "Male",
      description: "Less than Rs. 5,000",
      from: 0,
      to: 6000,
      febAmount: 0,
      marchToJanAmount: 0
    },
    {
      gender: "Male",
      description: "Exceeds Rs. 5,000 but do not exceeds Rs. 10,000",
      from: 6001,
      to: 10000,
      febAmount: 300,
      marchToJanAmount: 175
    },
    {
      gender: "Male",
      description: "Exceeds Rs. 10,000",
      from: 10001,
      to: 999999,
      febAmount: 300,
      marchToJanAmount: 200
    },

    // FEMALE
    {
      gender: "Female",
      description: "Less than Rs. 5,000",
      from: 0,
      to: 6000,
      febAmount: 0,
      marchToJanAmount: 0
    },
    {
      gender: "Female",
      description: "Exceeds Rs. 5,000 but do not exceeds Rs. 10,000",
      from: 6001,
      to: 10000,
      febAmount: 300,
      marchToJanAmount: 175
    },
    {
      gender: "Female",
      description: "Exceeds Rs. 10,000",
      from: 10001,
      to: 999999,
      febAmount: 300,
      marchToJanAmount: 200
    }

  ]
  ,
  ptState: "",

  ptRegNo: "",
  mlwfTotalActiveEmployees: "",
  mlwfEmployerContribution: "",
  mlwfEmployeeContribution: "",
  mlwfDecemberActiveEmployees: "",


};

export default function Compliance() {

  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState(initialState);
  const [states, setStates] = useState([]);
  const [offices, setOffices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openListModal, setOpenListModal] = useState(false);
  const [openViewModal, setOpenViewModal] = useState(false);
const [viewMode, setViewMode] = useState("form"); 
  const [gridData, setGridData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
const [showGrid, setShowGrid] = useState(false);
const [editId, setEditId] = useState(null);  
// "form" | "grid"

  useEffect(() => {
    fetchStates();
    fetchSubmittedTasks();
  }, []);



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
  const handlePTChange = (index, field, value) => {
    const updated = [...formData.ptSlabs];
    updated[index][field] = value;

    setFormData(prev => ({
      ...prev,
      ptSlabs: updated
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
const getFileUrl = (path) => {
  if (!path) return "";

  const baseUrl = import.meta.env.VITE_API_BASE_URL
    ?.replace("/api/v1", "");   // remove api part if exists

  return `${baseUrl}/${encodeURI(path)}`;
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

    setFormData(prev => ({
      ...prev,
      state,
      office: '',
      establishmentCode: ''
    }));

    getOffices(state);
  };


  // ---------------- STEPPER NAV ----------------

  const handleNext = () => setActiveStep(p => p + 1);
  const handleBack = () => setActiveStep(p => p - 1);

const handleSubmit = async () => {
  try {
    setLoading(true);

    const form = new FormData();

    Object.keys(formData).forEach(key => {

      if (key === "documents") {
        Object.keys(formData.documents || {}).forEach(docKey => {
          const file = formData.documents[docKey];

          if (file instanceof File) {
            form.append(docKey, file);
          }
        });
      }

      else if (key === "ptSlabs" || key === "subCodes") {
        form.append(key, JSON.stringify(formData[key] || []));
      }

      else {
        if (formData[key] !== null && formData[key] !== undefined) {
          form.append(key, formData[key]);
        }
      }

    });

    if (editId) {
      await complianceService.updateCompliance(editId, form);
      toast.success("Updated Successfully");
    } else {
      await complianceService.addCompliance(form);
      toast.success("Saved Successfully");
    }

    setEditId(null);
    setFormData(initialState);
    fetchSubmittedTasks();

  } catch (err) {
    toast.error("Save Failed");
  } finally {
    setLoading(false);
  }
};


const handleView = (row) => {
  setSelectedRow(row);
  setOpenViewModal(true);
};

  const handleDelete = async (id) => {
    try {
      await complianceService.deleteCompliance(id);
      
      toast.success("Deleted");
      fetchSubmittedTasks();
    } catch {
      toast.error("Delete Failed");
    }
  };
 const handleEdit = (row) => {

  setEditId(row._id);

  setFormData({
    ...initialState,

    // BASIC
    state: row.state || "",
    office: row.office || "",
    establishmentCode: row.establishmentCode || "",

    // PF
    pfContribution: row.pfContribution || "",
    emprPercentage: row.emprPercentage || "",
    emplPercentage: row.emplPercentage || "",
    account2: row.account2 || "",
    account21: row.account21 || "",
    account22: row.account22 || "",
    retirementAge: row.retirementAge || "",
    pensionSalaryLimit: row.pensionSalaryLimit || "",
    salaryLimit: row.salaryLimit || "",
    groupNo: row.groupNo || "",

    // ESIC
    esicRegionCode: row.esicRegionCode || "",
    esicEmployerShare: row.esicEmployerShare || "",
    esicEmployeeShare: row.esicEmployeeShare || "",

    subCodes: row.subCodes?.length
      ? row.subCodes
      : [""],

    // PT
    ptState: row.ptState || "",
    ptRegNo: row.ptRegNo || "",

    ptSlabs: row.ptSlabs?.length
      ? row.ptSlabs
      : initialState.ptSlabs,

    // MLWF
    mlwfTotalActiveEmployees: row.mlwfTotalActiveEmployees || "",
    mlwfEmployerContribution: row.mlwfEmployerContribution || "",
    mlwfEmployeeContribution: row.mlwfEmployeeContribution || "",
    mlwfDecemberActiveEmployees: row.mlwfDecemberActiveEmployees || "",

    // DOCUMENTS (Important → keep paths)
    documents: {
      gst: row.documents?.gst || null,
      shopAct: row.documents?.shopAct || null,
      incorporation: row.documents?.incorporation || null,
      companyPan: row.documents?.companyPan || null,
      proprietorDoc: row.documents?.proprietorDoc || null
    }
  });

  setViewMode("form"); // ⭐ Go back to form
  setActiveStep(0);    // ⭐ Start stepper from first step
};



const fetchSubmittedTasks = async () => {
  try {
    const res = await complianceService.getCompliance();

    console.log("FETCHED COMPLIANCE:", res);

    const data = res?.data?.data || res?.data || [];

    setGridData(data);

    // ✅ AUTO FILL FIRST RECORD IN FORM
    if (data.length > 0) {
      const row = data[0];

      setEditId(row._id); // optional (for update mode)

      setFormData({
        ...initialState,

        // BASIC
        state: row.state || "",
        office: row.office || "",
        establishmentCode: row.establishmentCode || "",

        // PF
        pfContribution: row.pfContribution || "",
        emprPercentage: row.emprPercentage || "",
        emplPercentage: row.emplPercentage || "",
        account2: row.account2 || "",
        account21: row.account21 || "",
        account22: row.account22 || "",
        retirementAge: row.retirementAge || "",
        pensionSalaryLimit: row.pensionSalaryLimit || "",
        salaryLimit: row.salaryLimit || "",
        groupNo: row.groupNo || "",

        // ESIC
        esicRegionCode: row.esicRegionCode || "",
        esicEmployerShare: row.esicEmployerShare || "",
        esicEmployeeShare: row.esicEmployeeShare || "",

        subCodes: row.subCodes?.length
          ? row.subCodes
          : [""],

        // PT
        ptState: row.ptState || "",
        ptRegNo: row.ptRegNo || "",

        ptSlabs: row.ptSlabs?.length
          ? row.ptSlabs
          : initialState.ptSlabs,

        // MLWF
        mlwfTotalActiveEmployees: row.mlwfTotalActiveEmployees || "",
        mlwfEmployerContribution: row.mlwfEmployerContribution || "",
        mlwfEmployeeContribution: row.mlwfEmployeeContribution || "",
        mlwfDecemberActiveEmployees: row.mlwfDecemberActiveEmployees || "",

        // DOCUMENTS
        documents: {
          gst: row.documents?.gst || null,
          shopAct: row.documents?.shopAct || null,
          incorporation: row.documents?.incorporation || null,
          companyPan: row.documents?.companyPan || null,
          proprietorDoc: row.documents?.proprietorDoc || null,
        },
      });
    }

  } catch (err) {
    toast.error("Failed to fetch data");
  }
};


const columns = [

  {
    field: "pfContribution",
    headerName: "PF %",
    width: 120,
    align: "center",
    headerAlign: "center"
  },

  {
    field: "esicRegionCode",
    headerName: "ESIC Region",
    width: 150,
    align: "center",
    headerAlign: "center"
  },

  {
    field: "emprPercentage",
    headerName: "Employer %",
    width: 140,
    align: "center",
    headerAlign: "center"
  },

  {
    field: "emplPercentage",
    headerName: "Employee %",
    width: 140,
    align: "center",
    headerAlign: "center"
  },

  {
    field: "esicEmployerShare",
    headerName: "ESIC Employer %",
    width: 160,
    align: "center",
    headerAlign: "center"
  },

  // ⭐ ACTION COLUMN
  {
    field: "actions",
    headerName: "Actions",
    width: 240,
    align: "center",
    headerAlign: "center",

    renderCell: (params) => (
      <Box display="flex" gap={1}>
       
  <IconButton
                      onClick={() => handleView(params.row)}
                      color="info"
                      sx={{
                        border: '1px solid ',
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
                              onClick={() => handleDelete(params.row._id)}
                              color="error"
                              sx={{
                                border: '1px solid ',
                                padding: '4px',
                                borderRadius: '8px',
                              }}
                            >
                              <DeleteIcon />
                            </IconButton>
      </Box>
    )
  }
];


  const renderPFStep = () => (


    <Grid container spacing={2} rowSpacing={3}>

      {/* BASIC DETAILS */}
      {/* <LabeledField label="State">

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
 */}
<LabeledField label="Establishment Code">
  <TextField
    name="establishmentCode"
    value={formData.establishmentCode || ""}
    onChange={(e) => {
      let value = e.target.value.toUpperCase();

      // allow only A-Z + numbers
      if (/^[A-Z0-9]*$/.test(value)) {
        setFormData((prev) => ({
          ...prev,
          establishmentCode: value,
        }));
      }
    }}
    fullWidth
    error={
      formData.establishmentCode &&
      !/^[A-Z0-9]{5,15}$/.test(formData.establishmentCode)
    }
    helperText={
      formData.establishmentCode &&
      !/^[A-Z0-9]{5,15}$/.test(formData.establishmentCode)
        ? "Only A-Z & 0-9 (5–15 characters)"
        : ""
    }
    inputProps={{ maxLength: 15 }}
    sx={{
      '& .MuiOutlinedInput-input': {
        fontFamily: 'Montserrat',
        py: 1,
        color: '#000',
        WebkitTextFillColor: '#000',
      },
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

      <LabeledField label="Employer Share %">
        <TextField
          type="number"
          inputProps={{ step: "0.01" }}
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


      <LabeledField label="Employee Share %">
        <TextField
          type="number"
          inputProps={{ step: "0.01" }}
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
    <Grid container spacing={2}>

      <LabeledField label="State">
        <Select
          name="ptState"
          value={formData.ptState}
          onChange={handleChange}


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
      <Grid item xs={12}>
        <Box
          display="grid"
          gridTemplateColumns="1fr 2fr 1fr 1fr 1fr 1fr"
          fontWeight={700}
          mb={1}
        >
          <Typography>Gender</Typography>
          <Typography>Description</Typography>
          <Typography>From</Typography>
          <Typography>To</Typography>

          <Typography>March - Jan Amount</Typography>
          <Typography>Feb Amount</Typography>
        </Box>

        {/* ROWS */}
        {formData.ptSlabs?.map((row, index) => (

          <Box
            key={index}
            display="grid"
            gridTemplateColumns="1fr 2fr 1fr 1fr 1fr 1fr"
            gap={2}
            mb={1}
          >

            {/* Gender */}
            <TextField
              value={row.gender}
              size="small"
              InputProps={{ readOnly: true }}
            />

            {/* Description */}
            <TextField
              value={row.description}
              onChange={(e) =>
                handlePTChange(index, "description", e.target.value)
              }
              size="small"
            />

            {/* From */}
            <TextField
              type="number"
              value={row.from}
              size="small"
             onChange={(e) =>
  handlePTChange(index, "from", e.target.value)
}

            />

            {/* To */}
            <TextField
              type="number"
              value={row.to}
              size="small"
            onChange={(e) =>
  handlePTChange(index, "to", e.target.value)
}

            />

            {/* FEB AMOUNT */}
            <TextField
              type="number"
              value={row.febAmount}
              onChange={(e) =>
                handlePTChange(index, "febAmount", e.target.value)
              }
              size="small"
            />

            {/* MARCH TO JAN */}
            <TextField
              type="number"
              value={row.marchToJanAmount}
              onChange={(e) =>
                handlePTChange(index, "marchToJanAmount", e.target.value)
              }
              size="small"
            />

          </Box>

        ))}
      </Grid>

      {/* PT REG NO */}
      <Grid item xs={12} md={6}>
        <Typography fontWeight={600} mb={1}>
          PT Reg No
        </Typography>

        <TextField
          fullWidth
          value={formData.ptRegNo}
          onChange={(e) =>
            setFormData(prev => ({
              ...prev,
              ptRegNo: e.target.value
            }))
          }
        />
      </Grid>

    </Grid>
  );



  const renderMLWFStep = () => (
    <Grid container spacing={2} rowSpacing={3}>

      {/* TOTAL ACTIVE EMPLOYEES */}
      <LabeledField label="Total Active Employees">
        <TextField
          type="number"
          name="mlwfTotalActiveEmployees"
          value={formData.mlwfTotalActiveEmployees}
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

      <LabeledField label="Employer Contribution">
        <TextField
          type="number"
          name="mlwfEmployerContribution"
          value={formData.mlwfEmployerContribution}
          onChange={handleChange}
          fullWidth
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                ₹
              </InputAdornment>
            )
          }}
          sx={{
            '& .MuiOutlinedInput-input': {
              fontFamily: 'Montserrat',
              py: 1,
            },
          }}
        />
      </LabeledField>


      {/* EMPLOYEE CONTRIBUTION */}
      <LabeledField label="Employee Contribution">
        <TextField
          type="number"
          name="mlwfEmployeeContribution"
          value={formData.mlwfEmployeeContribution}
          onChange={handleChange}
          fullWidth
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                ₹
              </InputAdornment>
            )
          }}
          sx={{
            '& .MuiOutlinedInput-input': {
              fontFamily: 'Montserrat',
              py: 1,
            },
          }}
        />
      </LabeledField>

      {/* DECEMBER ACTIVE EMPLOYEES */}
      <LabeledField label="Total Active Employees (December)">
        <TextField
          type="number"
          name="mlwfDecemberActiveEmployees"
          value={formData.mlwfDecemberActiveEmployees}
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

    </Grid>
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
  <CommonPageLayout title={editId ? " Compliance" : " Compliance"}>

  {/* HEADER */}
  {/* <Box display="flex" justifyContent="space-between" mb={2} mt={-2} ml={-1}>
    <Typography variant="h4" fontWeight="bold" ml={2}>
      Compliance
    </Typography> */}
{/* 
    {viewMode === "form" && (
      <Button
        variant="outlined"
        onClick={async () => {
          await fetchSubmittedTasks();
          setViewMode("grid");
        }}
      >
        View Compliance
      </Button>
    )} */}

    {/* {viewMode === "grid" && (
      <Button
        variant="contained"
        onClick={() => setViewMode("form")}
      >
        Add Compliance
      </Button>
    )} */}

  {/* </Box> */}


  {viewMode === "form" && (
  <Box
  sx={{
    p: { xs: 2, sm: 3 }, // ✅ responsive padding
    borderRadius: 2,
    backgroundColor: "#fff" // optional clean background
  }}
>
  {/* STEPPER */}
  <Stepper
    activeStep={activeStep}
    sx={{
      mb: 3, mt: -3,
      flexWrap: "wrap" // ✅ mobile friendly
    }}
  >
    {steps.map((label, index) => (
      <Step key={label} onClick={() => setActiveStep(index)}>
        <StepLabel sx={{ cursor: "pointer" }}>
          {label}
        </StepLabel>
      </Step>
    ))}
  </Stepper>

  {/* CONTENT */}
  {renderStepContent()}

  {/* BUTTONS */}
  <Box
    mt={3}
    display="flex"
    flexDirection={{ xs: "column", sm: "row" }}
    gap={2}
    justifyContent="space-between"
  >
    <Button
      disabled={activeStep === 0}
      onClick={handleBack}
      variant="outlined"
      fullWidth={{ xs: true, sm: false }}
    >
      Back
    </Button>

    {activeStep === steps.length - 1 ? (
      <Button
        variant="contained"
        onClick={handleSubmit}
        fullWidth={{ xs: true, sm: false }}
      >
        Save
      </Button>
    ) : (
      <Button
        variant="contained"
        onClick={handleNext}
        fullWidth={{ xs: true, sm: false }}
      >
        Next
      </Button>
    )}
  </Box>
</Box>
  )}

  {/* ---------------- GRID VIEW ---------------- */}
  {viewMode === "grid" && (
    <Paper sx={{ p: 3 }}>

      <Typography variant="h6" mb={2}>
        Compliance List
      </Typography>

      <Box sx={{ height: 500 }}>
       <DataGrid
  rows={gridData || []}
  columns={columns}
  getRowId={(row) => row._id}
  pageSize={10}
  rowsPerPageOptions={[10, 20, 50]}
/>

      </Box>

    </Paper>
  )}

  <ToastContainer />
  
<Dialog
  open={openViewModal}
  onClose={() => setOpenViewModal(false)}
  maxWidth="sm"
  fullWidth
>
  <DialogTitle>Compliance Details</DialogTitle>

 <DialogContent dividers>
  {selectedRow && (
    <Box display="flex" flexDirection="column" gap={1.5}>

      {/* ===== BASIC DETAILS ===== */}
      <Typography variant="h6">Basic Details</Typography>

      {[
        ["State", selectedRow.state],
        ["Office", selectedRow.office],
        ["Establishment Code", selectedRow.establishmentCode],
        ["Group No", selectedRow.groupNo],
        ["Retirement Age", selectedRow.retirementAge],
        ["Salary Limit", selectedRow.salaryLimit],
      ].map(([label, value]) => (
        <Box key={label} display="flex" justifyContent="space-between">
          <Typography fontWeight={600}>{label}</Typography>
          <Typography>{value || "-"}</Typography>
        </Box>
      ))}

      {/* ===== PF DETAILS ===== */}
      <Typography variant="h6" mt={2}>PF Details</Typography>

      {[
        ["PF Contribution", selectedRow.pfContribution],
        ["Employer %", selectedRow.emprPercentage],
        ["Employee %", selectedRow.emplPercentage],
        ["Pension Salary Limit", selectedRow.pensionSalaryLimit],
        ["Account 2", selectedRow.account2],
        ["Account 21", selectedRow.account21],
        ["Account 22", selectedRow.account22],
      ].map(([label, value]) => (
        <Box key={label} display="flex" justifyContent="space-between">
          <Typography fontWeight={600}>{label}</Typography>
          <Typography>{value || "-"}</Typography>
        </Box>
      ))}

      {/* ===== ESIC DETAILS ===== */}
      <Typography variant="h6" mt={2}>ESIC Details</Typography>

      {[
        ["ESIC Region", selectedRow.esicRegionCode],
        ["Employee Share", selectedRow.esicEmployeeShare],
        ["Employer Share", selectedRow.esicEmployerShare],
      ].map(([label, value]) => (
        <Box key={label} display="flex" justifyContent="space-between">
          <Typography fontWeight={600}>{label}</Typography>
          <Typography>{value || "-"}</Typography>
        </Box>
      ))}

      {/* ===== MLWF DETAILS ===== */}
      <Typography variant="h6" mt={2}>MLWF Details</Typography>

      {[
        ["Total Active Employees", selectedRow.mlwfTotalActiveEmployees],
        ["December Active Employees", selectedRow.mlwfDecemberActiveEmployees],
        ["Employee Contribution", selectedRow.mlwfEmployeeContribution],
        ["Employer Contribution", selectedRow.mlwfEmployerContribution],
      ].map(([label, value]) => (
        <Box key={label} display="flex" justifyContent="space-between">
          <Typography fontWeight={600}>{label}</Typography>
          <Typography>{value ?? "-"}</Typography>
        </Box>
      ))}

      {/* ===== PT DETAILS ===== */}
      <Typography variant="h6" mt={2}>Professional Tax</Typography>

      <Box display="flex" justifyContent="space-between">
        <Typography fontWeight={600}>PT State</Typography>
        <Typography>{selectedRow.ptState || "-"}</Typography>
      </Box>

      <Box display="flex" justifyContent="space-between">
        <Typography fontWeight={600}>PT Reg No</Typography>
        <Typography>{selectedRow.ptRegNo || "-"}</Typography>
      </Box>

      {/* PT SLABS */}
      {selectedRow.ptSlabs?.length > 0 && (
        <>
          <Typography fontWeight={600} mt={1}>
            PT Slabs
          </Typography>

          <Box
            sx={{
              border: "1px solid #eee",
              borderRadius: 1,
              overflow: "hidden",
            }}
          >
            {selectedRow.ptSlabs.map((slab, i) => (
              <Box
                key={i}
                display="grid"
                gridTemplateColumns="1fr 2fr 1fr 1fr 1fr"
                gap={1}
                p={1}
                sx={{ borderBottom: "1px solid #eee" }}
              >
                <Typography>{slab.gender}</Typography>
                <Typography>{slab.description}</Typography>
                <Typography>{slab.from}</Typography>
                <Typography>{slab.to}</Typography>
                <Typography>₹ {slab.febAmount}</Typography>
              </Box>
            ))}
          </Box>
        </>
      )}

      {/* ===== DOCUMENTS ===== */}
      <Typography variant="h6" mt={2}>
        Documents
      </Typography>

      {Object.entries(selectedRow.documents || {}).map(([key, value]) => (
        <Box key={key} display="flex" justifyContent="space-between">
          <Typography fontWeight={600}>
            {key.replace(/([A-Z])/g, " $1").toUpperCase()}
          </Typography>

          {value ? (
            <Button
              size="small"
              variant="outlined"
              onClick={() => window.open(getFileUrl(value), "_blank")}
            >
              View
            </Button>
          ) : (
            <Typography color="text.secondary">Not Uploaded</Typography>
          )}
        </Box>
      ))}

    </Box>
  )}
</DialogContent>

{/* <DialogActions>
    <Button
      onClick={() => setOpenViewModal(false)}
      variant="contained"
      color="primary"
    >
      Close
    </Button>
  </DialogActions> */}
</Dialog>


</CommonPageLayout>
  );
}
