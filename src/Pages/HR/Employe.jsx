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
  Checkbox,
  FormControlLabel,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloseIcon from '@mui/icons-material/Close';
import { DepartmentService } from '../../API/HR Services/Department.service';
import { DesignationService } from '../../API/HR Services/Designation.service';
import { PlanService } from '../../API/SuperAdmin/PlanSubcription.Service';
import { CompanyService } from '../../API/SuperAdmin/Company.Service';

import { SalaryTemplateService } from '../../API/HR Services/SalaryTemplate.Service';
import { AddressAutocompleteField } from '../../Components/Common/AddressAutocompleteField';
import InlineSearchAdditionInput from '../../Components/Common/InlineSearchAdditionInput';

import { EmployeService } from '../../API/HR Services/Employee.service';

import { toast } from 'react-toastify';
import { LocationService } from '../../API/SuperAdmin/Location.service';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Bolt } from '@mui/icons-material';
import { ConfigurationsService } from '../../API/HR Services/configurations';
import CommonPageLayout from "../HR/CommonPageLayout";
import { DataGrid } from '@mui/x-data-grid';

const service = new ConfigurationsService();

const employeService = new EmployeService();
const planService = new PlanService();
const salaryTemplateService = new SalaryTemplateService();
const companyService = new CompanyService();

const locationService = new LocationService();
const deptService = new DepartmentService();
const desigService = new DesignationService();

const steps = [
  'Employee',
  'Finance',
  'Salary',
  'Qualification',
  'Family',
  'Nominee',
];

const initialCompanyData = {
  // code: '',
  name: '',
  aadhaarNumber: '',

  pt: 0, // Professional Tax
  tds: 0, // Tax Deducted at Source
  includePFInCTC: true, // Checkbox state for Employer PF
  includeESICInCTC: true, // Checkbox state for Employer ESIC

  // Permanent Address
  permFlat: '',
  permPremiseOrBuilding: '',
  permRoadStreetLane: '',
  permAreaLocation: '',
  permTownCityDistrict: '',
  permPincode: '',
  permState: '',
  townCityDistrict: '',

  // Residential Address
  resFlat: '',
  resPremiseOrBuilding: '',
  resRoadStreetLane: '',
  resAreaLocation: '',
  resTownCityDistrict: '',
  resPincode: '',
  resState: '',

  typeOfCompany: '',
  pan: '',
  tan: '',
  registrationYear: '',
  registrationNo: '',
  countryCodePhoneNo: '',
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
  dateOfBirth: '',
  sex: '',
  authPersonFlat: '',
  authPersonPremiseOrBuilding: '',
  authPersonRoadStreetLane: '',
  authPersonAreaLocation: '',
  authPersonTownCityDistrict: '',
  authPersonPincode: '',
  authPersonState: '',
  authPersonCountryCodePhone: '',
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
  authPersonCountryCode: '',
  authPersonPhone: '',
  authPersonEmail: '',
  authPersonPAN: '',
  countryCode: '',
  phone: '',
  basicFixed: 0,
  isPFApplicable: false,
  isESICApplicable: false,
  addBasicToPf: true,
  pensionMonthly: 0,
  pensionAnnually: 0,
};

// Helper to calculate the full breakdown based on your rules
const calculateSalaryStructure = (grossSalary, template) => {
  if (!template || !grossSalary) return { basic: 0, components: [] };

  // 1. Calculate Basic
  const basic = parseFloat(
    ((grossSalary * (template.basicPercentage || 0)) / 100).toFixed(2)
  );

  let totalWithoutBalance = basic;
  const calculatedComponents = [];

  // 2. Process Non-Balancing Components first
  if (template.components) {
    template.components.forEach((comp) => {
      if (comp.isBalancingComponent) return; // Skip balancing for now

      let value = 0;

      // RULE A: Fixed Amount takes priority
      if (comp.fixedAmount && comp.fixedAmount > 0) {
        value = comp.fixedAmount;
      }
      // RULE B: Percentage of Basic
      else if (comp.percentage > 0 && comp.basedOn === 'Basic') {
        value = parseFloat(((basic * comp.percentage) / 100).toFixed(2));
      }
      // RULE C: Percentage of Gross
      else if (comp.percentage > 0) {
        value = parseFloat(((grossSalary * comp.percentage) / 100).toFixed(2));
      }

      totalWithoutBalance += value;

      // Store calculated value with the component definition
      calculatedComponents.push({ ...comp, value });
    });

    // 3. Process Balancing Component (The "Other" component)
    const balancingComp = template.components.find(
      (c) => c.isBalancingComponent
    );
    if (balancingComp) {
      let balancingValue = parseFloat(
        (grossSalary - totalWithoutBalance).toFixed(2)
      );
      if (balancingValue < 0) balancingValue = 0; // Prevent negative salary

      calculatedComponents.push({ ...balancingComp, value: balancingValue });
    }
  }

  return { basic, components: calculatedComponents };
};

const calculateNewRegimeTDS = (grossSalaryYearly) => {
  // 1. Standard Deduction (New Regime FY 24-25 is ₹75,000)
  const standardDeduction = 75000;

  // 2. Net Taxable Income
  let taxableIncome = grossSalaryYearly - standardDeduction;

  // If income is less than basic exemption, no tax
  if (taxableIncome <= 300000) {
    return 0;
  }

  // 3. Rebate u/s 87A: If Taxable Income <= 7,00,000, Tax is NIL
  if (taxableIncome <= 700000) {
    return 0;
  }

  // 4. Calculate Tax based on Slabs (FY 2024-25)
  let tax = 0;

  // Slab 1: 3L to 7L (5%)
  if (taxableIncome > 300000) {
    const slabAmount = Math.min(taxableIncome, 700000) - 300000;
    tax += slabAmount * 0.05;
  }

  // Slab 2: 7L to 10L (10%)
  if (taxableIncome > 700000) {
    const slabAmount = Math.min(taxableIncome, 1000000) - 700000;
    tax += slabAmount * 0.1;
  }

  // Slab 3: 10L to 12L (15%)
  if (taxableIncome > 1000000) {
    const slabAmount = Math.min(taxableIncome, 1200000) - 1000000;
    tax += slabAmount * 0.15;
  }

  // Slab 4: 12L to 15L (20%)
  if (taxableIncome > 1200000) {
    const slabAmount = Math.min(taxableIncome, 1500000) - 1200000;
    tax += slabAmount * 0.2;
  }

  // Slab 5: Above 15L (30%)
  if (taxableIncome > 1500000) {
    const slabAmount = taxableIncome - 1500000;
    tax += slabAmount * 0.3;
  }

  // 5. Surcharge (Simplified for Salaried)
  // > 50L: 10%, > 1Cr: 15%, > 2Cr: 25%
  let surcharge = 0;
  if (taxableIncome > 5000000 && taxableIncome <= 10000000)
    surcharge = tax * 0.1;
  else if (taxableIncome > 10000000 && taxableIncome <= 20000000)
    surcharge = tax * 0.15;
  else if (taxableIncome > 20000000) surcharge = tax * 0.25;

  let totalTaxBeforeCess = tax + surcharge;

  // 6. Health & Education Cess (4%)
  const cess = totalTaxBeforeCess * 0.04;

  const totalAnnualTax = totalTaxBeforeCess + cess;

  // Return Monthly TDS (rounded)
  return parseFloat((totalAnnualTax / 12).toFixed(2));
};

const FormField = ({
  label,
  required,
  children,
  xs = 12,
  sm = 6,
  md = 4,
  lg = 4,
}) => (
  <Grid item xs={xs} sm={sm} md={md} lg={lg}>
    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
      <Typography
        variant="body2"
        sx={{
          // fontWeight: 600,
          color: '#444',
          mb: 1,
          fontSize: { xs: '0.75rem', sm: '0.875rem', md: '0.875rem' },
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {label}
        {required && <span style={{ color: 'red', marginLeft: '4px' }}>*</span>}
      </Typography>
      {children}
    </Box>
  </Grid>
);

const SectionHeader = ({ title }) => (
  <Typography
    variant="h6"
    sx={{
      fontWeight: 700,
      color: '#333',
      mb: 2,
      mt: 2,
      pb: 1,
      borderBottom: '2px solid #e0e0e0',
      fontSize: { xs: '1rem', sm: '1.1rem', md: '1.25rem' },
    }}
  >
    {title}
  </Typography>
);

const Employee = () => {
  const [plans, setPlans] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [activeStep, setActiveStep] = useState(0);
  const [editId, setEditId] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [view, setView] = useState('form'); // 'form' or 'list'
  const [employData, setEmployData] = useState(initialCompanyData);
  const [locations, setLocations] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [contrtrycode, setCountrycode] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [salaryTemplates, setSalaryTemplates] = useState([]);
  const [companySettings, setCompanySettings] = useState({ pfLimit: 15000 });
  const [config, setConfig] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [openDelete, setOpenDelete] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [leaveDesignations, setLeaveDesignations] = useState([]);
const [isEditing, setIsEditing] = useState(false);


  const [educationalDetails, setEducationalDetails] = useState([]);
  // Helpers to map state codes <-> names
  const getStateNameByCode = (code) => {
    const s = states.find((x) => x.stateCode === code);
    return s?.stateName || code || '';
  };
  const getStateCodeByName = (name) => {
    const s = states.find((x) => x.stateName === name);
    return s?.stateCode || name || '';
  };

  const [education, setEducation] = useState([
    {
      qualification: '',
      university: '',
      subject: '',
      year: '',
      percentage: '',
    },
  ]);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;

    if (type === 'file') {
      setEmployData((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setEmployData((prev) => {
        const isCheckbox = type === 'checkbox';
        const updated = {
          ...prev,
          [name]: isCheckbox ? e.target.checked : value,
        };

        // 1. CAPTURE MASTER SETTINGS
        const isPFEnabled =
          updated.pfApplicable === 'Yes' || updated.pfApplicable === true;
        const isESICEnabled =
          updated.esiApplicable === 'Yes' || updated.esiApplicable === true;
        const isPensionEnabled =
          updated.pensionApplicable === 'Yes' ||
          updated.pensionApplicable === true;

        let monthlySalary = parseFloat(prev.monthlySalary) || 0;

        // 2. HANDLE SALARY INPUTS
        if (name === 'monthlySalary') {
          const monthly = parseFloat(value) || 0;
          updated.yearlySalary = parseFloat((monthly * 12).toFixed(2));
          monthlySalary = monthly;
        }
        if (name === 'yearlySalary') {
          const yearly = parseFloat(value) || 0;
          monthlySalary = parseFloat((yearly / 12).toFixed(2));
          updated.monthlySalary = monthlySalary;
        }

        // --- PT & MLWF & TDS ---
        let calculatedPT = 0;
        const currentGender = updated.gender;
        if (currentGender === 'Male') {
          if (monthlySalary > 9999) calculatedPT = 200;
          else if (monthlySalary >= 7500) calculatedPT = 175;
          else calculatedPT = 0;
        } else if (currentGender === 'Female') {
          if (monthlySalary >= 25000) calculatedPT = 200;
          else calculatedPT = 0;
        }
        updated.pt = calculatedPT;
        updated.employeeMlwf = 25;
        updated.employerMlwf = 75;

        const yearlyGross = parseFloat(updated.yearlySalary) || 0;
        updated.tds = calculateNewRegimeTDS(yearlyGross);

        // 3. CALCULATE COMPONENTS & PF BASE
        const templateId = updated.salaryTemplate;
        const selectedTemplateObj =
          salaryTemplates.find((t) => t._id === templateId) || selectedTemplate;

        let pfBaseAmount = 0;
        let monthlyBasic = 0;

        if (selectedTemplateObj && monthlySalary > 0) {
          const { basic, components } = calculateSalaryStructure(
            monthlySalary,
            selectedTemplateObj
          );
          monthlyBasic = basic;
          pfBaseAmount = monthlyBasic;
          components.forEach((comp) => {
            if (comp.component?.isPFApplicable) {
              pfBaseAmount += comp.value;
            }
          });
        }
        updated.basicFixed = parseFloat(monthlyBasic.toFixed(2));

        // ==========================================
        // 4. CALCULATE PF & PENSION (Your Specific Logic)
        // ==========================================
        if (isPFEnabled && pfBaseAmount > 0) {
          // A. Config Defaults
          const pfLimit = config?.pfSalaryLimit
            ? parseFloat(config.pfSalaryLimit)
            : 15000;
          const pfRate = config?.pfContributionPercentage
            ? parseFloat(config.pfContributionPercentage) / 100
            : 0.12;
          const pensionRate = config?.pensionContributionPercentage
            ? parseFloat(config.pensionContributionPercentage) / 100
            : 0.0833;

          // B. Total PF Calculation (12% of Salary)
          // Note: If "No Limit" is checked, we take the full amount, otherwise capped at limit
          const effectiveBase = updated.noLimit
            ? pfBaseAmount
            : Math.min(pfBaseAmount, pfLimit);
          const totalPFAmount = parseFloat((effectiveBase * pfRate).toFixed(2)); // e.g. 1800

          updated.employeePFMonthly = totalPFAmount;

          // C. Calculate The "8.33% of Limit" Part
          // This base is almost always capped at 15000 unless 'Pension on Higher Wages' is on
          let pensionCalculationBase = Math.min(pfBaseAmount, pfLimit);
          if (
            updated.pensionOnHigherWages === 'Yes' ||
            updated.pensionOnHigherWages === true
          ) {
            pensionCalculationBase = pfBaseAmount;
          }

          const statutory833Amount = Math.round(
            pensionCalculationBase * pensionRate
          ); // e.g. 1250

          if (isPensionEnabled) {
            // YOUR LOGIC: Pension = Total PF (1800) - 8.33% Amount (1250) = 550
            updated.pensionMonthly = Math.max(
              0,
              totalPFAmount - statutory833Amount
            );

            // The remaining part goes to Employer PF
            updated.employerPFMonthly = statutory833Amount;
          } else {
            updated.pensionMonthly = 0;
            updated.employerPFMonthly = totalPFAmount;
          }
        } else {
          updated.employeePFMonthly = 0;
          updated.employerPFMonthly = 0;
          updated.pensionMonthly = 0;
        }

        // Annual Calculations
        updated.employeePFAnnually = updated.employeePFMonthly * 12;
        updated.employerPFAnnually = updated.employerPFMonthly * 12;
        updated.pensionAnnually = updated.pensionMonthly * 12;

        // 5. CALCULATE ESIC
        const esicBase = monthlySalary;
        const esicLimit = config?.esicSalaryLimit
          ? parseFloat(config.esicSalaryLimit)
          : 21000;
        const employeeEsicRate = config?.employeeESICContribution
          ? parseFloat(config.employeeESICContribution) / 100
          : 0.0075;
        const employerEsicRate = config?.employerESICContribution
          ? parseFloat(config.employerESICContribution) / 100
          : 0.0325;

        if (isESICEnabled && esicBase > 0 && esicBase <= esicLimit) {
          updated.employeeESICMonthly = parseFloat(
            Math.ceil(esicBase * employeeEsicRate).toFixed(2)
          );
          updated.employerESICMonthly = parseFloat(
            Math.ceil(esicBase * employerEsicRate).toFixed(2)
          );
        } else {
          updated.employeeESICMonthly = 0;
          updated.employerESICMonthly = 0;
        }
        updated.employeeESICAnnually = updated.employeeESICMonthly * 12;
        updated.employerESICAnnually = updated.employerESICMonthly * 12;

        // Sync legacy fields
        updated.employeePF = updated.employeePFMonthly;
        updated.employerPf = updated.employerPFMonthly;

        // 6. CALCULATE CTC
        const annualGross = parseFloat(updated.yearlySalary) || 0;

        // Total Employer PF Liability = Employer PF Field + Pension Field
        const annualEmployerPFTotal =
          (updated.employerPFAnnually || 0) + (updated.pensionAnnually || 0);

        const annualEmployerESIC = updated.employerESICAnnually || 0;
        const annualEmployerMLWF = (parseFloat(updated.employerMlwf) || 0) * 2;

        let ctc = annualGross + annualEmployerMLWF;

        if (updated.includePFInCTC) ctc += annualEmployerPFTotal;
        if (updated.includeESICInCTC) ctc += annualEmployerESIC;

        updated.ctc = parseFloat(ctc.toFixed(2));

        return updated;
      });

      if (name === 'salaryTemplate') {
        fetchgetSalaryTemplatesByDesignationId(value);
      }
    }
  };

  const payload = {};

  useEffect(() => {
    fetchPlans();
    fetchCompanies();
    fetchLocations();
    fetchDistricts();
    fetchCountrycode();
    fetchDepartments();
    fetchDesignations();
    fetchCompanySettings();
    fetchConfigurations();
    fetchgetSalaryTemplatesByDesignationId();
    fetchDesignationsByDepartment();
  }, []);

  // Auto-apply placeholders to inputs and textareas using preceding <label> text
  useEffect(() => {
    const form = document.getElementById('employee-form');
    if (!form) return;
    const setPlaceholder = (el) => {
      if (el.hasAttribute('placeholder')) return;
      // Try to find the MUI FormControl wrapper then its Grid container and the label inside
      const formControl = el.closest('.MuiFormControl-root');
      const gridItem = formControl?.parentElement;
      const labelEl = gridItem?.querySelector('label');
      // const labelText = labelEl?.textContent?.trim();
      // if (labelText) {
      //   el.setAttribute('placeholder', `Enter ${labelText}`);
      // }
    };
    const inputs = form.querySelectorAll('input, textarea');
    inputs.forEach((inp) => setPlaceholder(inp));
  }, [activeStep]);

  const fetchPlans = async () => {
    try {
      const response = await planService.getPlans();
      setPlans(response?.data || []);
    } catch (err) {
      console.error('Error fetching plans:', err.message);
    }
  };

  const fetchConfigurations = async () => {
    try {
      const response = await service.getconfigurations();
      setConfig(response?.data); // assuming your API response structure
    } catch (err) {
      console.error('Error fetching configurations:', err.message);
    }
  };

  const fetchCompanySettings = async () => {
    try {
      const response = await companyService.getCompany();
      setCompanySettings(response.data || { pfLimit: 15000 });
    } catch (err) {
      console.error('Error fetching company settings:', err.message);
    }
  };

  const fetchLocations = async () => {
    try {
      const response = await locationService.getStates();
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
      console.error(err.message);
    }
  };

  
 const fetchDepartments = async () => {
    try {
      const res = await deptService.getDepartments();
      const data = res?.data;
      setDepartments(Array.isArray(data) ? data : data ? [data] : []);
    } catch (err) {
      setDepartments([]);
    }
  };

  const fetchDesignationsByDepartment = async (
    departmentId,
    isLeave = false
  ) => {
    try {
      const res =
        await desigService.getDesignationsByDepartment(departmentId);
      const data = res?.data;
      const formatted = Array.isArray(data) ? data : data ? [data] : [];

      if (isLeave) setLeaveDesignations(formatted);
      else setDesignations(formatted);
    } catch (err) {
      if (isLeave) setLeaveDesignations([]);
      else setDesignations([]);
    }
  };
  const handleCreateDepartment = async (departmentName) => {
    try {
   
      const departmentId = `DEPT-${departmentName.replace(/\s+/g, '-').toUpperCase()}-${Date.now()}`;
      
      const response = await deptService.addDepartment({
        name: departmentName,
        departmentId: departmentId,
      });
      const newDepartment = response?.data || { _id: response?.id, name: departmentName };
      setDepartments((prev) => [...prev, newDepartment]);
      return newDepartment;
    } catch (err) {
      console.error('Error creating department:', err);
      throw new Error(err?.response?.data?.message || 'Failed to create department');
    }
  };

  // Handle department search with API
  const handleDepartmentSearch = async (searchTerm) => {
    try {
      if (!searchTerm.trim()) {
        return departments;
      }
      const response = await deptService.searchDepartments(searchTerm);
      console.log('Search response. dep:', response);
      return response?.data || [];
    } catch (err) {
      console.error('Error searching departments:', err);
      return departments; // Fallback to all departments on error
    }
  };

  const fetchDesignations = async () => {
    try {
      const res = await desigService.getDesignations();
      setDesignations(res?.data || []);
    } catch (err) {
      console.error('Error fetching designations:', err.message);
    }
  };

  const fetchSalaryTemplates = async (designationId) => {
    try {
      if (!designationId) {
        setSalaryTemplates([]);
        return [];
      }

      const res =
        await salaryTemplateService.getTemplatesByDesignation(designationId);

      // Handle both array or object structure
      const list = Array.isArray(res) ? res : res?.data || [];

      // ✅ Update state
      setSalaryTemplates(list);

      // ✅ Return the list properly
      return list;
    } catch (err) {
      console.error('❌ Error fetching salary templates:', err.message);
      setSalaryTemplates([]);
      return [];
    }
  };

  const fetchgetSalaryTemplatesByDesignationId = async (templateId) => {
    try {
      if (!templateId) {
        console.warn('❌ No salary template selected');
        return;
      }

      const res = await salaryTemplateService.getSalaryTemplateById(templateId);

      const data = res.data || [];
      setSelectedTemplate(data);
    } catch (err) {
      console.error('Error fetching salary template:', err);
      setSalaryList([]);
    }
  };

  const fetchCompanies = async () => {
    try {
      const response = await employeService.getEmploye();
      console.log('Employees fetchedff:', response);
      setCompanies(response || []);
    } catch (err) {
      console.error('Error fetching employees:', err.message);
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
    console.log({e});
    e.preventDefault();

    const formData = new FormData();

    // 🖼️ File Uploads
    if (employData.employeePhoto)
      formData.append('photo', employData.employeePhoto);
    if (employData.familyPhoto)
      formData.append('familyPhoto', employData.familyPhoto);

    // 👤 Core Employee Info
    const core = {
      firstName: employData.firstName,
      middleName: employData.middleName,
      lastName: employData.lastName,
       code: employData.code,
      email: employData.email,
      phone: employData.phone,
      dateOfBirth: employData.dateOfBirth,
      gender: employData.gender,
      bloodGroup: employData.bloodGroup,
      identityMark: employData.identityMark,
      nationality: employData.nationality,
      fathersName: employData.fatherName,
      mothersName: employData.motherName,
      manager: employData.manager,
      maritalStatus: employData.maritalStatus,
      dateOfMarriage: employData.dateOfMarriage,
      spouse: employData.spouse,
      numberOfDependents: employData.noOfDependents,
      aadhaarNumber: employData.aadhaarNumber,
      pan: employData.pan,
      nasscomRegNo: employData.nasscomRegNo,
      caste: employData.caste,
      religion: employData.religion,
      joiningDate: employData.joiningDate,
      department: employData.department,
      designation: employData.designation,
      probationPeriod: employData.probationPeriod,
      confirmationDate: employData.confirmationDate,
      noticePeriod: employData.noticePeriod,
      appraisalDate: employData.appraisalDate,
      commitmentCompletionDate: employData.commitmentCompletionDate,
      resignsLetterDate: employData.resignationLetterDate,
      resignDateLWD: employData.lastWorkingDate,
      reasonForLeaving: employData.reason,
      dateOfDeath: employData.dateOfDeath,
      isReimbursementApplicable: employData.reimbursementApplicable === 'Yes',
      isActive: employData.isActive === true,
    };

    // 🏠 Addresses
    const permanentAddress = {
      flat: employData.permFlat,
      building: employData.permPremiseOrBuilding,
      road: employData.permRoadStreetLane,
      area: employData.permAreaLocation,
      city: employData.permTownCityDistrict,
      pin: employData.permPincode,
      district: employData.townCityDistrict,
      state: getStateNameByCode(employData.permState),
    };

    const residentialAddress = employData.resSameAsPerm
      ? { ...permanentAddress }
      : {
          flat: employData.flat,
          building: employData.building,
          road: employData.road,
          area: employData.area,
          city: employData.city,
          pin: employData.pin,
          district: employData.townCityDistrict,
          state: getStateNameByCode(employData.state),
        };

    // 💳 Finance Details
    const financeDetails = {
      bankName: employData.bankName,
      bankBranch: employData.bankBranch,
      bankIFSC: employData.bankIFSC,
      bankAddress: employData.bankAddress,
      nameAsPerAccount: employData.nameAsPerAccount,
      salaryAccountNumber: employData.salaryAccountNumber,
      paymentMode:
        employData.paymentMode === 'Transfer'
          ? 'Bank Transfer'
          : employData.paymentMode,
      accountType:
        employData.accountType === 'Salary'
          ? 'Savings'
          : employData.accountType,
      bankRefNo: employData.bankRefNo,
      wardCircleRange: employData.wardCircleRange,
      licPolicyNumber: employData.licPolicyNumber || '',
      policyTerm: employData.policyTerm || '',
      licId: employData.licId || '',
      annualRenewalDate: employData.annualRenewalDate,
      isHraApplicable: employData.hraApplicable === 'Yes',
      isBonusApplicable: employData.bonusApplicable === 'Yes',
      isGratuityApplicable: employData.gratuityApplicable === 'Yes',
      isLwfApplicable: employData.lwfApplicable === 'Yes',
      pfApplicable: employData.pfApplicable,
      isRegisteredInPMRPY: employData.registeredInPMRPY === 'Yes',
      isAlreadyMemberOfPF: Boolean(employData.pfMember),
      pfJoiningDate: employData.pfJoiningDate,
      pfNumber: employData.pfNumber,
      pfLastDate: employData.pfLastDate,
      uan: employData.uan,
      isPensionApplicable: employData.pensionApplicable === 'Yes',
      isPensionOnHigherWages: employData.pensionOnHigherWages === 'Yes',
      isEsiApplicable: employData.esiApplicable === 'Yes',
      esiJoiningDate: employData.esiJoiningDate,
      esiNumber: employData.esiNumber,
      esiLastDate: employData.esiLastDate,
      educationalQualification: employData.educationalQualification || '',
      // nationality: employData.nationality,
      isPhysicallyHandicapped: employData.physicallyHandicapped === 'Yes',
      category: employData.category,
      noLimit: employData.noLimit === 'Yes',
      noLimitChecked: employData.noLimitChecked || false,
      salaryTemplate: employData.salaryTemplate,
    };

    // -----------------------------------------------
    const monthlyGrossInput = parseFloat(employData.monthlySalary) || 0;

    // Recalculate structure
    const structure = calculateSalaryStructure(
      monthlyGrossInput,
      selectedTemplate
    );

    // Split components
    const earningComponents = structure.components.filter(
      (c) => c.component?.type !== 'Deduction'
    );
    const deductionComponents = structure.components.filter(
      (c) => c.component?.type === 'Deduction'
    );

    // Totals
    const totalEarningsMonthly =
      structure.basic +
      earningComponents.reduce((acc, curr) => acc + curr.value, 0);

    const pt = parseFloat(employData.pt) || 0;
    const tds = parseFloat(employData.tds) || 0;

    const statutoryDeductionsMonthly =
      (employData.employeePFMonthly || 0) +
      (employData.employeeESICMonthly || 0) +
      pt +
      tds;

    const dynamicDeductionsMonthly = deductionComponents.reduce(
      (acc, curr) => acc + curr.value,
      0
    );

    const totalDeductionMonthly =
      statutoryDeductionsMonthly + dynamicDeductionsMonthly;

    const totalDeductionYearly =
      totalDeductionMonthly * 12 + (employData.employeeMlwf || 0) * 2;

    const netMonthly = totalEarningsMonthly - totalDeductionMonthly;
    const netYearly = totalEarningsMonthly * 12 - totalDeductionYearly;

    // ⭐ Earnings Array
    const earnings = [
      {
        name: 'basic',
        calculationLogic: `${selectedTemplate?.basicPercentage}% of Gross`,
        monthly: structure.basic,
        yearly: structure.basic * 12,
      },
      ...earningComponents.map((c) => ({
        name: c.component?.componentName || c.component?.name || 'Other',
        calculationLogic: c.isBalancingComponent
          ? 'Balancing Component'
          : c.fixedAmount > 0
            ? 'Fixed Amount'
            : `${c.percentage}% of ${c.basedOn}`,
        monthly: c.value,
        yearly: c.value * 12,
      })),
    ];

    const deductions = [
      {
        name: 'PF',
        monthly: employData.employeePFMonthly || 0,
        yearly: employData.employeePFAnnually || 0,
      },
      {
        name: 'ESIC',
        monthly: employData.employeeESICMonthly || 0,
        yearly: employData.employeeESICAnnually || 0,
      },
      {
        name: 'PT',
        monthly: employData.pt || 0,
        yearly: (employData.pt || 0) * 12,
      },
      {
        name: 'TDS',
        monthly: employData.tds || 0,
        yearly: (employData.tds || 0) * 12,
      },
      {
        name: 'MLWF',
        monthly: employData.employeeMlwf || 0,
        yearly: (employData.employeeMlwf || 0) * 2,
      },
    ];

    const employerContributions = [
      {
        name: 'Employer PF',
        includedInCtc: employData.includePFInCTC || false,
        monthly: employData.employerPFMonthly || 0,
        yearly: employData.employerPFAnnually || 0,
      },
      {
        name: 'Employer ESIC',
        includedInCtc: employData.includeESICInCTC || false,
        monthly: employData.employerESICMonthly || 0,
        yearly: employData.employerESICAnnually || 0,
      },
      {
        name: 'Employer MLWF',
        includedInCtc: true,
        monthly: employData.employerMlwf || 0,
        yearly: (employData.employerMlwf || 0) * 2,
      },
    ];

    const compensationDetails = {
      salaryTemplate: employData.salaryTemplate || '',

      monthlySalary: Number(employData.monthlySalary) || 0,
      yearlySalary: Number(employData.yearlySalary) || 0,

      // ⭐ ADD THESE: FINAL FIX
      earnings,
      deductions,
      employerContributions,

      totalDeductionMonthly,
      totalDeductionYearly,

      netSalaryMonthly: netMonthly,
      netSalaryYearly: netYearly,

      ctcMonthly: Number(employData.ctc) / 12 || 0,
      ctcYearly: Number(employData.ctc) || 0,
      isEmployerPF: employData.isPFApplicable || false,
      isESICApplicable: employData.isESICApplicable || false,
      addBasicToPf: employData.addBasicToPf || false,

      employeePFMonthly: Number(employData.employeePFMonthly) || 0,
      employeePFAnnually: Number(employData.employeePFAnnually) || 0,
      employerPFMonthly: Number(employData.employerPFMonthly) || 0,
      employerPFAnnually: Number(employData.employerPFAnnually) || 0,

      pensionMonthly: Number(employData.pensionMonthly) || 0,
      pensionAnnually: Number(employData.pensionAnnually) || 0,

      // MLWF
      employeeMlwf: Number(employData.employeeMlwf) || 0,
      employerMlwf: Number(employData.employerMlwf) || 0,

      // ESIC
      employeeESICMonthly: Number(employData.employeeESICMonthly) || 0,
      employeeESICAnnually: Number(employData.employeeESICAnnually) || 0,
      employerESICMonthly: Number(employData.employerESICMonthly) || 0,
      employerESICAnnually: Number(employData.employerESICAnnually) || 0,

      ctc: Number(employData.ctc) || 0,
    };

    const otherDetails = {
      recruitmentAgency: employData.recruitmentAgency || '',

      workLocation: employData.workLocation || '',
      companyVehicle: employData.companyVehicle || '',
      corpCreditCardNumber: employData.corpCreditCard || '',

      // Ensure laptops field is always an array
      laptops: employData.laptops
        ? Array.isArray(employData.laptops)
          ? employData.laptops
          : [employData.laptops]
        : [],

      bankMandate: employData.bankMandate || '',

      // Validate employment status from fixed options
      employmentStatus: [
        'Active',
        'Inactive',
        'On Notice',
        'Terminated',
      ].includes(employData.employmentStatus)
        ? employData.employmentStatus
        : 'Active', // default instead of undefined (safer for backend)

      transportRoute: employData.transportRoute || '',

      // Education details array
      educationalDetails: (Array.isArray(education) ? education : []).map(
        (e, idx) => ({
          srNo: idx + 1,
          qualification: e.qualification || '',
          university: e.university || '',
          subject: e.subject || '',
          year: e.year ? Number(e.year) : null,
          percentage: e.percentage || '',
        })
      ),
    };

    // 👨‍👩‍👧‍👦 Family Details
    const familyDetails = (
      Array.isArray(familyMembers) ? familyMembers : []
    ).map((member, idx) => ({
      srNo: idx + 1,
      firstName: member.firstName || '',
      lastName: member.lastName || '',
      address: member.address || '',
      district: member.district || '',
      state: member.state || '',
      relation: member.relation || '',
      dateOfBirth: member.dateOfBirth || '',
      residingWithEmployee: member.residingWithEmployee || '',
      aadhaarNumber: member.aadhaarNumber || '',
    }));

    console.log({familyDetails});

    // 🧾 Nominee Details
    const nomineeDetails = (Array.isArray(nominees) ? nominees : []).map(
      (n, idx) => ({
        srNo: idx + 1,
        nomineeName: n.nomineeName,
        share: n.share,
        // relation: n.relation,
        // dateOfBirth: n.dateOfBirth,
        // maritalStatus: n.maritalStatus,
        // religion: n.religion,
        // fatherOrHusbandName: n.fatherOrHusbandName,
        // isResidingWith:
        //   n.residingWithEmployee === 'Yes' || n.residingWithEmployee === true,
        // aadhaarNumber: n.aadhaarNumber,
        // address: n.address,
        // district: n.district,
        // state: n.state,
        // pin: n.pin,
        // gratuityProportion: n.proportionToPratuity,
        // guardianName: n.guardianName,
        // guardianAddress: n.guardianAddress,
        // guardianRelationWithNominee: n.relationWithNominee,
      })
    );

    // 🧱 Append base info
    Object.entries(core).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') formData.append(k, v);
    });

    Object.entries(permanentAddress).forEach(([k, v]) => {
      if (v) formData.append(`permanentAddress.${k}`, v);
    });

    Object.entries(residentialAddress).forEach(([k, v]) => {
      if (v) formData.append(`residentialAddress.${k}`, v);
    });

    if (editId) {
      Object.entries(financeDetails).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '')
          formData.append(`financeDetails.${k}`, v);
      });
      Object.entries(compensationDetails).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '')
          formData.append(`compensationDetails.${k}`, v);
      });
      Object.entries(otherDetails).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '')
          formData.append(`otherDetails.${k}`, v);
      });
    } else {
      formData.append('financeDetails', JSON.stringify(financeDetails));
      formData.append(
        'compensationDetails',
        JSON.stringify(compensationDetails)
      );
      formData.append('otherDetails', JSON.stringify(otherDetails));
      formData.append('familyDetails', JSON.stringify(familyDetails));
      formData.append('nomineeDetails', JSON.stringify(nomineeDetails));
    }

    try {
      const dbg = {};
      formData.forEach((v, k) => {
        dbg[k] = v instanceof File ? `(File: ${v.name})` : v;
      });
    } catch {}

   try {
  if (!editId && !financeDetails.salaryTemplate) {
    toast.error('Please select a Salary Template in Finance section');
    return;
  }

  if (editId) {
    await employeService.updateEmploye(editId, formData);
    toast.success('Employee updated successfully!');
  } else {
    await employeService.addEmploye(formData);
    toast.success('Employee added successfully!');
  }

  handleCancelEdit();
  await fetchCompanies();
  setView('list');

} catch (err) {

  // console.log("FULL ERROR:", err);
  // console.log("STATUS:", err?.response?.status);
  // console.log("BACKEND DATA:", err?.response?.data);
  // console.log("BACKEND MESSAGE:", err?.response?.data?.message);
  // console.log("BACKEND ERROR:", err?.response?.data?.error);

  if (!err.response) {
    toast.error('Network Error! Please check your internet or server.');
    return;
  }

  const message =
    err.response?.data?.error ||
    err.response?.data?.message ||
    'Something went wrong!';

  toast.error(message);
}

  };

  const handleEdit = async (row) => {
    setIsEditing(true); 
    const formatDate = (d) => (d ? String(d).split('T')[0] : '');

    try {
      const full = await employeService.getEmployeById(row._id);
      console.log('Full employee data for edit:', full);
      const designationId = full.designation?._id || full.designation;

      // ✅ Load salary templates first (important for dropdowns)
      let templates = [];
      if (designationId) {
        templates = await fetchSalaryTemplates(designationId);
        setSalaryTemplates(templates);
      }
      const mapped = {
        firstName: full.firstName || '',
        middleName: full.middleName || '',
        lastName: full.lastName || '',
        // code: full.code || '',
        email: full.email || '',
        phone: full.phone || '',

        photo: full.photo || '',
        familyPhoto: full.familyPhoto || '',

        dateOfBirth: formatDate(full.dateOfBirth),
        gender: full.gender || '',
        bloodGroup: full.bloodGroup || '',
        identityMark: full.identityMark || '',
        nationality: full.nationality || '',

        fatherName: full.fathersName || '',
        motherName: full.mothersName || '',
        maritalStatus: full.maritalStatus || '',
        dateOfMarriage: formatDate(full.dateOfMarriage),
        spouse: full.spouse || '',
        noOfDependents: full.numberOfDependents || '',

        aadhaarNumber: full.aadhaarNumber || '',
        pan: full.pan || '',
        nasscomRegNo: full.nasscomRegNo || '',
        caste: full.caste || '',
        religion: full.religion || '',

        joiningDate: formatDate(full.joiningDate),

        company: full.company?._id ?? '',

        department: full.department?._id ?? '',

        designation: full.designation?._id ?? '',

        manager: full.manager?._id || full.manager || '',
        isActive: full.isActive === true,

        probationPeriod: full.probationPeriod || '',
        confirmationDate: formatDate(full.confirmationDate),

        noticePeriod: full.noticePeriod || '',
        appraisalDate: formatDate(full.appraisalDate),
        commitmentCompletionDate: formatDate(full.commitmentCompletionDate),
        resignationLetterDate: formatDate(full.resignsLetterDate),
        lastWorkingDate: formatDate(full.resignDateLWD),
        reason: full.reasonForLeaving || '',
        dateOfDeath: formatDate(full.dateOfDeath),

        reimbursementApplicable: full.isReimbursementApplicable ? 'Yes' : 'No',

        permFlat: full.permanentAddress?.flat || '',
        permPremiseOrBuilding: full.permanentAddress?.building || '',
        permRoadStreetLane: full.permanentAddress?.road || '',
        permAreaLocation: full.permanentAddress?.area || '',
        permTownCityDistrict: full.permanentAddress?.city || '',
        permPincode: full.permanentAddress?.pin || '',
        townCityDistrict: full.permanentAddress?.district || '',
        permState: full.permanentAddress?.state || '',

        // Residential
        resSameAsPerm:
          JSON.stringify(full.permanentAddress) ===
          JSON.stringify(full.residentialAddress),

        flat: full.residentialAddress?.flat || '',
        building: full.residentialAddress?.building || '',
        road: full.residentialAddress?.road || '',
        area: full.residentialAddress?.area || '',
        city: full.residentialAddress?.city || '',
        pin: full.residentialAddress?.pin || '',
        state: full.residentialAddress?.state || '',

        // Finance Details
        bankName: full.financeDetails?.bankName || '',
        bankBranch: full.financeDetails?.bankBranch || '',
        bankIFSC: full.financeDetails?.bankIFSC || '',
        bankAddress: full.financeDetails?.bankAddress || '', // ✅ FIXED

        nameAsPerAccount: full.financeDetails?.nameAsPerAccount || '',
        salaryAccountNumber: full.financeDetails?.salaryAccountNumber || '',

        paymentMode: full.financeDetails?.paymentMode || '',
        accountType: full.financeDetails?.accountType || '',

        pfApplicable: full.financeDetails?.pfApplicable || '',
        pfMember: full.financeDetails?.isAlreadyMemberOfPF || false, // ✅ FIXED
        registeredInPMRPY: full.financeDetails?.isRegisteredInPMRPY || false, // ✅ FIXED

        licPolicyNumber: full.financeDetails?.licPolicyNumber || '',
        policyTerm: full.financeDetails?.policyTerm || '',
        licId: full.financeDetails?.licId || '',
        wardCircleRange: full.financeDetails?.wardCircleRange || '',

        annualRenewalDate: formatDate(full.financeDetails?.annualRenewalDate),

        hraApplicable: full.financeDetails?.isHraApplicable ? 'Yes' : 'No',
        esiApplicable: full.financeDetails?.isEsiApplicable ? 'Yes' : 'No',

        pfNumber: full.financeDetails?.pfNumber || '',
        uan: full.financeDetails?.uan || '',
        esiNumber: full.financeDetails?.esiNumber || '',

        recruitmentAgency: full.otherDetails?.recruitmentAgency || '',
        workLocation: full.otherDetails?.workLocation || '',
        laptops: full.otherDetails?.laptops || [], // Already OK
        bankMandate: full.otherDetails?.bankMandate || '',
        employmentStatus: full.otherDetails?.employmentStatus || '',
        transportRoute: full.otherDetails?.transportRoute || '',

        // ✅ FULL Compensation Mapping (THIS FIXES YOUR ISSUE)

        salaryTemplate: full.compensationDetails?.salaryTemplate || '',

        monthlySalary: full.compensationDetails?.monthlySalary || 0,
        yearlySalary: full.compensationDetails?.yearlySalary || 0,

        ctc: full.compensationDetails?.ctc || 0,
        ctcMonthly: full.compensationDetails?.ctcMonthly || 0,
        ctcYearly: full.compensationDetails?.ctcYearly || 0,

        pt:
          full.compensationDetails?.deductions?.find((d) => d.name === 'PT')
            ?.monthly || 0,

        tds:
          full.compensationDetails?.deductions?.find((d) => d.name === 'TDS')
            ?.monthly || 0,

        // ✅ Employee PF
        employeePFMonthly: full.compensationDetails?.employeePFMonthly || 0,
        employeePFAnnually: full.compensationDetails?.employeePFAnnually || 0,

        // ✅ Employer PF
        employerPFMonthly: full.compensationDetails?.employerPFMonthly || 0,
        employerPFAnnually: full.compensationDetails?.employerPFAnnually || 0,

        // ✅ Employee ESIC
        employeeESICMonthly: full.compensationDetails?.employeeESICMonthly || 0,
        employeeESICAnnually:
          full.compensationDetails?.employeeESICAnnually || 0,

        // ✅ Employer ESIC
        employerESICMonthly: full.compensationDetails?.employerESICMonthly || 0,
        employerESICAnnually:
          full.compensationDetails?.employerESICAnnually || 0,

        // ✅ MLWF
        employeeMlwf: full.compensationDetails?.employeeMlwf || 0,
        employerMlwf: full.compensationDetails?.employerMlwf || 0,

        // ✅ Flags
        isPFApplicable: full.compensationDetails?.isEmployerPF || false,
        isESICApplicable: full.compensationDetails?.isESICApplicable || false,
        addBasicToPf: full.compensationDetails?.addBasicToPf || false,
      };

      // ✅ Update employee data in form
      setEmployData(mapped);

      // Optionally: Load sub-sections (like family, nominees)
      setFamilyMembers(full.familyDetails || []);
      setNominees(full.nomineeDetails || []);
      setEducationalDetails(full.educationalDetails || []);
      setEditId(full._id || row._id);
      setView('form');
      setActiveStep(0);
    } catch (err) {
      console.error('❌ Failed to load employee for edit', err);
      toast.error('Failed to load employee for edit');
    }
  };


  const handleCancelEdit = () => {

  setIsEditing(false);
  setEditId(null);

  // Clear form
  setEmployData({});

  // Clear sub data
  setFamilyMembers([]);
  setNominees([]);
  setEducationalDetails([]);

  // Go back to list view
  setView('list');

  // Reset stepper
  setActiveStep(0);
};

  const [nominees, setNominees] = useState([
    {
      nomineeName: '',
      share: ''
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
        nomineeName: '',
        share: '',
      },
    ]);
  };

  const handleEducationChange = (index, field, value) => {
    const updated = [...education];
    updated[index][field] = value;
    setEducation(updated);
  };

  const handleAddEducation = () => {
    setEducation([
      ...education,
      {
        qualification: '',
        university: '',
        subject: '',
        year: '',
        percentage: '',
      },
    ]);
  };

  // 4. Delete row
  const handleDeleteEducation = (index) => {
    const updated = [...education];
    updated.splice(index, 1);
    setEducation(updated);
  };
  const handleDelete = async (force) => {
    if (!deleteId) {
      toast.error('Employee ID missing');
      return;
    }

    try {
      await employeService.deleteEmploye(`${deleteId}?force=${force}`);

      toast.success(
        force ? 'Employee deleted permanently!' : 'Employee delete cancelled!'
      );

      fetchCompanies();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete employee');
    }

    setOpenDelete(false);
  };

  // State
  const [familyMembers, setFamilyMembers] = useState([
    {
      name: '',
      address: '',
      district: '',
      state: '',
      relation: '',
      dateOfBirth: '',
      residingWithEmployee: '',
      aadhaarNumber: '',
    },
  ]);

  // 👉 Helper: Calculate PF (Employee + Employer)
  const computePF = (basicFixed) => {
    const basic = Number(basicFixed) || 0;
    if (basic <= 0) return 0;
    return basic > 15000 ? 1800 : Math.round(basic * 0.12);
  };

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
        name: '',
        address: '',
        district: '',
        state: '',
        relation: '',
        dateOfBirth: '',
        residingWithEmployee: '',
        aadhaarNumber: '',
      },
    ]);
  };

  // Delete row
  const handleDeleteFamily = (index) => {
    const updated = [...familyMembers];
    updated.splice(index, 1);
    setFamilyMembers(updated);
  };

  const handleView = async (row) => {
    try {
      const full = await employeService.getEmployeById(row._id);
 console.log({full});
      const salaryTemplateId = full?.financeDetails?.salaryTemplate;
      if (salaryTemplateId && typeof salaryTemplateId === 'string') {
        try {
          const tpl =
            await salaryTemplateService.getTemplateById(salaryTemplateId);

          const templateObj = tpl?.data || tpl;
          if (templateObj && templateObj.templateName) {
            full.salaryTemplate = { templateName: templateObj.templateName };
          }
        } catch {}
      }
      setSelectedCompany(full);
    } catch (e) {
      console.error('Failed to load employee details', e);
      toast.error('Failed to load employee details');
    }
  };

  const handleClose = () => setSelectedCompany(null);

  const handleDeleteNominee = (index) => {
    const updated = [...nominees];
    updated.splice(index, 1);
    setNominees(updated);
  };

  const renderStep1 = () => (
    <Box>
      {/* SECTION 1: Basic Employee Info */}
      <SectionHeader title="Basic Employee Information" />

      <Grid container spacing={{ xs: 1.5, sm: 2, md: 2.5 }} sx={{ mb: 3 }}>
        <FormField label="Aadhaar Number" required xs={12} sm={6} md={4}>
         <TextField
  name="aadhaarNumber"
  value={employData.aadhaarNumber}
  onChange={(e) => {
    const value = e.target.value.replace(/\D/g, ""); // only digits

    if (value.length <= 12) {
      handleChange({
        target: {
          name: "aadhaarNumber",
          value: value
        }
      });
    }
  }}
  error={
    employData.aadhaarNumber.length > 0 &&
    !/^[2-9]\d{11}$/.test(employData.aadhaarNumber)
  }
  helperText={
    employData.aadhaarNumber.length > 0 &&
    !/^[2-9]\d{11}$/.test(employData.aadhaarNumber)
      ? "Enter valid 12-digit Aadhaar number"
      : ""
  }
  inputProps={{
    maxLength: 12,
    inputMode: "numeric",
    pattern: "[0-9]*"
  }}
  variant="outlined"
  size="small"
  fullWidth
  sx={{
    '& .MuiOutlinedInput-root': { height: '40px' },
    '& .MuiOutlinedInput-input': { padding: '8px 12px' },
  }}
/>

        </FormField>

        <FormField label="Employee Code" required xs={12} sm={6} md={4}>
          <TextField
            name="code"
            value={employData.code}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="First Name" required xs={12} sm={12} md={4}>
          <TextField
            name="firstName"
            value={employData.firstName}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="Middle Name" xs={12} sm={12} md={4}>
          <TextField
            name="middleName"
            value={employData.middleName}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="Last Name" required xs={12} sm={12} md={4}>
          <TextField
            name="lastName"
            value={employData.lastName}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

      <FormField label="Nationality" xs={12} sm={12} md={4}>
  <TextField
    select
    name="nationality"
    value={employData.nationality || "Indian"}
    onChange={handleChange}
    variant="outlined"
    size="small"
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
  >
    <MenuItem value="Indian">Indian</MenuItem>
    <MenuItem value="Non-Indian">Non-Indian</MenuItem>
  </TextField>
</FormField>

      </Grid>

      {/* SECTION 2: Permanent Address */}
      <SectionHeader title="Permanent Address" />

      <Grid container spacing={{ xs: 1.5, sm: 2, md: 2.5 }} sx={{ mb: 3 }}>
        <FormField label="Flat/Building Name" xs={12} sm={6} md={3}>
          <TextField
            name="permPremiseOrBuilding"
            value={employData.permPremiseOrBuilding}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="Area/Locality" xs={12} sm={6} md={3}>
          <AddressAutocompleteField
            label=""
            value={employData.permAreaLocation}
            onChange={(value) =>
              setEmployData((prev) => ({ ...prev, permAreaLocation: value }))
            }
            onAddressSelect={(addressDetails) => {
              setEmployData((prev) => ({
                ...prev,
                permPremiseOrBuilding:
                  addressDetails.building || prev.permPremiseOrBuilding,
                permAreaLocation: addressDetails.area || '',
                permTownCityDistrict: addressDetails.city || '',
                permPincode: addressDetails.pincode || '',
                permState: addressDetails.state || '',
                townCityDistrict: addressDetails.district || '',
              }));
            }}
            provider="nominatim"
            country="in"
          />
        </FormField>

        <FormField label="City" xs={12} sm={6} md={3}>
          <TextField
            name="permTownCityDistrict"
            value={employData.permTownCityDistrict}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="PIN Code" xs={12} sm={6} md={3}>
          <TextField
            name="permPincode"
            value={employData.permPincode}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="State" xs={12} sm={6} md={4}>
          <TextField
            name="permState"
            value={employData.permState}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="District" xs={12} sm={6} md={4}>
          <TextField
            name="townCityDistrict"
            value={employData.townCityDistrict}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>
      </Grid>

  <FormField  xs={12} sm={6} md={4} >
          <FormControlLabel
            control={
              <Checkbox
                checked={employData.resSameAsPerm || false}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setEmployData((prev) => {
                    if (!checked) {
                      return {
                        ...prev,
                        resSameAsPerm: false,
                        flat: '',
                        building: '',
                        road: '',
                        area: '',
                        city: '',
                        pin: '',
                        state: '',
                        townCityDistrict: '',
                      };
                    }

                    return {
                      ...prev,
                      resSameAsPerm: true,
                      flat: prev.permPremiseOrBuilding || '',
                      building: prev.permPremiseOrBuilding || '',
                      road: prev.permRoadStreetLane || '',
                      area: prev.permAreaLocation || '',
                      city: prev.permTownCityDistrict || '',
                      pin: prev.permPincode || '',
                      state: prev.permState || '',
                      townCityDistrict: prev.townCityDistrict || '',
                    };
                  });
                }}
              />
            }
       label="Same as Above"
          />
        </FormField>
      <SectionHeader title="Residential Address" />
      

      <Grid container spacing={{ xs: 1.5, sm: 2, md: 2.5 }} sx={{ mb: 3 }}>
       

        { (
          <>
            <FormField label="Flat/Building Name" xs={12} sm={6} md={3}>
              <TextField
                name="flat"
                value={employData.flat || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
                fullWidth
                sx={{
                  '& .MuiOutlinedInput-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px 12px' },
                }}
              />
            </FormField>

            <FormField label="Area" xs={12} sm={6} md={3}>
              <AddressAutocompleteField
                label=""
                value={employData.area}
                onChange={(value) =>
                  setEmployData((prev) => ({ ...prev, area: value }))
                }
                onAddressSelect={(addressDetails) => {
                  setEmployData((prev) => ({
                    ...prev,
                    permAreaLocation: addressDetails.area || '',
                    city: addressDetails.city || '',
                    pin: addressDetails.pincode || '',
                    state: addressDetails.state || '',
                    townCityDistrict: addressDetails.district || '',
                  }));
                }}
                provider="nominatim"
                country="in"
              />
            </FormField>

            <FormField label="City" xs={12} sm={6} md={3}>
              <TextField
                name="city"
                value={employData.city || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
                fullWidth
                sx={{
                  '& .MuiOutlinedInput-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px 12px' },
                }}
              />
            </FormField>

            <FormField label="PIN Code" xs={12} sm={6} md={3}>
              <TextField
                name="pin"
                value={employData.pin || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
                fullWidth
                sx={{
                  '& .MuiOutlinedInput-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px 12px' },
                }}
              />
            </FormField>

            <FormField label="State" xs={12} sm={6} md={4}>
              <TextField
                name="state"
                value={employData.state || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
                fullWidth
                sx={{
                  '& .MuiOutlinedInput-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px 12px' },
                }}
              />
            </FormField>

            <FormField label="District" xs={12} sm={6} md={4}>
              <TextField
                name="townCityDistrict"
                value={employData.townCityDistrict || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
                fullWidth
                sx={{
                  '& .MuiOutlinedInput-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px 12px' },
                }}
              />
            </FormField>
          </>
        )}
      </Grid>

      {/* SECTION 4: Employee/HR Details */}
      <SectionHeader title="Employee/HR Details" />

      <Grid container spacing={{ xs: 1.5, sm: 2, md: 2.5 }} sx={{ mb: 3 }}>
        <FormField label="Email" required xs={12} sm={6} md={4}>
         <TextField
  name="email"
  value={employData.email || ''}
  onChange={handleChange}
  variant="outlined"
  size="small"
  fullWidth
  type="email"
  error={
    employData.email?.length > 0 &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(employData.email)
  }
  helperText={
    employData.email?.length > 0 &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(employData.email)
      ? "Enter valid email address"
      : ""
  }
/>

        </FormField>

        <FormField label="Phone Number" required xs={12} sm={6} md={4}>
         <TextField
  name="phone"
  value={employData.phone || ''}
  onChange={(e) => {
    const value = e.target.value.replace(/\D/g, ""); // only digits

    if (value.length <= 10) {
      handleChange({
        target: {
          name: "phone",
          value
        }
      });
    }
  }}
  variant="outlined"
  size="small"
  fullWidth
  type="tel"
  inputProps={{
    maxLength: 10,
    inputMode: "numeric",
    pattern: "[0-9]*"
  }}
  error={
    employData.phone?.length > 0 &&
    !/^[6-9]\d{9}$/.test(employData.phone)
  }
  helperText={
    employData.phone?.length > 0 &&
    !/^[6-9]\d{9}$/.test(employData.phone)
      ? "Enter valid 10-digit mobile number"
      : ""
  }
/>

        </FormField>

        <FormField label="Department" required xs={12} sm={6} md={4}>
        <InlineSearchAdditionInput
  value={employData.department || ''}
  onChange={(selectedDept) => {
    setEmployData((prev) => ({
      ...prev,
      department: selectedDept._id,
      designation: '', // reset designation when department changes
    }));

    // 🔥 THIS IS THE MAIN FIX
    fetchDesignationsByDepartment(selectedDept._id);
  }}
  onAddItem={handleCreateDepartment}
  searchFunction={handleDepartmentSearch}
  options={departments}
  labelKey="name"
  valueKey="_id"
  placeholder="Search or add department"
  fullWidth
  size="small"
  onToast={(message, type) => {
    type === 'success' ? toast.success(message) : toast.error(message);
  }}
/>

        </FormField>

        <FormField label="Designation" required xs={12} sm={6} md={4}>
          <TextField
            select
            name="designation"
            value={employData.designation || ''}
            onChange={(e) => {
              handleChange(e);
              fetchSalaryTemplates(e.target.value);
              setEmployData((prev) => ({ ...prev, salaryTemplate: '' }));
            }}
            variant="outlined"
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
          >
            {designations.map((g) => (
              <MenuItem key={g._id} value={g._id}>
                {g.name || g.designationName}
              </MenuItem>
            ))}
          </TextField>
        </FormField>

        <FormField label="Date of Birth" required xs={12} sm={6} md={4}>
          <TextField
            name="dateOfBirth"
            type="date"
            value={employData.dateOfBirth || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
        </FormField>

        <FormField label="Gender" xs={12} sm={6} md={4}>
          <TextField
            select
            name="gender"
            value={employData.gender || ''}
            onChange={handleChange}
            variant="outlined"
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
          >
            <MenuItem value="Male">Male</MenuItem>
            <MenuItem value="Female">Female</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
          </TextField>
        </FormField>

        <FormField label="PAN Number" xs={12} sm={6} md={4}>
         <TextField
  name="pan"
  value={employData.pan || ''}
  onChange={(e) => {
    const value = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, ""); // allow only A-Z and 0-9

    if (value.length <= 10) {
      handleChange({
        target: {
          name: "pan",
          value
        }
      });
    }
  }}
  variant="outlined"
  size="small"
  fullWidth
  inputProps={{
    maxLength: 10
  }}
  error={
    employData.pan?.length > 0 &&
    !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(employData.pan)
  }
  helperText={
    employData.pan?.length > 0 &&
    !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(employData.pan)
      ? "Enter valid PAN (ABCDE1234F)"
      : ""
  }
/>

        </FormField>

        <FormField label="NASSCOM Reg Number" xs={12} sm={6} md={4}>
         <TextField
  name="nasscomRegNo"
  value={employData.nasscomRegNo || ''}
  onChange={(e) => {
    const value = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, ""); // allow only alphanumeric

    if (value.length <= 20) {
      handleChange({
        target: {
          name: "nasscomRegNo",
          value
        }
      });
    }
  }}
  variant="outlined"
  size="small"
  fullWidth
  inputProps={{
    maxLength: 20
  }}
  error={
    employData.nasscomRegNo?.length > 0 &&
    !/^[A-Z0-9]{6,20}$/.test(employData.nasscomRegNo)
  }
  helperText={
    employData.nasscomRegNo?.length > 0 &&
    !/^[A-Z0-9]{6,20}$/.test(employData.nasscomRegNo)
      ? "Enter valid NASSCOM registration number"
      : ""
  }
/>

        </FormField>

        <FormField label="Joining Date" required xs={12} sm={6} md={4}>
          <TextField
            name="joiningDate"
            type="date"
            value={employData.joiningDate || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
        </FormField>

       <FormField label="Blood Group" xs={12} sm={6} md={4}>
  <TextField
    select
    name="bloodGroup"
    value={employData.bloodGroup || ""}
    onChange={handleChange}
    fullWidth
    size="small"
    sx={{
      '& .MuiInputBase-root': {
        height: 40 // ✅ same height as all fields
      },
      '& .MuiSelect-select': {
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis"
      }
    }}
    SelectProps={{
      MenuProps: {
        disablePortal: true, // ✅ fixes dropdown alignment
        PaperProps: {
          sx: {
            maxHeight: 250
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
    <MenuItem value="A+">A+</MenuItem>
    <MenuItem value="A-">A-</MenuItem>
    <MenuItem value="B+">B+</MenuItem>
    <MenuItem value="B-">B-</MenuItem>
    <MenuItem value="AB+">AB+</MenuItem>
    <MenuItem value="AB-">AB-</MenuItem>
    <MenuItem value="O+">O+</MenuItem>
    <MenuItem value="O-">O-</MenuItem>
  </TextField>
</FormField>

        <FormField label="Identity Mark" xs={12} sm={6} md={4}>
          <TextField
            name="identityMark"
            value={employData.identityMark || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="Caste" xs={12} sm={6} md={4}>
          <TextField
            name="caste"
            value={employData.caste || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="Religion" xs={12} sm={6} md={4}>
          <TextField
            name="religion"
            value={employData.religion || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="Manager" xs={12} sm={6} md={4}>
  <TextField
    select
    name="manager"
    value={employData.manager || ""}
    onChange={handleChange}
    fullWidth
    size="small"
    sx={{
      width: 200, // ✅ FIXED WIDTH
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
        disablePortal: true, // ✅ alignment fix
        PaperProps: {
          sx: {
            maxHeight: 250,
            width: 200 // ✅ dropdown same width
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
    <MenuItem value="">Select Manager</MenuItem>

    {companies.length > 0 ? (
      companies.map((emp) => (
        <MenuItem key={emp._id} value={emp._id}>
          {`${emp.firstName || ""} ${emp.lastName || ""}`}
        </MenuItem>
      ))
    ) : (
      <MenuItem disabled>No managers available</MenuItem>
    )}
  </TextField>
</FormField>

        <FormField label="Probation Period" xs={12} sm={6} md={4}>
          <TextField
            name="probationPeriod"
            value={employData.probationPeriod || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="Confirmation Date" xs={12} sm={6} md={4}>
          <TextField
            name="confirmationDate"
            type="date"
            value={employData.confirmationDate || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
        </FormField>

        <FormField label="Notice Period" xs={12} sm={6} md={4}>
          <TextField
            name="noticePeriod"
            value={employData.noticePeriod || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="Appraisal Date" xs={12} sm={6} md={4}>
          <TextField
            name="appraisalDate"
            type="date"
            value={employData.appraisalDate || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
        </FormField>

        <FormField label="Commitment Completion Date" xs={12} sm={6} md={4}>
          <TextField
            name="commitmentCompletionDate"
            type="date"
            value={employData.commitmentCompletionDate || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
        </FormField>

        <FormField label="Resignation Letter Date" xs={12} sm={6} md={4}>
          <TextField
            name="resignationLetterDate"
            type="date"
            value={employData.resignationLetterDate || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
        </FormField>

        <FormField label="Last Working Date" xs={12} sm={6} md={4}>
          <TextField
            name="lastWorkingDate"
            type="date"
            value={employData.lastWorkingDate || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
        </FormField>

        <FormField label="Reason For Leaving" xs={12} sm={6} md={4}>
          <TextField
            name="reason"
            value={employData.reason || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="Date of Death" xs={12} sm={6} md={4}>
          <TextField
            name="dateOfDeath"
            type="date"
            value={employData.dateOfDeath || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
        </FormField>

        <FormField label="" xs={12} sm={6} md={4}>
          <FormControlLabel
            control={
              <Checkbox
                id="isActive"
                name="isActive"
                checked={true} // always checked
                disabled // non-editable
                color="primary"
              />
            }
            label="Is Active"
          />
        </FormField>

        <FormField label="" xs={12} sm={6} md={4}>
          <FormControlLabel
            control={
              <Checkbox
                id="reimbursementApplicable"
                name="reimbursementApplicable"
                checked={employData.reimbursementApplicable === 'Yes'}
                onChange={(e) =>
                  handleChange({
                    target: {
                      name: 'reimbursementApplicable',
                      value: e.target.checked ? 'Yes' : 'No',
                    },
                  })
                }
                color="primary"
              />
            }
            label="Reimbursement Applicable"
          />
        </FormField>
      </Grid>

      {/* SECTION 5: Family Information */}
      <SectionHeader title="Family Information" />

      <Grid container spacing={{ xs: 1.5, sm: 2, md: 2.5 }} sx={{ mb: 3 }}>
        <FormField label="Father's Name" xs={12} sm={6} md={4}>
          <TextField
            name="fatherName"
            value={employData.fatherName || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="Mother's Name" xs={12} sm={6} md={4}>
          <TextField
            name="motherName"
            value={employData.motherName || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="Marital Status" xs={12} sm={6} md={4}>
          <TextField
            select
            name="maritalStatus"
            value={employData.maritalStatus || ''}
            onChange={handleChange}
            variant="outlined"
            sx={{
      width: 200, // ✅ FIXED WIDTH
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
            <MenuItem value="Single">Single</MenuItem>
            <MenuItem value="Married">Married</MenuItem>
            <MenuItem value="Divorced">Divorced</MenuItem>
            <MenuItem value="Widowed">Widowed</MenuItem>
          </TextField>
        </FormField>

        <FormField label="Date of Marriage" xs={12} sm={6} md={4}>
          <TextField
            name="dateOfMarriage"
            type="date"
            value={employData.dateOfMarriage || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
        </FormField>

        <FormField label="Spouse Name" xs={12} sm={6} md={4}>
          <TextField
            name="spouse"
            value={employData.spouse || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="Number of Dependents" xs={12} sm={6} md={4}>
          <TextField
            name="noOfDependents"
            value={employData.noOfDependents || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
            type="number"
          />
        </FormField>
      </Grid>

      {/* SECTION 6: Photos */}
      <SectionHeader title="Photos" />

      <Grid container spacing={{ xs: 1.5, sm: 2, md: 2.5 }} sx={{ mb: 3 }}>
        <FormField label="Employee Photo" required xs={12} sm={6} md={4}>
          <Button variant="contained" component="label" fullWidth size="small">
            Choose File
            <input
              type="file"
              hidden
              name="employeePhoto"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setEmployData((prev) => ({
                    ...prev,
                    employeePhoto: file,
                  }));
                }
              }}
            />
          </Button>
          {employData.employeePhoto instanceof File && (
            <Typography variant="caption" display="block" sx={{ mt: 1 }}>
              {employData.employeePhoto.name}
            </Typography>
          )}
        </FormField>

        <FormField label="Family Photo" xs={12} sm={6} md={4}>
          <Button variant="contained" component="label" fullWidth size="small">
            Choose File
            <input
              type="file"
              hidden
              name="familyPhoto"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setEmployData((prev) => ({
                    ...prev,
                    familyPhoto: file,
                  }));
                }
              }}
            />
          </Button>
          {employData.familyPhoto instanceof File && (
            <Typography variant="caption" display="block" sx={{ mt: 1 }}>
              {employData.familyPhoto.name}
            </Typography>
          )}
        </FormField>
      </Grid>
    </Box>
  );

  const renderStep2 = () => (
    <Box>
      {/* SECTION 1: Salary Template */}
      <SectionHeader title="Salary Configuration" />

      <Grid container spacing={{ xs: 1.5, sm: 2, md: 2.5 }} sx={{ mb: 3 }}>
      <FormField label="Salary Template" required xs={12} sm={6} md={4}>
  <TextField
    select
    id="salaryTemplate"
    name="salaryTemplate"
    value={employData.salaryTemplate || ""}
    onChange={handleChange}
    fullWidth
    size="small"
    sx={{
      width: 250, // ✅ fixed width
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
        disablePortal: true, // ✅ alignment fix
        PaperProps: {
          sx: {
            maxHeight: 250,
            width: 200 // ✅ dropdown same width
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
    <MenuItem value="">Select Salary Template</MenuItem>

    {salaryTemplates.length > 0 ? (
      salaryTemplates.map((t) => (
        <MenuItem key={t._id} value={t._id}>
          {t.templateName}
        </MenuItem>
      ))
    ) : (
      <MenuItem disabled>
        {employData.designation
          ? "No templates for designation"
          : "Select designation first"}
      </MenuItem>
    )}
  </TextField>
</FormField>
      </Grid>

      {/* SECTION 2: Bank Details */}
      <SectionHeader title="Bank Details" />

      <Grid container spacing={{ xs: 1.5, sm: 2, md: 2.5 }} sx={{ mb: 3 }}>
        <FormField label="Bank Name" required xs={12} sm={6} md={4}>
          <TextField
            id="bankName"
            name="bankName"
            value={employData.bankName || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="Bank Branch" xs={12} sm={6} md={4}>
          <TextField
            id="bankBranch"
            name="bankBranch"
            value={employData.bankBranch || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="Bank IFSC" required xs={12} sm={6} md={4}>
          <TextField
            id="bankIFSC"
            name="bankIFSC"
            value={employData.bankIFSC || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="Bank Address" xs={12} sm={6} md={4}>
          <TextField
            id="bankAddress"
            name="bankAddress"
            value={employData.bankAddress || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="Name as per Account" xs={12} sm={6} md={4}>
          <TextField
            id="nameAsPerAccount"
            name="nameAsPerAccount"
            value={employData.nameAsPerAccount || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="Salary Account Number" xs={12} sm={6} md={4}>
          <TextField
            id="salaryAccountNumber"
            name="salaryAccountNumber"
            value={employData.salaryAccountNumber || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

       <FormField label="Payment Mode" xs={12} sm={6} md={4}>
  <TextField
    select
    id="paymentMode"
    name="paymentMode"
    value={employData.paymentMode || ""}
    onChange={handleChange}
    fullWidth
    size="small"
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
        disablePortal: true, // ✅ fix dropdown alignment
        PaperProps: {
          sx: {
            maxHeight: 200,
            width: 200 // ✅ same width as field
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
    <MenuItem value="">Select Payment Mode</MenuItem> {/* ✅ added */}
    <MenuItem value="Cash">Cash</MenuItem>
    <MenuItem value="Cheque">Cheque</MenuItem>
    <MenuItem value="Transfer">Bank Transfer</MenuItem>
  </TextField>
</FormField>

        <FormField label="Account Type" xs={12} sm={6} md={4}>
          <TextField
            select
            id="accountType"
            name="accountType"
            value={employData.accountType || ''}
            onChange={handleChange}
            variant="outlined"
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
            <MenuItem value="Savings">Savings</MenuItem>
            <MenuItem value="Current">Current</MenuItem>
            <MenuItem value="Salary">Salary</MenuItem>
          </TextField>
        </FormField>

        <FormField label="Bank Reference Number" xs={12} sm={6} md={4}>
          <TextField
            id="bankRefNo"
            name="bankRefNo"
            value={employData.bankRefNo || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="Ward/Circle/Range" xs={12} sm={6} md={4}>
          <TextField
            id="wardCircleRange"
            name="wardCircleRange"
            value={employData.wardCircleRange || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>

        <FormField label="Annual Renewal Date" xs={12} sm={6} md={4}>
          <TextField
            type="date"
            id="annualRenewalDate"
            name="annualRenewalDate"
            value={employData.annualRenewalDate || ''}
            onChange={handleChange}
            InputLabelProps={{ shrink: true }}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>
      </Grid>

      {/* SECTION 3: Salary Components */}
      <SectionHeader title="Salary Components" />

      <Grid container spacing={{ xs: 1.5, sm: 2, md: 2.5 }} sx={{ mb: 3 }}>
        <FormField label="HRA Applicable" xs={12} sm={6} md={4}>
          <FormControlLabel
            control={
              <Checkbox
                id="hraApplicable"
                name="hraApplicable"
                checked={employData.hraApplicable === 'Yes'}
                onChange={(e) =>
                  handleChange({
                    target: {
                      name: 'hraApplicable',
                      value: e.target.checked ? 'Yes' : 'No',
                    },
                  })
                }
                size="small"
              />
            }
            label="Yes"
            sx={{ mt: -0.5 }}
          />
        </FormField>

        <FormField label="Bonus Applicable" xs={12} sm={6} md={4}>
          <FormControlLabel
            control={
              <Checkbox
                id="bonusApplicable"
                name="bonusApplicable"
                checked={employData.bonusApplicable === 'Yes'}
                onChange={(e) =>
                  handleChange({
                    target: {
                      name: 'bonusApplicable',
                      value: e.target.checked ? 'Yes' : 'No',
                    },
                  })
                }
                size="small"
              />
            }
            label="Yes"
            sx={{ mt: -0.5 }}
          />
        </FormField>

        <FormField label="Gratuity Applicable" xs={12} sm={6} md={4}>
          <FormControlLabel
            control={
              <Checkbox
                id="gratuityApplicable"
                name="gratuityApplicable"
                checked={employData.gratuityApplicable === 'Yes'}
                onChange={(e) =>
                  handleChange({
                    target: {
                      name: 'gratuityApplicable',
                      value: e.target.checked ? 'Yes' : 'No',
                    },
                  })
                }
                size="small"
              />
            }
            label="Yes"
            sx={{ mt: -0.5 }}
          />
        </FormField>

        <FormField label="LWF Applicable" xs={12} sm={6} md={4}>
          <FormControlLabel
            control={
              <Checkbox
                id="lwfApplicable"
                name="lwfApplicable"
                checked={employData.lwfApplicable === 'Yes'}
                onChange={(e) =>
                  handleChange({
                    target: {
                      name: 'lwfApplicable',
                      value: e.target.checked ? 'Yes' : 'No',
                    },
                  })
                }
                size="small"
              />
            }
            label="Yes"
            sx={{ mt: -0.5 }}
          />
        </FormField>

        <FormField label="PF Applicable" xs={12} sm={6} md={4}>
          <FormControlLabel
            control={
              <Checkbox
                id="pfApplicable"
                name="pfApplicable"
                checked={employData?.pfApplicable || false}
                onChange={(e) =>
                  handleChange({
                    target: {
                      name: 'pfApplicable',
                      value: e.target.checked,
                    },
                  })
                }
                size="small"
              />
            }
            label="Yes"
            sx={{ mt: -0.5 }}
          />
        </FormField>

        <FormField label="Physically Handicapped" xs={12} sm={6} md={4}>
          <FormControlLabel
            control={
              <Checkbox
                id="physicallyHandicapped"
                name="physicallyHandicapped"
                checked={employData.physicallyHandicapped === 'Yes'}
                onChange={(e) =>
                  handleChange({
                    target: {
                      name: 'physicallyHandicapped',
                      value: e.target.checked ? 'Yes' : 'No',
                    },
                  })
                }
                size="small"
              />
            }
            label="Yes"
            sx={{ mt: -0.5 }}
          />
        </FormField>

        <FormField label="Category" xs={12} sm={6} md={4}>
          <TextField
            id="category"
            name="category"
            value={employData.category || ''}
            onChange={handleChange}
            variant="outlined"
            size="small"
            fullWidth
          />
        </FormField>
      </Grid>

      {/* SECTION 4: PF Details (Only shown when PF is applicable) */}
      {employData.pfApplicable && (
        <>
          <SectionHeader title="Provident Fund (PF) Details" />

          <Grid container spacing={{ xs: 1.5, sm: 2, md: 2.5 }} sx={{ mb: 3 }}>
            <FormField label="If Already PF Member" xs={12} sm={6} md={4}>
              <TextField
                id="pfMember"
                name="pfMember"
                value={employData.pfMember || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
                fullWidth
              />
            </FormField>

            <FormField label="PF Number" xs={12} sm={6} md={4}>
              <TextField
                id="pfNumber"
                name="pfNumber"
                value={employData.pfNumber || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
                fullWidth
              />
            </FormField>

            <FormField label="UAN" xs={12} sm={6} md={4}>
              <TextField
                id="uan"
                name="uan"
                value={employData.uan || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
                fullWidth
              />
            </FormField>

            <FormField label="Pension Applicable" xs={12} sm={6} md={4}>
              <FormControlLabel
                control={
                  <Checkbox
                    id="pensionApplicable"
                    name="pensionApplicable"
                    checked={employData.pensionApplicable === 'Yes'}
                    onChange={(e) =>
                      handleChange({
                        target: {
                          name: 'pensionApplicable',
                          value: e.target.checked ? 'Yes' : 'No',
                        },
                      })
                    }
                    size="small"
                  />
                }
                label="Yes"
                sx={{ mt: -0.5 }}
              />
            </FormField>

            <FormField label="No Limit" xs={12} sm={6} md={4}>
              <FormControlLabel
                control={
                  <Checkbox
                    id="noLimitChecked"
                    name="noLimitChecked"
                    checked={employData.noLimitChecked || false}
                    onChange={(e) =>
                      setEmployData({
                        ...employData,
                        noLimitChecked: e.target.checked,
                        noLimit: e.target.checked ? '' : employData.noLimit,
                      })
                    }
                    size="small"
                    color="primary"
                  />
                }
                label="Yes"
                sx={{ mt: -0.5 }}
              />
            </FormField>

            <FormField label="Pension on Higher Wages" xs={12} sm={6} md={4}>
              <FormControlLabel
                control={
                  <Checkbox
                    id="pensionOnHigherWages"
                    name="pensionOnHigherWages"
                    checked={employData.pensionOnHigherWages === 'Yes'}
                    onChange={(e) =>
                      handleChange({
                        target: {
                          name: 'pensionOnHigherWages',
                          value: e.target.checked ? 'Yes' : 'No',
                        },
                      })
                    }
                    size="small"
                  />
                }
                label="Yes"
                sx={{ mt: -0.5 }}
              />
            </FormField>
          </Grid>
        </>
      )}

      {/* SECTION 5: ESIC Details */}
      <SectionHeader title="Employee State Insurance (ESIC) Details" />

      <Grid container spacing={{ xs: 1.5, sm: 2, md: 2.5 }} sx={{ mb: 3 }}>
        <FormField label="ESIC Applicable" xs={12} sm={6} md={4}>
          <FormControlLabel
            control={
              <Checkbox
                id="esiApplicable"
                name="esiApplicable"
                checked={employData.esiApplicable === 'Yes' || false}
                onChange={(e) =>
                  handleChange({
                    target: {
                      name: 'esiApplicable',
                      value: e.target.checked ? 'Yes' : 'No',
                    },
                  })
                }
                size="small"
              />
            }
            label="Yes"
            sx={{ mt: -0.5 }}
          />
        </FormField>

        {employData.esiApplicable === 'Yes' && (
          <FormField label="ESIC Number" xs={12} sm={6} md={4}>
            <TextField
              id="esiNumber"
              name="esiNumber"
              value={employData.esiNumber || ''}
              onChange={handleChange}
              variant="outlined"
              size="small"
              fullWidth
            />
          </FormField>
        )}
      </Grid>
    </Box>
  );

  const renderStep3 = () => {
    // 1. Get Current Inputs
    const monthlyGrossInput = parseFloat(employData.monthlySalary) || 0;

    // 2. Calculate Structure
    const structure = calculateSalaryStructure(
      monthlyGrossInput,
      selectedTemplate
    );

    // 3. Separate Components
    const earningComponents = structure.components.filter(
      (c) => c.component?.type !== 'Deduction'
    );
    const deductionComponents = structure.components.filter(
      (c) => c.component?.type === 'Deduction'
    );

    // 4. Calculate Totals
    const totalEarningsMonthly =
      structure.basic +
      earningComponents.reduce((acc, curr) => acc + curr.value, 0);
    const totalEarningsYearly = totalEarningsMonthly * 12;

    const pt = parseFloat(employData.pt) || 0;
    const tds = parseFloat(employData.tds) || 0;

    // Statutory Monthly (Excluding MLWF for "Standard Month" view)
    const statutoryDeductionsMonthly =
      (employData.employeePFMonthly || 0) +
      (employData.employeeESICMonthly || 0) +
      pt +
      tds;

    // Dynamic Deductions
    const dynamicDeductionsMonthly = deductionComponents.reduce(
      (acc, curr) => acc + curr.value,
      0
    );

    // Total Deduction Monthly (Standard Month)
    const totalDeductionMonthly =
      statutoryDeductionsMonthly + dynamicDeductionsMonthly;

    // Total Deduction Yearly (Includes MLWF * 2)
    const mlwfAnnualEmployee = (employData.employeeMlwf || 0) * 2;
    const totalDeductionYearly =
      totalDeductionMonthly * 12 + mlwfAnnualEmployee;

    // Net Salary
    const netMonthly = totalEarningsMonthly - totalDeductionMonthly;
    const netYearly = totalEarningsYearly - totalDeductionYearly;

    const formatMoney = (amount) =>
      amount ? parseFloat(amount).toFixed(2).toLocaleString() : '0.00';
    // ⭐ Build Earnings Array

    return (
      <Box sx={{ p: 2 }}>
        <Typography
          variant="h6"
          sx={{ mb: 2, fontWeight: 'bold', color: '#333', marginTop: '-14px' }}
        >
          Salary Breakdown & Input
        </Typography>

        {/* INPUT SECTION */}
        <Paper
          elevation={3}
          sx={{
            p: { xs: 1.5, sm: 2, md: 3 },
            // m: { xs: 0.5, sm: 1 },
          }}
        >
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} sm={6}>
              <label
                style={{
                  fontWeight: 'bold',
                  display: 'block',
                  marginBottom: '5px',
                  color: '#1565c0',
                }}
              >
                Enter Monthly Gross Salary
              </label>
              <TextField
                fullWidth
                type="number"
                name="monthlySalary"
                value={employData.monthlySalary}
                onChange={handleChange}
                variant="outlined"
                size="small"
                sx={{ bgcolor: 'white' }}
                InputProps={{
                  startAdornment: (
                    <Typography sx={{ mr: 1, color: 'gray' }}>₹</Typography>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">
                Yearly Gross Salary (Auto)
              </Typography>
              <Typography variant="h6" fontWeight="bold">
                ₹ {formatMoney(employData.yearlySalary)}
              </Typography>
            </Grid>
          </Grid>
        </Paper>

        {/* SECTION A: EARNINGS */}
        <Typography
          variant="subtitle1"
          sx={{ fontWeight: 'bold', mt: 2, color: '#2e7d32' }}
        >
          A. Earnings (Allowances)
        </Typography>
        <TableContainer
          component={Paper}
          sx={{ borderRadius: 2, boxShadow: 2, mb: 3 }}
        >
          <Table size="small">
            <TableHead>
              <TableRow sx={{ backgroundColor: '#f1f8e9' }}>
                <TableCell sx={{ fontWeight: 'bold' }}>
                  Component Name
                </TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>
                  Calculation Logic
                </TableCell>
                <TableCell sx={{ fontWeight: 'bold' }} align="right">
                  Monthly
                </TableCell>
                <TableCell sx={{ fontWeight: 'bold' }} align="right">
                  Yearly
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell>Basic Salary</TableCell>
                <TableCell>
                  {selectedTemplate?.basicPercentage}% of Gross
                </TableCell>
                <TableCell align="right">
                  {formatMoney(structure.basic)}
                </TableCell>
                <TableCell align="right">
                  {formatMoney(structure.basic * 12)}
                </TableCell>
              </TableRow>

              {earningComponents.map((c, index) => (
                <TableRow key={`earn-${index}`}>
                  <TableCell>
                    {c.component?.componentName ||
                      c.component?.name ||
                      'Other Allowance'}
                  </TableCell>
                  <TableCell>
                    {c.isBalancingComponent
                      ? 'Balancing Component'
                      : c.fixedAmount > 0
                        ? 'Fixed Amount'
                        : `${c.percentage}% of ${c.basedOn}`}
                  </TableCell>
                  <TableCell align="right">{formatMoney(c.value)}</TableCell>
                  <TableCell align="right">
                    {formatMoney(c.value * 12)}
                  </TableCell>
                </TableRow>
              ))}

              <TableRow
                sx={{
                  backgroundColor: '#f1f8e9',
                  borderTop: '2px solid #a5d6a7',
                }}
              >
                <TableCell colSpan={2} sx={{ fontWeight: 'bold' }}>
                  Total Earnings (A)
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                  {formatMoney(totalEarningsMonthly)}
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                  {formatMoney(totalEarningsYearly)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>

        {/* SECTION B: DEDUCTIONS */}
        <Typography
          variant="subtitle1"
          sx={{ fontWeight: 'bold', mt: 2, color: '#c62828' }}
        >
          B. Deductions (Employee Contribution)
        </Typography>
        <TableContainer
          component={Paper}
          sx={{ borderRadius: 2, boxShadow: 2, mb: 3 }}
        >
          <Table size="small">
            <TableHead>
              <TableRow sx={{ backgroundColor: '#ffebee' }}>
                <TableCell sx={{ fontWeight: 'bold' }}>
                  Deduction Head
                </TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Type</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }} align="right">
                  Monthly
                </TableCell>
                <TableCell sx={{ fontWeight: 'bold' }} align="right">
                  Yearly
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {deductionComponents.map((c, index) => (
                <TableRow key={`deduct-${index}`}>
                  <TableCell>
                    {c.component?.componentName || c.component?.name}
                  </TableCell>
                  <TableCell>Salary Deduction</TableCell>
                  <TableCell align="right">{formatMoney(c.value)}</TableCell>
                  <TableCell align="right">
                    {formatMoney(c.value * 12)}
                  </TableCell>
                </TableRow>
              ))}

              <TableRow>
                <TableCell>Provident Fund (PF)</TableCell>
                <TableCell>Statutory</TableCell>
                <TableCell align="right">
                  {formatMoney(employData.employeePFMonthly)}
                </TableCell>
                <TableCell align="right">
                  {formatMoney(employData.employeePFAnnually)}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>ESIC</TableCell>
                <TableCell>Statutory</TableCell>
                <TableCell align="right">
                  {formatMoney(employData.employeeESICMonthly)}
                </TableCell>
                <TableCell align="right">
                  {formatMoney(employData.employeeESICAnnually)}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Professional Tax (PT)</TableCell>
                <TableCell>Statutory</TableCell>
                <TableCell align="right">
                  {formatMoney(employData.pt)}
                </TableCell>
                <TableCell align="right">
                  {formatMoney(employData.pt * 12)}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>TDS (New Regime)</TableCell>
                <TableCell>Statutory</TableCell>
                <TableCell align="right">
                  {formatMoney(employData.tds)}
                </TableCell>
                <TableCell align="right">
                  {formatMoney(employData.tds * 12)}
                </TableCell>
              </TableRow>

              {/* MLWF ROW - Non-editable */}
              <TableRow>
                <TableCell>MLWF (Twice a Year)</TableCell>
                <TableCell>Statutory (Jun & Dec)</TableCell>
                <TableCell align="right" sx={{ color: 'text.secondary' }}>
                  {formatMoney(employData.employeeMlwf)}
                </TableCell>
                <TableCell align="right">
                  {formatMoney(mlwfAnnualEmployee)} {/* 25 * 2 */}
                </TableCell>
              </TableRow>

              <TableRow
                sx={{
                  backgroundColor: '#ffebee',
                  borderTop: '2px solid #ef9a9a',
                }}
              >
                <TableCell colSpan={2} sx={{ fontWeight: 'bold' }}>
                  Total Deductions (B)
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                  {formatMoney(totalDeductionMonthly)}
                  <Typography
                    variant="caption"
                    display="block"
                    sx={{ fontSize: '0.65rem' }}
                  >
                    (Excl. MLWF)
                  </Typography>
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                  {formatMoney(totalDeductionYearly)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>

        {/* NET SALARY */}
        <Paper
          elevation={3}
          sx={{
            p: { xs: 1.5, sm: 2, md: 3 },
            // m: { xs: 0.5, sm: 1 },
            width: { xs: '100%', sm: '100%', md: '100%', },
          }}
        >
          <Typography
            variant="h6"
            sx={{ color: '#2e7d32', fontWeight: 'bold' }}
          >
            Net Salary In Hand (A - B) = ₹ {formatMoney(netMonthly)}
          </Typography>
          <Typography variant="caption" display="block">
            (Standard Monthly. June/Dec will be less by ₹
            {employData.employeeMlwf})
          </Typography>
        </Paper>

        {/* SECTION C: EMPLOYER CONTRIBUTION & CTC */}
        <Typography
          variant="subtitle1"
          sx={{ fontWeight: 'bold', mt: 2, color: '#f57c00' }}
        >
          C. Employer Contribution Towards
        </Typography>
        <TableContainer
          component={Paper}
          sx={{ borderRadius: 2, boxShadow: 2, mb: 3 }}
        >
          <Table size="small">
            <TableHead>
              <TableRow sx={{ backgroundColor: '#fff3e0' }}>
                <TableCell sx={{ fontWeight: 'bold' }}>
                  Contribution Head
                </TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>
                  Include in CTC
                </TableCell>
                <TableCell sx={{ fontWeight: 'bold' }} align="right">
                  Monthly
                </TableCell>
                <TableCell sx={{ fontWeight: 'bold' }} align="right">
                  Yearly
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell>Employer PF</TableCell>
                <TableCell>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={employData.includePFInCTC}
                        onChange={handleChange}
                        name="includePFInCTC"
                        size="small"
                        color="warning"
                      />
                    }
                    label={<Typography variant="body2">Add</Typography>}
                  />
                </TableCell>
                <TableCell align="right">
                  {formatMoney(employData.employerPFMonthly)}
                </TableCell>
                <TableCell align="right">
                  {formatMoney(employData.employerPFAnnually)}
                </TableCell>
              </TableRow>

              <TableRow>
                <TableCell>Employer Pension (EPS)</TableCell>
                <TableCell>
                  <Typography variant="caption" color="textSecondary">
                    (Included via PF)
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  {formatMoney(employData.pensionMonthly)}
                </TableCell>
                <TableCell align="right">
                  {formatMoney(employData.pensionAnnually)}
                </TableCell>
              </TableRow>

              <TableRow>
                <TableCell>Employer ESIC</TableCell>
                <TableCell>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={employData.includeESICInCTC}
                        onChange={handleChange}
                        name="includeESICInCTC"
                        size="small"
                        color="warning"
                      />
                    }
                    label={<Typography variant="body2">Add</Typography>}
                  />
                </TableCell>
                <TableCell align="right">
                  {formatMoney(employData.employerESICMonthly)}
                </TableCell>
                <TableCell align="right">
                  {formatMoney(employData.employerESICAnnually)}
                </TableCell>
              </TableRow>

              {/* Employer MLWF - Non-editable */}
              <TableRow>
                <TableCell>Employer MLWF (Twice a Year)</TableCell>
                <TableCell>
                  <Typography variant="caption">(Always Included)</Typography>
                </TableCell>
                <TableCell align="right" sx={{ color: 'text.secondary' }}>
                  {formatMoney(employData.employerMlwf)}
                </TableCell>
                <TableCell align="right">
                  {formatMoney((employData.employerMlwf || 0) * 2)}
                </TableCell>
              </TableRow>

              {/* FINAL CTC ROW */}
              <TableRow sx={{ backgroundColor: '#333', color: 'white' }}>
                <TableCell
                  colSpan={2}
                  sx={{
                    fontWeight: 'bold',
                    fontSize: '1.1rem',
                    color: 'white',
                  }}
                >
                  Total CTC
                </TableCell>
                <TableCell
                  align="right"
                  sx={{
                    fontWeight: 'bold',
                    fontSize: '1.1rem',
                    color: 'white',
                  }}
                >
                  {formatMoney(employData.ctc / 12)}
                </TableCell>
                <TableCell
                  align="right"
                  sx={{
                    fontWeight: 'bold',
                    fontSize: '1.1rem',
                    color: 'white',
                  }}
                >
                  {formatMoney(employData.ctc)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    );
  };

  const renderStep4 = () => (
    <Box>
      {/* SECTION: Educational Qualification */}
      <SectionHeader title="Educational Details" />

      {education.map((edu, index) => (
        <Paper
          key={index}
          elevation={0}
          sx={{
            p: { xs: 1.5, sm: 2, md: 1 },
            mb: 1,
            bgcolor: '#f9f9f9',
            border: '1px solid #e0e0e0',
            borderRadius: '8px',
          }}
        >
          <Grid
            container
            spacing={{ xs: 1.5, sm: 2, md: 1 }}
            alignItems="flex-start"
          >
            <FormField label="Qualification" required xs={12} sm={6} md={2}>
              <TextField
                value={edu.qualification}
                onChange={(e) =>
                  handleEducationChange(index, 'qualification', e.target.value)
                }
                variant="outlined"
                size="small"
                fullWidth
              />
            </FormField>

            <FormField label="University/Board" xs={12} sm={6} md={2}>
              <TextField
                value={edu.university}
                onChange={(e) =>
                  handleEducationChange(index, 'university', e.target.value)
                }
                variant="outlined"
                size="small"
                fullWidth
              />
            </FormField>

            <FormField label="Year of Passing" xs={12} sm={6} md={2}>
              <TextField
                value={edu.year}
                onChange={(e) =>
                  handleEducationChange(index, 'year', e.target.value)
                }
                variant="outlined"
                size="small"
                fullWidth
                type="number"
              />
            </FormField>

            <Grid
              item
              xs={12}
              sm={12}
              md={2}
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'column', md: 'row' },
                gap: { xs: 1.5, sm: 1.5, md: 1 },
                alignItems: {
                  xs: 'flex-start',
                  sm: 'flex-start',
                  md: 'flex-end',
                },
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  flex: 1,
                  minWidth: 0,
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    color: '#444',
                    mb: 1,
                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                  }}
                >
                  Percentage/Grade
                </Typography>
                <TextField
                  value={edu.percentage}
                  onChange={(e) =>
                    handleEducationChange(index, 'percentage', e.target.value)
                  }
                  variant="outlined"
                  size="small"
                  fullWidth
                />
              </Box>

              <IconButton
                color="error"
                onClick={() => handleDeleteEducation(index)}
                size="small"
                sx={{
                  border: '1px solid #ff5252',
                  borderRadius: '6px',
                  padding: '4px',
                  minWidth: '30px',
                  height: '30px',
                  flexShrink: 0,
                }}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Grid>
          </Grid>
        </Paper>
      ))}

      <Grid container spacing={{ xs: 1.5, sm: 2, md: 2.5 }} sx={{ mt: 1 }}>
        <Grid item xs={12}>
          <Button
            variant="outlined"
            onClick={handleAddEducation}
            sx={{
              width: { xs: '100%', sm: 'auto' },
              minWidth: '150px',
            }}
          >
            + Add New Education
          </Button>
        </Grid>
      </Grid>
    </Box>
  );

  const renderStep5 = () => (
    <Grid container spacing={3}>
      {/* Company fields */}
      <Grid container spacing={3} marginTop={-1}></Grid>

      {/* Family Members */}
      {familyMembers.map((member, index) => (
        <Grid
          container
          spacing={2}
          key={index}
          marginTop={-1}
          padding={2}
          border="1px solid #ccc"
          borderRadius="8px"
          position="relative"
          bgcolor="#f9f9f9"
        >
          <Grid
            item
            xs={12}
            display="flex"
            justifyContent="flex-end"
            position="absolute"
            top={8}
            right={8}
          >
            <IconButton color="error" onClick={() => handleDeleteFamily(index)}>
              <DeleteIcon />
            </IconButton>
          </Grid>

          <Grid item xs={12} sm={6}>
            <label style={{ marginBottom: '8px', display: 'block' }}>
              First  Name<span style={{ color: 'red' }}>*</span>
            </label>
            <TextField
              value={member.firstName}
              onChange={(e) =>
                handleFamilyChange(index, 'firstName', e.target.value)
              }
              sx={{
                width: '250px',
                '& .MuiInputBase-root': { height: '40px' },
                '& .MuiOutlinedInput-input': { padding: '8px' },
              }}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <label style={{ marginBottom: '8px', display: 'block' }}>
              Last Name<span style={{ color: 'red' }}>*</span>
            </label>
            <TextField
              value={member.lastName}
              onChange={(e) =>
                handleFamilyChange(index, 'lastName', e.target.value)
              }
              sx={{
                width: '250px',
                '& .MuiInputBase-root': { height: '40px' },
                '& .MuiOutlinedInput-input': { padding: '8px' },
              }}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <label style={{ marginBottom: '8px', display: 'block' }}>
              Address
            </label>
            <TextField
              value={member.address}
              onChange={(e) =>
                handleFamilyChange(index, 'address', e.target.value)
              }
              sx={{
                width: '250px',
                '& .MuiInputBase-root': { height: '40px' },
                '& .MuiOutlinedInput-input': { padding: '8px' },
              }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label style={{ marginBottom: '8px', display: 'block' }}>
              District
            </label>
            <TextField
              value={member.district}
              onChange={(e) =>
                handleFamilyChange(index, 'district', e.target.value)
              }
              sx={{
                width: '250px',
                '& .MuiInputBase-root': { height: '40px' },
                '& .MuiOutlinedInput-input': { padding: '8px' },
              }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label style={{ marginBottom: '8px', display: 'block' }}>
              State
            </label>
            <TextField
              value={member.state}
              onChange={(e) =>
                handleFamilyChange(index, 'state', e.target.value)
              }
              sx={{
                width: '250px',
                '& .MuiInputBase-root': { height: '40px' },
                '& .MuiOutlinedInput-input': { padding: '8px' },
              }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            {/* <label
              style={{
                marginBottom: '8px',
                display: 'block',
                marginTop: '-7px',
              }}
            >
              Relation with Employee<span style={{ color: 'red' }}>*</span>
            </label>
            <TextField
              value={member.relation}
              onChange={(e) =>
                handleFamilyChange(index, 'relation', e.target.value)
              }
              sx={{
                width: '250px',
                '& .MuiInputBase-root': { height: '40px' },
                '& .MuiOutlinedInput-input': { padding: '8px' },
              }}
            /> */}
            <FormField label="Relation with Employee" xs={12} sm={12} md={4}>
          <TextField
            select
            id="relation"
            name="relation"
            value={member.relation || ''}
            onChange={(e) =>
                handleFamilyChange(index, 'relation', e.target.value)
              }
            variant="outlined"
            size="small"
            fullWidth
          >
            <MenuItem value="">Select Relation</MenuItem>
            <MenuItem value="Mother">Mother</MenuItem>
            <MenuItem value="Father">Father</MenuItem>
            <MenuItem value="Children">Children</MenuItem>
            <MenuItem value="Spouse">Spouse</MenuItem>
            <MenuItem value="Brother">Brother</MenuItem>
            <MenuItem value="Uncle">Uncle</MenuItem>
            <MenuItem value="Mentor">Mentor</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
          </TextField>
        </FormField>
          </Grid>

          <Grid item xs={12} sm={4}>
            <label
              style={{
                marginBottom: '8px',
                display: 'block',
                marginTop: '-7px',
              }}
            >
              Date of Birth / Age
            </label>
            <TextField
              type="date"
              value={member.dateOfBirth}
              onChange={(e) =>
                handleFamilyChange(index, 'dateOfBirth', e.target.value)
              }
              sx={{
                width: '250px',
                '& .MuiInputBase-root': { height: '40px' },
                '& .MuiOutlinedInput-input': { padding: '8px' },
              }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label
              style={{
                marginBottom: '8px',
                display: 'block',
                marginTop: '-7px',
              }}
            >
              Whether Residing with Him
            </label>
            <TextField
              value={member.residingWithEmployee}
              onChange={(e) =>
                handleFamilyChange(
                  index,
                  'residingWithEmployee',
                  e.target.value
                )
              }
              sx={{
                width: '250px',
                '& .MuiInputBase-root': { height: '40px' },
                '& .MuiOutlinedInput-input': { padding: '8px' },
              }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label
              style={{
                marginBottom: '8px',
                display: 'block',
                marginTop: '-7px',
              }}
            >
              Family Member Aadhaar Number
            </label>
            <TextField
              value={member.aadhaarNumber}
              onChange={(e) =>
                handleFamilyChange(index, 'aadhaarNumber', e.target.value)
              }
              sx={{
                width: '250px',
                '& .MuiInputBase-root': { height: '40px' },
                '& .MuiOutlinedInput-input': { padding: '8px' },
              }}
            />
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

  const renderStep6 = () => (
    <Grid container spacing={3}>
      {nominees.map((nominee, index) => (
        // Make each nominee a Grid item that spans the full row
        <Grid item xs={12} key={index}>
          <Paper
            variant="outlined"
            sx={{
              p: 2,
              bgcolor: "#f9f9f9",
              borderRadius: 2,
              border: "1px solid #ccc",
            }}
          >
            {/* inner container for fields */}
            <Grid container spacing={2} alignItems="flex-start">
            <Grid item xs={12} sm={5}>
  <label
    style={{
      marginBottom: 8,
      display: "block",
      marginTop: -7
    }}
  >
    Nominee Name<span style={{ color: "red" }}>*</span>
  </label>

  <TextField
    select
    fullWidth
    value={nominee.nomineeName || ""}
    onChange={(e) =>
      handleNomineeChange(index, "nomineeName", e.target.value)
    }
    sx={{
      width: 300, // ✅ optional (remove if using full grid width)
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
    <MenuItem value="">-- Select Family Member --</MenuItem>

    {familyMembers.length > 0 ? (
      familyMembers.map((member, fi) => {
        const fullName = `${member.firstName || ""} ${member.lastName || ""}`.trim();

        return (
          <MenuItem key={fi} value={fullName}>
            {fullName}
          </MenuItem>
        );
      })
    ) : (
      <MenuItem disabled>No family members found</MenuItem>
    )}
  </TextField>
</Grid>

              <Grid item xs={12} sm={5}>
                <label style={{ marginBottom: 8, display: "block", marginTop: -7 }}>
                 % of Share
                </label>
                <TextField
                  value={nominee.share ?? ""}
                  onChange={(e) => handleNomineeChange(index, "share", e.target.value)}
                  fullWidth
                  sx={{ "& .MuiInputBase-root": { height: "40px" } }}
                />
              </Grid>

              <Grid item xs={12} sm={2} container justifyContent="flex-end" alignItems="center">
                <IconButton
                  color="error"
                  onClick={() => handleDeleteNominee(index)}
                  sx={{ padding: "4px" }}
                >
                  <DeleteIcon />
                </IconButton>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      ))}

      {/* Add new button on its own row */}
      <Grid item xs={12}>
        <Button variant="outlined" onClick={handleAddNominee}>
          + ADD NEW
        </Button>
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
          <Typography variant="h5">Employee List</Typography>
          <Button variant="contained" onClick={() => setView('form')}>
            Add New Employe
          </Button>
        </Box>
        <div style={{ height: 350, width: '100%' }}>
          <DataGrid
            rows={companies.map((c) => ({
              id: c._id, // DataGrid requires "id"
              ...c,
            }))}
            columns={[
              {
                field: 'employeeName', // Changed from "name" to "employeeName" for clarity
                headerName: 'Employee Name',
                flex: 1,
                renderCell: (params) =>
                  `${params.row.firstName || ''} ${params.row.lastName || ''}`.trim(), // Combine firstName and lastName
              },
              {
                field: 'email',
                headerName: 'Email',
                flex: 1,
              },
              {
                field: 'phone',
                headerName: 'Phone',
                flex: 1,
              },
              {
                field: 'designation',
                headerName: 'Plan',
                flex: 1,
                renderCell: (params) =>
                  params.row.designation?.name ||
                  params.row.designation?.designationName ||
                  '-',
              },
              {
                field: 'actions',
                headerName: 'Actions',
                flex: 1,
                sortable: false,
                align: 'center',
                headerAlign: 'center',
                renderCell: (params) => (
                  <>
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
                      onClick={() => {
                        setDeleteId(params.row._id);
                        setOpenDelete(true);
                      }}
                      color="error"
                      sx={{
                        border: '1px solid ',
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
            pageSizeOptions={[5, 10, 20]}
            initialState={{
              pagination: { paginationModel: { pageSize: 10 } },
            }}
          />
        </div>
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

        <Dialog open={openDelete} onClose={() => setOpenDelete(false)}>
          <Box p={3}>
            <Typography variant="h6" mb={2}>
              Are you sure you want to delete this employee? All data associated
              with this employee will be permanently removed.
            </Typography>

            <Box display="flex" justifyContent="flex-end" gap={2}>
              <Button variant="outlined" onClick={() => handleDelete(false)}>
                No
              </Button>

              <Button
                variant="contained"
                color="error"
                onClick={() => handleDelete(true)}
              >
                Yes
              </Button>
            </Box>
          </Box>
        </Dialog>

        <Dialog
          open={!!selectedCompany}
          onClose={handleClose}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            <Box
              display="flex"
              alignItems="center"
              justifyContent="space-between"
            >
              <span>Employee Details</span>
              <IconButton aria-label="close" onClick={handleClose} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent>
            {selectedCompany && (
              <TableContainer>
                <Table>
                  <TableBody>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Name</TableCell>
                      <TableCell>{selectedCompany.firstName || '-'} {selectedCompany.middleName } {selectedCompany.lastName || '-'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                      <TableCell>{selectedCompany.email || '-'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Phone</TableCell>
                      <TableCell>{selectedCompany.phone || '-'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Gender</TableCell>
                      <TableCell>{selectedCompany.gender || '-'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Date of Birth
                      </TableCell>
                      <TableCell>
                        {selectedCompany.dateOfBirth
                          ? String(selectedCompany.dateOfBirth).split('T')[0]
                          : '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Joining Date
                      </TableCell>
                      <TableCell>
                        {selectedCompany.joiningDate
                          ? String(selectedCompany.joiningDate).split('T')[0]
                          : '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Department</TableCell>
                      <TableCell>
                        {selectedCompany.department?.name ||
                          selectedCompany.department?.departmentName ||
                          '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Designation<span style={{ color: 'red' }}>*</span>
                      </TableCell>
                      <TableCell>
                        {selectedCompany.designation?.name ||
                          selectedCompany.designation?.designationName ||
                          '-'}
                      </TableCell>
                    </TableRow>
                    {/* Additional Personal & Employment Details */}
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Code</TableCell>
                      <TableCell>{selectedCompany.code || '-'}</TableCell>
                    </TableRow>
                    {/* <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Internal ID</TableCell>
                            <TableCell>{selectedCompany.internalId || "-"}</TableCell>
                          </TableRow> */}
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Blood Group
                      </TableCell>
                      <TableCell>{selectedCompany.bloodGroup || '-'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Identity Mark
                      </TableCell>
                      <TableCell>
                        {selectedCompany.identityMark || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Nationality
                      </TableCell>
                      <TableCell>
                        {selectedCompany.nationality || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Father's Name
                      </TableCell>
                      <TableCell>
                        {selectedCompany.fathersName || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Mother's Name
                      </TableCell>
                      <TableCell>
                        {selectedCompany.mothersName || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Marital Status
                      </TableCell>
                      <TableCell>
                        {selectedCompany.maritalStatus || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Date of Marriage
                      </TableCell>
                      <TableCell>
                        {selectedCompany.dateOfMarriage
                          ? String(selectedCompany.dateOfMarriage).split('T')[0]
                          : '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Spouse</TableCell>
                      <TableCell>{selectedCompany.spouse || '-'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Dependents</TableCell>
                      <TableCell>
                        {selectedCompany.numberOfDependents ?? '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Aadhaar</TableCell>
                      <TableCell>
                        {selectedCompany.aadhaarNumber || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>PAN</TableCell>
                      <TableCell>{selectedCompany.pan || '-'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        NASSCOM Reg No
                      </TableCell>
                      <TableCell>
                        {selectedCompany.nasscomRegNo || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Caste</TableCell>
                      <TableCell>{selectedCompany.caste || '-'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Religion</TableCell>
                      <TableCell>{selectedCompany.religion || '-'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Probation Period
                      </TableCell>
                      <TableCell>
                        {selectedCompany.probationPeriod || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Confirmation Date
                      </TableCell>
                      <TableCell>
                        {selectedCompany.confirmationDate
                          ? String(selectedCompany.confirmationDate).split(
                              'T'
                            )[0]
                          : '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Notice Period
                      </TableCell>
                      <TableCell>
                        {selectedCompany.noticePeriod || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Appraisal Date
                      </TableCell>
                      <TableCell>
                        {selectedCompany.appraisalDate
                          ? String(selectedCompany.appraisalDate).split('T')[0]
                          : '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Commitment Completion Date
                      </TableCell>
                      <TableCell>
                        {selectedCompany.commitmentCompletionDate
                          ? String(
                              selectedCompany.commitmentCompletionDate
                            ).split('T')[0]
                          : '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Resignation Letter Date
                      </TableCell>
                      <TableCell>
                        {selectedCompany.resignsLetterDate
                          ? String(selectedCompany.resignsLetterDate).split(
                              'T'
                            )[0]
                          : '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Last Working Day
                      </TableCell>
                      <TableCell>
                        {selectedCompany.resignDateLWD
                          ? String(selectedCompany.resignDateLWD).split('T')[0]
                          : '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Reason For Leaving
                      </TableCell>
                      <TableCell>
                        {selectedCompany.reasonForLeaving || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Date of Death
                      </TableCell>
                      <TableCell>
                        {selectedCompany.dateOfDeath
                          ? String(selectedCompany.dateOfDeath).split('T')[0]
                          : '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Reimbursement Applicable
                      </TableCell>
                      <TableCell>
                        {selectedCompany.isReimbursementApplicable
                          ? 'Yes'
                          : 'No'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Permanent Address
                      </TableCell>
                      <TableCell>
                        {selectedCompany.permanentAddress
                          ? `${selectedCompany.permanentAddress.flat || ''} ${selectedCompany.permanentAddress.building || ''}, ${selectedCompany.permanentAddress.road || ''}, ${selectedCompany.permanentAddress.area || ''}, ${selectedCompany.permanentAddress.city || ''},${selectedCompany.permanentAddress.district || ''}, ${selectedCompany.permanentAddress.state || ''} - ${selectedCompany.permanentAddress.pin || ''}`
                          : '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Residential Address
                      </TableCell>
                      <TableCell>
                        {selectedCompany.residentialAddress
                          ? `${selectedCompany.residentialAddress.flat || ''} ${selectedCompany.residentialAddress.building || ''}, ${selectedCompany.residentialAddress.road || ''}, ${selectedCompany.residentialAddress.area || ''}, ${selectedCompany.residentialAddress.city || ''},${selectedCompany.residentialAddress.district || ''}, ${selectedCompany.residentialAddress.state || ''} - ${selectedCompany.residentialAddress.pin || ''}`
                          : '-'}
                      </TableCell>
                    </TableRow>
                    {selectedCompany.photo && (
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>Photo</TableCell>
                        <TableCell>
                          {selectedCompany.photo ? (
                            <a
                              href={`https://backend.revo.co.in/${selectedCompany.photo.replace(/^public[\\/]+/, '')}`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              View Photo
                            </a>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                      </TableRow>
                    )}
                    {selectedCompany.familyPhoto && (
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>
                          Family Photo
                        </TableCell>
                        <TableCell>
                          {selectedCompany.familyPhoto ? (
                            <a
                              href={`https://backend.revo.co.in/${selectedCompany.photo.replace(/^public[\\/]+/, '')}`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              View Family Photo
                            </a>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                      </TableRow>
                    )}

                    {/* Finance Details */}
                    <TableRow>
                      <TableCell colSpan={2} sx={{ fontWeight: 700 }}>
                        Finance
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Name As Peraccount</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.nameAsPerAccount ||
                          '-'}{' '}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Bank</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.bankName || '-'}{' '}
                        {selectedCompany.financeDetails?.bankBranch
                          ? `(${selectedCompany.financeDetails.bankBranch})`
                          : ''}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Account No</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.salaryAccountNumber ||
                          '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>IFSC Code</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.bankIFSC || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Payment Mode</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.paymentMode || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Account Type</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.accountType || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>PF Applicable</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.pfApplicable || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>PF Number</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.pfNumber || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        PF Joining Date<span style={{ color: 'red' }}>*</span>
                      </TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.pfJoiningDate
                          ? String(
                              selectedCompany.financeDetails.pfJoiningDate
                            ).split('T')[0]
                          : '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>PF Last Date</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.pfLastDate
                          ? String(
                              selectedCompany.financeDetails.pfLastDate
                            ).split('T')[0]
                          : '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>UAN</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.uan || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>ESIC Number</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.esiNumber || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>ESIC Joining Date</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.esiJoiningDate
                          ? String(
                              selectedCompany.financeDetails.esiJoiningDate
                            ).split('T')[0]
                          : '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>ESIC Last Date</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.esiLastDate
                          ? String(
                              selectedCompany.financeDetails.esiLastDate
                            ).split('T')[0]
                          : '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Salary Template</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.salaryTemplate
                          .templateName || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Ward/Circle/Range</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.wardCircleRange || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>LIC Policy Number</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.licPolicyNumber || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Policy Term</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.policyTerm || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>LIC ID</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.licId || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Annual Renewal Date</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.annualRenewalDate
                          ? String(
                              selectedCompany.financeDetails.annualRenewalDate
                            ).split('T')[0]
                          : '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>HRA Applicable</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.isHraApplicable
                          ? 'Yes'
                          : 'No'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Bonus Applicable</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.isBonusApplicable
                          ? 'Yes'
                          : 'No'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Gratuity Applicable</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.isGratuityApplicable
                          ? 'Yes'
                          : 'No'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>LWF Applicable</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.isLwfApplicable
                          ? 'Yes'
                          : 'No'}
                      </TableCell>
                    </TableRow>
                    {/* <TableRow>
                            <TableCell>Registered in PMRPY</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.isRegisteredInPMRPY ? 'Yes' : 'No'}</TableCell>
                          </TableRow> */}
                    <TableRow>
                      <TableCell>Already PF Member</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.isAlreadyMemberOfPF
                          ? 'Yes'
                          : 'No'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Pension Applicable</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.isPensionApplicable
                          ? 'Yes'
                          : 'No'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Pension on Higher Wages</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.isPensionOnHigherWages
                          ? 'Yes'
                          : 'No'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>ESIC Applicable</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.isEsiApplicable
                          ? 'Yes'
                          : 'No'}
                      </TableCell>
                    </TableRow>
                    {/* <TableRow>
                      <TableCell>Educational Qualification</TableCell>
                      <TableCell>{selectedCompany.financeDetails?.educationalQualification || '-'}</TableCell>
                    </TableRow> */}
                    <TableRow>
                      <TableCell>Physically Handicapped</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.isPhysicallyHandicapped
                          ? 'Yes'
                          : 'No'}
                      </TableCell>
                    </TableRow>
                    {/* <TableRow>
                      <TableCell>Category</TableCell>
                      <TableCell>{selectedCompany.financeDetails?.category || '-'}</TableCell>
                    </TableRow> */}
                    <TableRow>
                      <TableCell>No Limit</TableCell>
                      <TableCell>
                        {selectedCompany.financeDetails?.noLimit ? 'Yes' : 'No'}
                      </TableCell>
                    </TableRow>

                    {/* Compensation Details Section */}
                    <TableRow>
                      <TableCell colSpan={2} sx={{ fontWeight: 700 }}>
                        Compensation Details
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell>Monthly Salary</TableCell>
                      <TableCell>
                        {selectedCompany.compensationDetails?.monthlySalary ||
                          '-'}
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell>Yearly Salary</TableCell>
                      <TableCell>
                        {selectedCompany.compensationDetails?.yearlySalary ||
                          '-'}
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell>Employee PF Monthly</TableCell>
                      <TableCell>
                        {selectedCompany.compensationDetails
                          ?.employeePFMonthly ||
                          selectedCompany.compensationDetails?.employeePF ||
                          '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Employee PF Annually</TableCell>
                      <TableCell>
                        {selectedCompany.compensationDetails
                          ?.employeePFAnnually ||
                          (selectedCompany.compensationDetails?.employeePF ||
                            0) * 12}
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell>Employee ESIC Monthly</TableCell>
                      <TableCell>
                        {selectedCompany.compensationDetails
                          ?.employeeESICMonthly ||
                          selectedCompany.compensationDetails?.employeeESIC ||
                          '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Employee ESIC Annually</TableCell>
                      <TableCell>
                        {selectedCompany.compensationDetails
                          ?.employeeESICAnnually ||
                          (selectedCompany.compensationDetails?.employeeESIC ||
                            0) * 12}
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell>Employee MLWF</TableCell>
                      <TableCell>
                        {selectedCompany.compensationDetails?.employeeMlwf ||
                          '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Employer PF Monthly</TableCell>
                      <TableCell>
                        {selectedCompany.compensationDetails
                          ?.employerPFMonthly ||
                          selectedCompany.compensationDetails?.employerPf ||
                          '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Employer PF Annually</TableCell>
                      <TableCell>
                        {selectedCompany.compensationDetails
                          ?.employerPFAnnually ||
                          (selectedCompany.compensationDetails?.employerPf ||
                            0) * 12}
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell>Employer ESIC Monthly</TableCell>
                      <TableCell>
                        {selectedCompany.compensationDetails
                          ?.employerESICMonthly ||
                          selectedCompany.compensationDetails?.employerESIC ||
                          '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Employer ESIC Annually</TableCell>
                      <TableCell>
                        {selectedCompany.compensationDetails
                          ?.employerESICAnnually ||
                          (selectedCompany.compensationDetails?.employerESIC ||
                            0) * 12}
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell>Employer MLWF</TableCell>
                      <TableCell>
                        {selectedCompany.compensationDetails?.employerMlwf ||
                          '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>CTC</TableCell>
                      <TableCell>
                        {selectedCompany.compensationDetails?.ctc || '-'}
                      </TableCell>
                    </TableRow>

                    {/* Other Details */}
                    <TableRow>
                      <TableCell colSpan={2} sx={{ fontWeight: 700 }}>
                        Other
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Recruitment Agency</TableCell>
                      <TableCell>
                        {selectedCompany.otherDetails?.recruitmentAgency || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Work Location</TableCell>
                      <TableCell>
                        {selectedCompany.otherDetails?.workLocation || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Company Vehicle</TableCell>
                      <TableCell>
                        {selectedCompany.otherDetails?.companyVehicle || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Credit Card</TableCell>
                      <TableCell>
                        {selectedCompany.otherDetails?.corpCreditCardNumber ||
                          '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Bank Mandate</TableCell>
                      <TableCell>
                        {selectedCompany.otherDetails?.bankMandate || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Employment Status</TableCell>
                      <TableCell>
                        {selectedCompany.otherDetails?.employmentStatus || '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Transport Route</TableCell>
                      <TableCell>
                        {selectedCompany.otherDetails?.transportRoute || '-'}
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell colSpan={2} sx={{ fontWeight: 700 }}>
                        Compensation Details
                      </TableCell>
                    </TableRow>

                    {/* ✅ CTC */}
                    <TableRow>
                      <TableCell>CTC Monthly</TableCell>
                      <TableCell>
                        {selectedCompany.compensationDetails?.ctcMonthly || '-'}
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell>CTC Yearly</TableCell>
                      <TableCell>
                        {selectedCompany.compensationDetails?.ctcYearly || '-'}
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell colSpan={2} sx={{ fontWeight: 700 }}>
                        Earnings
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell colSpan={2}>
                        {selectedCompany.compensationDetails?.earnings
                          ?.length ? (
                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell>#</TableCell>
                                <TableCell>Name</TableCell>
                                <TableCell>Monthly</TableCell>
                                <TableCell>Yearly</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {selectedCompany.compensationDetails.earnings.map(
                                (e, i) => (
                                  <TableRow key={i}>
                                    <TableCell>{i + 1}</TableCell>
                                    <TableCell>{e.name}</TableCell>
                                    <TableCell>{e.monthly}</TableCell>
                                    <TableCell>{e.yearly}</TableCell>
                                  </TableRow>
                                )
                              )}
                            </TableBody>
                          </Table>
                        ) : (
                          '-'
                        )}
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell colSpan={2} sx={{ fontWeight: 700 }}>
                        Deductions
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell colSpan={2}>
                        {selectedCompany.compensationDetails?.deductions
                          ?.length ? (
                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell>#</TableCell>
                                <TableCell>Name</TableCell>
                                <TableCell>Monthly</TableCell>
                                <TableCell>Yearly</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {selectedCompany.compensationDetails.deductions.map(
                                (d, i) => (
                                  <TableRow key={i}>
                                    <TableCell>{i + 1}</TableCell>
                                    <TableCell>{d.name}</TableCell>
                                    <TableCell>{d.monthly}</TableCell>
                                    <TableCell>{d.yearly}</TableCell>
                                  </TableRow>
                                )
                              )}
                            </TableBody>
                          </Table>
                        ) : (
                          '-'
                        )}
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell colSpan={2} sx={{ fontWeight: 700 }}>
                        Education
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell colSpan={2}>
                        {selectedCompany.otherDetails?.educationalDetails
                          ?.length ? (
                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell>#</TableCell>
                                <TableCell>Qualification</TableCell>
                                <TableCell>University</TableCell>
                                <TableCell>Subject</TableCell>
                                <TableCell>Year</TableCell>
                                <TableCell>Percentage</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {selectedCompany.otherDetails.educationalDetails.map(
                                (e, i) => (
                                  <TableRow key={i}>
                                    <TableCell>{i + 1}</TableCell>
                                    <TableCell>
                                      {e.qualification || '-'}
                                    </TableCell>
                                    <TableCell>{e.university || '-'}</TableCell>
                                    <TableCell>{e.subject || '-'}</TableCell>
                                    <TableCell>{e.year || '-'}</TableCell>
                                    <TableCell>{e.percentage || '-'}</TableCell>
                                  </TableRow>
                                )
                              )}
                            </TableBody>
                          </Table>
                        ) : (
                          '-'
                        )}
                      </TableCell>
                    </TableRow>

                    {/* Family Members */}
                    <TableRow>
                      <TableCell colSpan={2} sx={{ fontWeight: 700 }}>
                        Family Members
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell colSpan={2}>
                        {selectedCompany.familyDetails &&
                        selectedCompany.familyDetails.length > 0 ? (
                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell>#</TableCell>
                                <TableCell>Name</TableCell>
                                <TableCell>Relation</TableCell>
                                <TableCell>DOB</TableCell>
                                <TableCell>Residing</TableCell>
                                <TableCell>Aadhaar</TableCell>
                                <TableCell>Address</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {selectedCompany.familyDetails.map((m, idx) => (
                                <TableRow key={idx}>
                                  <TableCell>{idx + 1}</TableCell>
                                  <TableCell>{m.name || '-'}</TableCell>
                                  <TableCell>{m.relation || '-'}</TableCell>
                                  <TableCell>{m.dateOfBirth || '-'}</TableCell>
                                  <TableCell>
                                    {m.isResidingWith ? 'Yes' : 'No'}
                                  </TableCell>
                                  <TableCell>
                                    {m.aadhaarNumber || '-'}
                                  </TableCell>
                                  <TableCell>
                                    {`${m.address || ''} ${m.district || ''} ${m.state || ''}`.trim() ||
                                      '-'}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        ) : (
                          <span>-</span>
                        )}
                      </TableCell>
                    </TableRow>

                    {/* Nominees */}
                    <TableRow>
                      <TableCell colSpan={2} sx={{ fontWeight: 700 }}>
                        Nominees
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell colSpan={2}>
                        {selectedCompany.nomineeDetails &&
                        selectedCompany.nomineeDetails.length > 0 ? (
                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell sx={{ fontWeight: 'bold' }}>
                                  #
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>
                                  Name
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>
                                  Relation
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>
                                  DOB
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>
                                  Marital
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>
                                  Religion
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>
                                  Father/Husband
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>
                                  Residing
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>
                                  Gratuity %
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>
                                  Aadhaar
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>
                                  Address
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>
                                  Guardian
                                </TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {selectedCompany.nomineeDetails.map((n, idx) => (
                                <TableRow key={idx}>
                                  <TableCell>{idx + 1}</TableCell>
                                  <TableCell>{n.name || '-'}</TableCell>
                                  <TableCell>{n.relation || '-'}</TableCell>
                                  <TableCell>{n.dateOfBirth || '-'}</TableCell>
                                  <TableCell>
                                    {n.maritalStatus || '-'}
                                  </TableCell>
                                  <TableCell>{n.religion || '-'}</TableCell>
                                  <TableCell>
                                    {n.fatherOrHusbandName || '-'}
                                  </TableCell>
                                  <TableCell>
                                    {n.isResidingWith ? 'Yes' : 'No'}
                                  </TableCell>
                                  <TableCell>
                                    {n.gratuityProportion || '-'}
                                  </TableCell>
                                  <TableCell>
                                    {n.aadhaarNumber || '-'}
                                  </TableCell>
                                  <TableCell>
                                    {`${n.address || ''} ${n.district || ''} ${n.state || ''} ${n.pin || ''}`.trim() ||
                                      '-'}
                                  </TableCell>
                                  <TableCell>
                                    {n.guardianName ||
                                    n.guardianRelationWithNominee ||
                                    n.guardianAddress
                                      ? `${n.guardianName || '-'} (${n.guardianRelationWithNominee || '-'}) - ${n.guardianAddress || '-'}`
                                      : '-'}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        ) : (
                          <span>-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </DialogContent>
        </Dialog>
      </Box>
    );
  }

  return (
   <CommonPageLayout title={editId ? "Update Employee" : "Add Employee"}>
  <Button variant="outlined" onClick={() => setView('list')} sx={{ mb: 2 , ml:100,mt: -15}}>
          View All Employes
        </Button>
      {/* <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
        mt={-3}
      >
       <Typography variant="h4" fontWeight="bold">
  {isEditing && editId ? 'Update Employee' : 'Add Employee'}
</Typography>

        <Button variant="outlined" onClick={() => setView('list')}>
          View All Employes
        </Button>
      </Box> */}
      {/* <Paper
        elevation={3}
        sx={{
          p: { xs: 1.5, sm: 2, md: 3 },
          m: { xs: 0.5, sm: 1 },
        }}
      > */}
        <Stepper activeStep={activeStep} sx={{ mb: 2,mt: -2 }}>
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
          id="employee-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (activeStep === steps.length - 1) {
              handleSubmit(e); 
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
          {activeStep === 5 && renderStep6()}

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: { xs: 1, sm: 2 },
              mt: 4,
              flexDirection: { xs: 'column', sm: 'row' },
            }}
          >
            <Button
              disabled={activeStep === 0}
              variant="outlined"
              onClick={handleBack}
              sx={{
                width: { xs: '100%', sm: 'auto' },
                minWidth: '120px',
                height: '40px',
              }}
            >
              Back
            </Button>
              {isEditing && (
      <Button
        variant="outlined"
        color="error"
        onClick={handleCancelEdit}
        sx={{
          width: { xs: '100%', sm: 'auto' },
          minWidth: '120px',
          height: '40px',ml: 90
        }}
      >
        Cancel Edit
      </Button>

             )}
            <Button
              variant="contained"
              color="primary"
              type="submit"
              sx={{
                width: { xs: '100%', sm: 'auto' },
                minWidth: '120px',
                height: '40px',
              }}
            >
              {activeStep === steps.length - 1
                ? editId
                  ? 'Update'
                  : 'Save'
                : 'Next'}
            </Button>

           
          </Box>
        </form>
      {/* </Paper> */}
    </CommonPageLayout>
  );
};

export default Employee;
