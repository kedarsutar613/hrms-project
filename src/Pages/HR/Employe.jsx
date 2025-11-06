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
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CloseIcon from "@mui/icons-material/Close";
import { DepartmentService } from "../../API/HR Services/Department.service";
import { DesignationService } from "../../API/HR Services/Designation.service";
import { PlanService } from "../../API/SuperAdmin/PlanSubcription.Service";
import { CompanyService } from "../../API/SuperAdmin/Company.service";

import { SalaryTemplateService } from "../../API/HR Services/SalaryTemplate.Service";

import { EmployeService } from "../../API/HR Services/Employee.service"

import { toast } from "react-toastify";
import { LocationService } from "../../API/SuperAdmin/Location.service";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css"
import { Bolt } from "@mui/icons-material";
import { ConfigurationsService } from "../../API/HR Services/configurations";



const service = new ConfigurationsService


const employeService = new EmployeService()
const planService = new PlanService();
const salaryTemplateService = new SalaryTemplateService();
const companyService = new CompanyService();


const locationService = new LocationService();
const deptService = new DepartmentService();
const desigService = new DesignationService();


const steps = ["Employee", "Finance", "Salary", "Qualification", "Family", "Nominee"];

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
  basicFixed: 0,
  isPFApplicable: false,
  isESICApplicable: false,
  addBasicToPf: true,
};



const Employee = () => {
  const [plans, setPlans] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [activeStep, setActiveStep] = useState(0);
  const [editId, setEditId] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [view, setView] = useState("form"); // 'form' or 'list'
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

  // Helpers to map state codes <-> names
  const getStateNameByCode = (code) => {
    const s = states.find((x) => x.stateCode === code);
    return s?.stateName || code || "";
  };
  const getStateCodeByName = (name) => {
    const s = states.find((x) => x.stateName === name);
    return s?.stateCode || name || "";
  };

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;

    if (type === "file") {
      setEmployData((prev) => ({
        ...prev,
        [name]: files[0],
      }));
    } else {
      setEmployData((prev) => {
        const isCheckbox = type === 'checkbox';
        const updated = { ...prev, [name]: isCheckbox ? e.target.checked : value };
        let monthlySalary = parseFloat(prev.monthlySalary) || 0;


        if (name === "monthlySalary") {
          const monthly = parseFloat(value) || 0;
          updated.yearlySalary = Math.round(monthly * 12);
          monthlySalary = monthly;
        }

        if (name === "yearlySalary") {
          const yearly = parseFloat(value) || 0;
          monthlySalary = Math.round(yearly / 12);
          updated.monthlySalary = monthlySalary;
        }

        const addBasicToPf = name === 'addBasicToPf' ? e.target.checked : prev.addBasicToPf;
        const templateId = name === "salaryTemplate" ? value : prev.salaryTemplate;
        const selectedTemplateObj = salaryTemplates.find(t => t._id === templateId);

        let pfEligibleSalary = 0;
        let esicEligibleSalary = 0;
        let monthlyBasic = 0;

        if (selectedTemplateObj && monthlySalary > 0) {
          const basicPercentage = parseFloat(selectedTemplateObj.basicPercentage) || 0;
          monthlyBasic = (monthlySalary * basicPercentage) / 100;

          if (addBasicToPf) {
            pfEligibleSalary += monthlyBasic;
          }

          selectedTemplateObj.components.forEach(c => {
            let componentValue = 0;
            const percentage = parseFloat(c.percentage) || 0;
            if (c.basedOn?.toLowerCase() === 'basic') {
              componentValue = (monthlyBasic * percentage) / 100;
            } else { // Default to Gross
              componentValue = (monthlySalary * percentage) / 100;
            }

            if (c.component?.isPFApplicable) {
              pfEligibleSalary += componentValue;
            }
            if (c.component?.isESIApplicable) {
              esicEligibleSalary += componentValue;
            }
          });
        }

        updated.basicFixed = Math.round(monthlyBasic);

        // PF Calculation based on isPFApplicable components
        if (pfEligibleSalary > 0) {
          const pfLimit = companySettings.pfLimit || 15000;
          const pfBase = Math.min(pfEligibleSalary, pfLimit);
          const pfAmount = Math.round(pfBase * 0.12);
          updated.employeePFMonthly = pfAmount;
          updated.employerPFMonthly = pfAmount;
        } else {
          // Fallback to basic if no components are marked for PF
          const pfLimit = companySettings.pfLimit || 15000;
          const pfEligibleAmount = Math.min(monthlyBasic, pfLimit);
          const pfAmount = Math.round(pfEligibleAmount * 0.12);
          updated.employeePFMonthly = pfAmount;
          updated.employerPFMonthly = pfAmount;
        }
        updated.employeePFAnnually = (updated.employeePFMonthly || 0) * 12;
        updated.employerPFAnnually = (updated.employerPFMonthly || 0) * 12;

        // ESIC Calculation based on isESICApplicable components
        const totalForESICCheck = monthlySalary - esicEligibleSalary;

        if (totalForESICCheck > 0 && totalForESICCheck <= 21000 && esicEligibleSalary > 0) {
          updated.employeeESICMonthly = Math.floor((totalForESICCheck * 0.75) / 100);
          updated.employerESICMonthly = Math.floor((totalForESICCheck * 3.25) / 100);
        } else {
          updated.employeeESICMonthly = 0;
          updated.employerESICMonthly = 0;
        }
        // console.log(employeeESICMonthly);
        // console.log(employerESICMonthly);
        updated.employeeESICAnnually = (updated.employeeESICMonthly || 0) * 12;
        updated.employerESICAnnually = (updated.employerESICMonthly || 0) * 12;

        // Rename old fields to new monthly fields for consistency
        updated.employeePF = updated.employeePFMonthly;
        updated.employerPf = updated.employerPFMonthly;
        updated.employeeESIC = updated.employeeESICMonthly;
        updated.employerESIC = updated.employerESICMonthly;

        const yearlySalary = parseFloat(updated.yearlySalary) || 0;
        const employerPfAnnually = parseFloat(updated.employerPFAnnually) || 0;
        const employerESIC = parseFloat(updated.employerESICAnnually) || 0;
        const employerMlwf = parseFloat(updated.employerMlwf) || 0;

        let ctc = yearlySalary + employerMlwf;

        if (config?.pfAddToCTC !== false) {
          ctc += employerPfAnnually;
        }
        if (config?.esicAddToCTC !== false) {
          ctc += employerESIC;
        }

        updated.ctc = Math.round(ctc);
        return updated;
      });

      if (name === "salaryTemplate") {
        fetchgetSalaryTemplatesByDesignationId(value);
      }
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
    fetchDepartments();
    fetchDesignations();
    fetchCompanySettings();
    fetchConfigurations();
    fetchgetSalaryTemplatesByDesignationId();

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
      console.error("Error fetching plans:", err.message);
    }
  };


  const fetchConfigurations = async () => {
    try {
      const response = await service.getconfigurations();
      console.log("📦 Configurations:", response);
      setConfig(response?.data); // assuming your API response structure
    } catch (err) {
      console.error("Error fetching configurations:", err.message);
    }
  };




  const fetchCompanySettings = async () => {
    try {
      const response = await companyService.getCompany();
      setCompanySettings(response.data || { pfLimit: 15000 });
    } catch (err) {
      console.error("Error fetching company settings:", err.message);
    }
  };

  const fetchLocations = async () => {
    try {
      const response = await locationService.getStates();
      // console.log(response?.data)
      setStates(response?.data || []);
    } catch (err) {
      console.error("Error fetching locations:", err.message);
    }
  };

  const fetchDistricts = async (stateCode) => {
    try {
      const response = await locationService.getDistricts(stateCode);
      console.log("Districts :", response?.data)
      setDistricts(response?.data || []);
    } catch (err) {
      console.error("Error fetching districts:", err.message);
    }
  };

  const fetchCountrycode = async () => {
    try {
      const response = await locationService.getCountrycode();
      // console.log("kkpp", response)
      setCountrycode(response?.data || []);
    } catch (err) {
      console.log("Error fetching contrtrycode:", err.message);
    }
  }
  const fetchDepartments = async () => {
    try {
      const res = await deptService.getDepartments();
      setDepartments(res?.data || []);
    } catch (err) {
      console.error("Error fetching departments:", err.message);
    }
  };
  const fetchDesignations = async () => {
    try {
      const res = await desigService.getDesignations();
      console.log("dd", res)
      setDesignations(res?.data || []);
    } catch (err) {
      console.error("Error fetching designations:", err.message);
    }
  };

  const fetchSalaryTemplates = async (designationId) => {
    try {
      if (!designationId) {
        setSalaryTemplates([]);
        return [];
      }

      const res = await salaryTemplateService.getTemplatesByDesignation(designationId);
      console.log("📦 Fetched Templates for designation:", designationId, res);

      // Handle both array or object structure
      const list = Array.isArray(res) ? res : res?.data || [];

      // ✅ Update state
      setSalaryTemplates(list);

      // ✅ Return the list properly
      return list;
    } catch (err) {
      console.error("❌ Error fetching salary templates:", err.message);
      setSalaryTemplates([]);
      return [];
    }
  };


  const fetchgetSalaryTemplatesByDesignationId = async (templateId) => {
    try {
      if (!templateId) {
        console.warn("❌ No salary template selected");
        return;
      }

      const res = await salaryTemplateService.getSalaryTemplateById(templateId);
      console.log("✅ Salary template fetched:", res);

      const data = res.data || [];
      setSelectedTemplate(data);
    } catch (err) {
      console.error("Error fetching salary template:", err);
      setSalaryList([]);
    }
  };


  const fetchCompanies = async () => {
    try {
      const response = await employeService.getEmploye();
      // API already returns array of employees
      setCompanies(response || []);
    } catch (err) {
      console.error("Error fetching employees:", err.message);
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

    // 🖼️ File Uploads
    if (employData.employeePhoto)
      formData.append("photo", employData.employeePhoto);
    if (employData.familyPhoto)
      formData.append("familyPhoto", employData.familyPhoto);

    // 👤 Core Employee Info
    const core = {
      name: employData.name,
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
      isReimbursementApplicable: employData.reimbursementApplicable === "Yes",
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
      address: employData.bankAddress,
      nameAsPerAccount: employData.nameAsPerAccount,
      salaryAccountNumber: employData.salaryAccountNumber,
      paymentMode:
        employData.paymentMode === "Transfer"
          ? "Bank Transfer"
          : employData.paymentMode,
      accountType:
        employData.accountType === "Salary"
          ? "Savings"
          : employData.accountType,
      bankRefNo: employData.bankRefNo,
      wardCircleRange: employData.wardCircleRange,
      licPolicyNumber: employData.licPolicyNumber,
      policyTerm: employData.policyTerm,
      licId: employData.licId,
      annualRenewalDate: employData.annualRenewalDate,
      isHraApplicable: employData.hraApplicable === "Yes",
      isBonusApplicable: employData.bonusApplicable === "Yes",
      isGratuityApplicable: employData.gratuityApplicable === "Yes",
      isLwfApplicable: employData.lwfApplicable === "Yes",
      pfApplicable: employData.pfApplicable,
      isRegisteredInPMRPY: employData.registeredInPMRPY === "Yes",
      isAlreadyMemberOfPF: Boolean(employData.pfMember),
      pfJoiningDate: employData.pfJoiningDate,
      pfNumber: employData.pfNumber,
      pfLastDate: employData.pfLastDate,
      uan: employData.uan,
      isPensionApplicable: employData.pensionApplicable === "Yes",
      isPensionOnHigherWages: employData.pensionOnHigherWages === "Yes",
      isEsiApplicable: employData.esiApplicable === "Yes",
      esiJoiningDate: employData.esiJoiningDate,
      esiNumber: employData.esiNumber,
      esiLastDate: employData.esiLastDate,
      educationalQualification: employData.educationalQualification,
      nationality: employData.nationality,
      isPhysicallyHandicapped: employData.physicallyHandicapped === "Yes",
      category: employData.category,
      noLimit: employData.noLimit === "Yes",
      salaryTemplate: employData.salaryTemplate,

    };

    // 💰 Compensation Details
    const compensationDetails = {
      monthlySalary: employData.monthlySalary || 0,
      yearlySalary: employData.yearlySalary || 0,
      employeePFMonthly: employData.employeePFMonthly || 0,
      employeePFAnnually: employData.employeePFAnnually || 0,
      employeeESICMonthly: employData.employeeESICMonthly || 0,
      employeeESICAnnually: employData.employeeESICAnnually || 0,
      employeeMlwf: employData.employeeMlwf || 0,
      employerPFMonthly: employData.employerPFMonthly || 0,
      employerPFAnnually: employData.employerPFAnnually || 0,
      employerESICMonthly: employData.employerESICMonthly || 0,
      employerESICAnnually: employData.employerESICAnnually || 0,
      employerMlwf: employData.employerMlwf || 0,
      ctc: employData.ctc || 0,
      isPFApplicable: employData.isPFApplicable || false,
      isESICApplicable: employData.isESICApplicable || false,
    };

    // 🧩 Other Details
    const otherDetails = {
      recruitmentAgency: employData.recruitmentAgency,
      workLocation: employData.workLocation,
      companyVehicle: employData.companyVehicle,
      corpCreditCardNumber: employData.corpCreditCard,
      laptops: employData.laptops ? [employData.laptops] : [],
      bankMandate: employData.bankMandate,
      employmentStatus: ["Active", "Inactive", "On Notice", "Terminated"].includes(
        employData.employmentStatus
      )
        ? employData.employmentStatus
        : undefined,
      transportRoute: employData.transportRoute,
      educationalDetails: (Array.isArray(education) ? education : []).map(
        (e, idx) => ({
          srNo: idx + 1,
          qualification: e.qualification,
          university: e.university,
          subject: e.subject,
          year: e.year ? Number(e.year) : undefined,
          percentage: e.percentage,
        })
      ),
    };

    // 👨‍👩‍👧 Family Details
    const familyDetails = (Array.isArray(familyMembers) ? familyMembers : []).map(
      (m, idx) => ({
        srNo: idx + 1,
        name: m.name,
        relation: m.relationWithEmployee,
        dateOfBirth: m.dateOfBirth,
        isResidingWith:
          m.residingWithEmployee === "Yes" || m.residingWithEmployee === true,
        aadhaarNumber: m.aadhaarNumber,
        address: m.address,
        district: m.district,
        state: m.state,
      })
    );

    // 🧾 Nominee Details
    const nomineeDetails = (Array.isArray(nominees) ? nominees : []).map(
      (n, idx) => ({
        srNo: idx + 1,
        name: n.name,
        relation: n.relationWithEmployee,
        dateOfBirth: n.dateOfBirth,
        maritalStatus: n.maritalStatus,
        religion: n.religion,
        fatherOrHusbandName: n.fatherOrHusbandName,
        isResidingWith:
          n.residingWithEmployee === "Yes" || n.residingWithEmployee === true,
        aadhaarNumber: n.aadhaarNumber,
        address: n.address,
        district: n.district,
        state: n.state,
        pin: n.pin,
        gratuityProportion: n.proportionToPratuity,
        guardianName: n.guardianName,
        guardianAddress: n.guardianAddress,
        guardianRelationWithNominee: n.relationWithNominee,
      })
    );

    // 🧱 Append base info
    Object.entries(core).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") formData.append(k, v);
    });

    Object.entries(permanentAddress).forEach(([k, v]) => {
      if (v) formData.append(`permanentAddress.${k}`, v);
    });

    Object.entries(residentialAddress).forEach(([k, v]) => {
      if (v) formData.append(`residentialAddress.${k}`, v);
    });

    // ✅ Conditional append: create vs update
    if (editId) {
      // 🟢 Update mode → append nested keys
      Object.entries(financeDetails).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "")
          formData.append(`financeDetails.${k}`, v);
      });
      Object.entries(compensationDetails).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "")
          formData.append(`compensationDetails.${k}`, v);
      });
      Object.entries(otherDetails).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "")
          formData.append(`otherDetails.${k}`, v);
      });
    } else {
      // 🟡 Create mode → send JSON objects
      formData.append("financeDetails", JSON.stringify(financeDetails));
      formData.append("compensationDetails", JSON.stringify(compensationDetails));
      formData.append("otherDetails", JSON.stringify(otherDetails));
      formData.append("familyDetails", JSON.stringify(familyDetails));
      formData.append("nomineeDetails", JSON.stringify(nomineeDetails));
    }

    // 🧪 Debug
    try {
      const dbg = {};
      formData.forEach((v, k) => {
        dbg[k] = v instanceof File ? `(File: ${v.name})` : v;
      });
      console.log("🧾 Final Employee FormData", dbg);
    } catch { }

    // 🚀 API Call
    try {
      if (!editId && !financeDetails.salaryTemplate) {
        toast.error("Please select a Salary Template in Finance section");
        return;
      }

      if (editId) {
        await employeService.updateEmploye(editId, formData);
        toast.success("Employee updated successfully!");
      } else {
        await employeService.addEmploye(formData);
        toast.success("Employee added successfully!");
      }

      await fetchCompanies();
      setView("list");
    } catch (err) {
      console.error("Full error object:", err);
      toast.error(err.response?.data?.message || "Failed to save employee");
    }
  };



  const handleEdit = async (row) => {
    const formatDate = (d) => (d ? String(d).split("T")[0] : "");

    try {
      const full = await employeService.getEmployeById(row._id);
      const designationId = full.designation?._id || full.designation;

      // ✅ Fetch templates FIRST
      let templates = [];
      if (designationId) {
        templates = await fetchSalaryTemplates(designationId);
        setSalaryTemplates(templates); // 👈 important: update state before setting employee data
      }
      console.log("e", templates)
      const mapped = {
        // ✳️ Core Info
        name: full.name || "",
        code: full.code || "",
        email: full.email || "",
        phone: full.phone || "",
        gender: full.gender || "",
        department: full.department?._id || full.department || "",
        designation: designationId || "",
        joiningDate: formatDate(full.joiningDate),
        appraisalDate: formatDate(full.appraisalDate),
        reason: full.reasonForLeaving || "",

        // ✳️ Permanent Address
        permFlat: full.permanentAddress?.flat || "",
        permPremiseOrBuilding: full.permanentAddress?.building || "",
        permRoadStreetLane: full.permanentAddress?.road || "",
        permAreaLocation: full.permanentAddress?.area || "",
        permTownCityDistrict: full.permanentAddress?.city || "",
        permPincode: full.permanentAddress?.pin || "",
        permState: full.permanentAddress?.state || "",
        townCityDistrict: full.permanentAddress?.district || "",

        // ✳️ Residential Address
        flat: full.residentialAddress?.flat || "",
        building: full.residentialAddress?.building || "",
        road: full.residentialAddress?.road || "",
        area: full.residentialAddress?.area || "",
        city: full.residentialAddress?.city || "",
        pin: full.residentialAddress?.pin || "",
        state: full.residentialAddress?.state || "",

        // ✳️ Finance Info
        bankName: full.financeDetails?.bankName || "",
        bankBranch: full.financeDetails?.bankBranch || "",
        bankIFSC: full.financeDetails?.bankIFSC || "",
        salaryAccountNumber: full.financeDetails?.salaryAccountNumber || "",
        salaryTemplate:
          full.financeDetails?.salaryTemplate?._id ||
          full.financeDetails?.salaryTemplate ||
          "",

        // ✳️ Compensation Details
        monthlySalary: full.compensationDetails?.monthlySalary ?? 0,
        yearlySalary: full.compensationDetails?.yearlySalary ?? 0,
        employeePFMonthly: full.compensationDetails?.employeePF ?? 0,
        employeePFAnnually: (full.compensationDetails?.employeePF ?? 0) * 12,
        employeeESICMonthly: full.compensationDetails?.employeeESIC ?? 0,
        employeeESICAnnually: (full.compensationDetails?.employeeESIC ?? 0) * 12,
        employeeMlwf: full.compensationDetails?.employeeMlwf ?? 0,
        employerPFMonthly: full.compensationDetails?.employerPf ?? 0,
        employerPFAnnually: (full.compensationDetails?.employerPf ?? 0) * 12,
        employerESICMonthly: full.compensationDetails?.employerESIC ?? 0,
        employerESICAnnually: (full.compensationDetails?.employerESIC ?? 0) * 12,
        employerMlwf: full.compensationDetails?.employerMlwf ?? 0,
        ctc: full.compensationDetails?.ctc ?? 0,
        isPFApplicable: full.compensationDetails?.isPFApplicable ?? false,
        isESICApplicable: full.compensationDetails?.isESICApplicable ?? false,
      };


      // ✅ Update the form data AFTER templates are in state
      setEmployData(mapped);

      setEditId(full._id || row._id);
      setView("form");
      setActiveStep(0);

    } catch (err) {
      console.error("❌ Failed to load employee for edit", err);
      toast.error("Failed to load employee for edit");
    }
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
      console.log("Deleting employee with ID:", id);
      toast.error("Employee ID is missing");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this employee?")) return;

    try {
      await employeService.deleteEmploye(id);
      toast.success("Employee deleted successfully!");
      fetchCompanies(); // refresh list
    } catch (err) {
      console.error("Error deleting employee:", err.response?.data || err.message);
      toast.error(err.response?.data?.message || "Failed to delete employee");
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


  const handleView = async (row) => {
    try {
      const full = await employeService.getEmployeById(row._id);
      console.log("ed", full)
      // If financeDetails has salaryTemplate as id, fetch template name
      const salaryTemplateId = full?.financeDetails?.salaryTemplate;
      if (salaryTemplateId && typeof salaryTemplateId === 'string') {
        try {
          const tpl = await salaryTemplateService.getTemplateById(salaryTemplateId);
          // normalize to object if wrapped
          const templateObj = tpl?.data || tpl;
          if (templateObj && templateObj.templateName) {
            full.salaryTemplate = { templateName: templateObj.templateName };
          }
        } catch { }
      }
      setSelectedCompany(full);
    } catch (e) {
      console.error('Failed to load employee details', e);
      toast.error('Failed to load employee details');
    }
  };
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
  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setEmployData((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };




  const renderStep1 = () => (
    <Grid container spacing={3}>
      {/* Row 1 */}
      <Grid container spacing={3} justifyContent="flex-start">
        {/* Code */}
        <Grid item>
          <label htmlFor="aadhaarNumber" style={{ marginBottom: '8px', display: 'block' }}>
            Aadhaar Number<span style={{ color: 'red' }}>*</span>
          </label>

          <TextField
            id="aadhaarNumber"
            name="aadhaarNumber"
            value={employData.aadhaarNumber}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '200px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>


        <Grid item>
          <label htmlFor="code" style={{ marginBottom: '8px', display: 'block' }}>Code<span style={{ color: 'red' }}>*</span></label>
          <TextField
            id="code"
            name="code"
            value={employData.code}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '100px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>

        {/* Internal ID */}
        {/* <Grid item>
          <label htmlFor="internalId" style={{ marginBottom: '8px', display: 'block' }}>Internal ID<span style={{ color: 'red' }}>*</span></label>
          <TextField
            id="internalId"
            name="internalId"
            value={employData.internalId || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '100px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid> */}
        {/* Name */}
        <Grid item>
          <label htmlFor="companyName" style={{ marginBottom: '8px', display: 'block' }}>Employee Name<span style={{ color: 'red' }}>*</span></label>
          <TextField
            id="name"
            name="name"
            value={employData.name}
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

      <div
        style={{
          display: 'block',
          marginTop: '-10px',
          marginLeft: '0',
          marginBottom: '2px',
          fontSize: '18px',
          fontWeight: 700,
          color: '#444',
          textAlign: 'left',
          width: '100%',
        }}
      >
        Permanent Address
      </div>






      {/* <Grid item>
     <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>Flat</label>
    <TextField
      id="permFlat"
      name="permFlat"
      value={employData.permFlat}
      variant="outlined"
      onChange={handleChange}
 
      sx={{ width: '180px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
    />
  </Grid> */}
      {/* <Grid item>
     <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>Road</label>
    <TextField
      id="permRoadStreetLane"
      name="permRoadStreetLane"
      value={employData.permRoadStreetLane}
      variant="outlined"
      onChange={handleChange}

      sx={{ width: '200px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
    />
  </Grid> */}
      <Grid item>
        <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>Flat / Building Name</label>
        <TextField
          id="permPremiseOrBuilding"
          name="permPremiseOrBuilding"
          value={employData.permPremiseOrBuilding}
          variant="outlined"
          onChange={handleChange}

          sx={{ width: '230px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        />
      </Grid>

      {/* <Grid container  marginTop={-1}> */}
      <Grid item>
        <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>Area</label>
        <TextField
          id="permAreaLocation"
          name="permAreaLocation"
          value={employData.permAreaLocation}
          variant="outlined"
          onChange={handleChange}

          sx={{ width: '230px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        />
      </Grid>
      <Grid item>
        <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>City</label>
        <TextField
          id="permTownCityDistrict"
          name="permTownCityDistrict"
          value={employData.permTownCityDistrict}
          onChange={handleChange}
          sx={{
            width: "170px",
            "& .MuiInputBase-root": { height: "40px" },
            "& .MuiOutlinedInput-input": { padding: "8px" },
          }}
        />
      </Grid>
      <Grid item>
        <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>PIN</label>
        <TextField
          id="permPincode"
          name="permPincode"
          value={employData.permPincode}
          variant="outlined"
          onChange={handleChange}

          sx={{ width: '100px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        />
      </Grid>


      <Grid item>
        <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>State</label>
        <TextField
          id="permState"
          name="permState"
          select
          value={employData.permState || ""}
          onChange={(e) => {
            const selectedState = e.target.value;
            setEmployData(prev => ({
              ...prev,
              permState: selectedState,
              permTownCityDistrict: "",
            }));
            fetchDistricts(selectedState);
          }}

          sx={{ width: '180px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        >
          {states.map(s => <MenuItem key={s.stateCode} value={s.stateCode}>{s.stateName}</MenuItem>)}
        </TextField>
      </Grid>
      <Grid item>
        <label htmlFor="townCityDistrict" style={{ marginBottom: '5px', display: 'block', marginTop: '-14px' }}>
          District
        </label>
        <TextField
          id="townCityDistrict"
          name="townCityDistrict"
          select
          value={employData.townCityDistrict || ""}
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



      <label htmlFor="flat" style={{
        marginBottom: '2px', display: 'block', marginTop: "70px", marginLeft: "-190px", fontSize: '18px',
        fontWeight: 700,
      }}>Residential Address</label>
      <FormControlLabel
        control={
          <Checkbox
            checked={employData.resSameAsPerm || false}
            onChange={(e) => {
              const checked = e.target.checked;
              setEmployData((prev) => {
                if (!checked) {
                  // Unchecked → clear residential fields
                  return {
                    ...prev,
                    resSameAsPerm: false,
                    flat: "",
                    area: "",
                    city: "",
                    pin: "",
                    state: "",
                    townCityDistrict: "",
                  };
                }

                // Checked → copy permanent → residential
                return {
                  ...prev,
                  resSameAsPerm: true,
                  flat: prev.permPremiseOrBuilding || "",
                  area: prev.permAreaLocation || "",
                  city: prev.permTownCityDistrict || "",
                  pin: prev.permPincode || "",
                  state: prev.permState || "",
                  townCityDistrict: prev.permDistrict || "",
                };
              });
            }}
          />
        }
        label="Same as Permanent Address"
        sx={{ mb: 1, mt: "60px", marginLeft: "20px" }}
      />



      <Grid container spacing={3} marginTop={-3}>

        <Grid item>
          <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>Flat/Building Name</label>
          <TextField
            id="flat"
            name="flat"
            value={employData.flat}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '230px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>
        {/*
        <Grid item>
          <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>Building</label>
          <TextField
            id="building"
            name="building"
            value={employData.building}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '230px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid> */}
        {/* <Grid item>
          <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>Road</label>
          <TextField
            id="road"
            name="road"
            value={employData.road}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '230px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid> */}

        <Grid item >
          <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block' }}>Area</label>
          <TextField
            id="area"
            name="area"
            value={employData.area}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '230px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>
        <Grid item>
          <label htmlFor="flat" style={{ marginBottom: '5px', display: 'block', marginTop: '4px' }}>City</label>
          <TextField
            id="city"
            name="city"
            value={employData.city}
            onChange={handleChange}
            sx={{ width: '170px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>
        <Grid item>
          <label htmlFor="flat" style={{ marginBottom: '8px', display: 'block', marginTop: '2px' }}>PIN</label>
          <TextField
            id="pin"
            name="pin"
            value={employData.pin}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '100px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>


        <Grid item>
          <label
            htmlFor="state"
            style={{ marginBottom: "8px", display: "block", marginTop: '2px' }}
          >
            State
          </label>
          <TextField
            id="state"
            name="state"
            select
            value={employData.state || ""}
            onChange={(e) => {
              const selectedStateCode = e.target.value;
              setEmployData((prev) => ({
                ...prev,
                state: selectedStateCode,
                district: "",
              }));
              fetchDistricts(selectedStateCode);
            }}
            variant="outlined"
            sx={{
              width: "200px",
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
          <label htmlFor="townCityDistrict" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>
            District
          </label>
          <TextField
            id="townCityDistrict"
            name="townCityDistrict"
            select
            value={employData.townCityDistrict || ""}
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


      </Grid>


      <label htmlFor="flat" style={{
        marginBottom: '8px', display: 'block', fontSize: '18px',
        fontWeight: 700,
      }}>Employee / HR Details</label>
      <Grid container spacing={3} marginTop={-1}>

        {/* Extra Employee / HR Fields */}

        {/* Email */}
        <Grid item>
          <label htmlFor="email" style={{ marginBottom: '8px', display: 'block', marginTop: '-8px' }}>Email<span style={{ color: 'red' }}>*</span></label>
          <TextField
            id="email"
            name="email"
            value={employData.email || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '250px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>

        <Grid item>
          <label htmlFor="department" style={{ marginBottom: '8px', display: 'block', marginTop: '-8px' }}>Department<span style={{ color: 'red' }}>*</span></label>
          <TextField
            select
            id="department"
            name="department"
            value={employData.department || ""}
            onChange={handleChange}
            sx={{ width: '180px', '& .MuiInputBase-root': { height: '40px' } }}
          >
            {departments.map(d => (
              <MenuItem key={d._id} value={d._id}>{d.name || d.departmentName}</MenuItem>
            ))}
          </TextField>
        </Grid>

        <Grid item>
          <label htmlFor="designation" style={{ marginBottom: '8px', display: 'block', marginTop: '-8px' }}>Designation<span style={{ color: 'red' }}>*</span></label>
          <TextField
            select
            id="designation"
            name="designation"
            value={employData.designation || ""}
            onChange={(e) => {
              handleChange(e); // updates employData.designation
              const designationId = e.target.value; // 👈 this is g._id
              fetchSalaryTemplates(designationId); // 👈 pass id to API
              setEmployData((prev) => ({ ...prev, salaryTemplate: "" }));
            }}
            sx={{ width: "240px", "& .MuiInputBase-root": { height: "40px" } }}
          >
            {designations.map((g) => (
              <MenuItem key={g._id} value={g._id}>
                {g.name || g.designationName}
              </MenuItem>
            ))}
          </TextField>

        </Grid>

        {/* Date of Birth */}
        <Grid item>
          <label htmlFor="dateOfBirth" style={{ marginBottom: '8px', display: 'block', marginTop: '-8px' }}>Date of Birth</label>
          <TextField
            id="dateOfBirth"
            name="dateOfBirth"
            type="date"
            value={employData.dateOfBirth || ""}
            onChange={handleChange}
            variant="outlined"
            InputLabelProps={{ shrink: true }}
            sx={{ width: '160px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* PAN */}
        <Grid item>
          <label htmlFor="pan" style={{ marginBottom: '8px', display: 'block', marginTop: '-8px' }}>PAN Number</label>
          <TextField
            id="pan"
            name="pan"
            value={employData.pan || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '160px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* NASSCOM Reg No */}
        <Grid item>
          <label htmlFor="nasscomRegNo" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>NASSCOM Reg Number</label>
          <TextField
            id="nasscomRegNo"
            name="nasscomRegNo"
            value={employData.nasscomRegNo || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '190px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Gender */}
        <Grid item>
          <label htmlFor="gender" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Gender</label>
          <TextField
            select
            id="gender"
            name="gender"
            value={employData.gender || ""}
            onChange={handleChange}
            sx={{ width: '180px', '& .MuiInputBase-root': { height: '40px' } }}
          >
            <MenuItem value="Male">Male</MenuItem>
            <MenuItem value="Female">Female</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
          </TextField>
        </Grid>

        {/* Marital Status */}
        <Grid item>
          <label htmlFor="maritalStatus" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Marital Status</label>
          <TextField
            select
            id="maritalStatus"
            name="maritalStatus"
            value={employData.maritalStatus || ""}
            onChange={handleChange}
            sx={{ width: '180px', '& .MuiInputBase-root': { height: '40px' } }}
          >
            <MenuItem value="Single">Single</MenuItem>
            <MenuItem value="Married">Married</MenuItem>
            <MenuItem value="Divorced">Divorced</MenuItem>
            <MenuItem value="Widowed">Widowed</MenuItem>
          </TextField>
        </Grid>

        {/* Father's Name */}
        <Grid item>
          <label htmlFor="fatherName" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Father's Name</label>
          <TextField
            id="fatherName"
            name="fatherName"
            value={employData.fatherName || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '210px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Mother's Name */}
        <Grid item>
          <label htmlFor="motherName" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Mother's Name</label>
          <TextField
            id="motherName"
            name="motherName"
            value={employData.motherName || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '210px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Caste
        <Grid item>
          <label htmlFor="caste" style={{ marginBottom: '8px', display: 'block' }}>Caste</label>
          <TextField
            id="caste"
            name="caste"
            value={employData.caste || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid> */}

        {/* Religion */}
        <Grid item>
          <label htmlFor="religion" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Religion</label>
          <TextField
            id="religion"
            name="religion"
            value={employData.religion || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '180px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Blood Group */}
        <Grid item>
          <label
            htmlFor="bloodGroup"
            style={{
              marginBottom: '8px',
              display: 'block',
              fontWeight: 500,
              color: '#444',
              marginTop: '-14px'
            }}
          >
            Blood Group
          </label>

          <TextField
            select
            id="bloodGroup"
            name="bloodGroup"
            value={employData.bloodGroup || ""}
            onChange={handleChange}
            variant="outlined"
            fullWidth
            sx={{
              width: '150px',
              '& .MuiInputBase-root': { height: '40px' },
              '& .MuiOutlinedInput-input': { padding: '8px' },
            }}
          >
            <MenuItem value="">Select Blood Group</MenuItem>
            <MenuItem value="A+">A+</MenuItem>
            <MenuItem value="A-">A-</MenuItem>
            <MenuItem value="B+">B+</MenuItem>
            <MenuItem value="B-">B-</MenuItem>
            <MenuItem value="AB+">AB+</MenuItem>
            <MenuItem value="AB-">AB-</MenuItem>
            <MenuItem value="O+">O+</MenuItem>
            <MenuItem value="O-">O-</MenuItem>
          </TextField>
        </Grid>

        {/* Nationality */}
        <Grid item>
          <label
            htmlFor="nationality"
            style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}
          >
            Nationality
          </label>
          <TextField
            select
            id="nationality"
            name="nationality"
            value={employData.nationality || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{
              width: '180px',
              '& .MuiInputBase-root': { height: '40px' },
            }}
          >
            <MenuItem value="Indian">Indian</MenuItem>
            <MenuItem value="Non-Indian">Non-Indian</MenuItem>
          </TextField>
        </Grid>


        {/* Date of Marriage */}
        <Grid item>
          <label htmlFor="dateOfMarriage" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Date of Marriage</label>
          <TextField
            id="dateOfMarriage"
            name="dateOfMarriage"
            type="date"
            value={employData.dateOfMarriage || ""}
            onChange={handleChange}
            variant="outlined"
            InputLabelProps={{ shrink: true }}
            sx={{ width: '180px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>


        {/* Spouse */}
        <Grid item>
          <label htmlFor="spouse" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Spouse</label>
          <TextField
            id="spouse"
            name="spouse"
            value={employData.spouse || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '220px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* No of Dependents */}
        <Grid item>
          <label htmlFor="noOfDependents" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Number of Dependents</label>
          <TextField
            id="noOfDependents"
            name="noOfDependents"
            value={employData.noOfDependents || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '190px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        <Grid item>
          <label htmlFor="spouse" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Phone Number<span style={{ color: 'red' }}>*</span></label>
          <TextField
            id="phone"
            name="phone"
            value={employData.phone || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '200px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>




        {/* Notice Period */}
        <Grid item>
          <label htmlFor="noticePeriod" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Notice Period</label>
          <TextField
            id="noticePeriod"
            name="noticePeriod"
            value={employData.noticePeriod || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '150px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Joining Date */}
        <Grid item>
          <label htmlFor="joiningDate" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Joining Date<span style={{ color: 'red' }}>*</span></label>
          <TextField
            id="joiningDate"
            name="joiningDate"
            type="date"
            value={employData.joiningDate || ""}
            onChange={handleChange}
            variant="outlined"
            InputLabelProps={{ shrink: true }}
            sx={{ width: '200px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Probation Period */}
        <Grid item>
          <label htmlFor="probationPeriod" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Probation Period</label>
          <TextField
            id="probationPeriod"
            name="probationPeriod"
            value={employData.probationPeriod || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '160px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Confirmation Date */}
        <Grid item>
          <label htmlFor="confirmationDate" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Confirmation Date</label>
          <TextField
            id="confirmationDate"
            name="confirmationDate"
            type="date"
            value={employData.confirmationDate || ""}
            onChange={handleChange}
            variant="outlined"
            InputLabelProps={{ shrink: true }}
            sx={{ width: '160px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Resignation Letter Date */}
        <Grid item>
          <label htmlFor="resignationLetterDate" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Resignation Letter Date</label>
          <TextField
            id="resignationLetterDate"
            name="resignationLetterDate"
            type="date"
            value={employData.resignationLetterDate || ""}
            onChange={handleChange}
            variant="outlined"
            InputLabelProps={{ shrink: true }}
            sx={{ width: '170px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Resignation Date (LWD) */}
        <Grid item>
          <label htmlFor="lastWorkingDate" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Resignation Date (LWD)</label>
          <TextField
            id="lastWorkingDate"
            name="lastWorkingDate"
            type="date"
            value={employData.lastWorkingDate || ""}
            onChange={handleChange}
            variant="outlined"
            InputLabelProps={{ shrink: true }}
            sx={{ width: '170px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Appraisal Date */}
        <Grid item>
          <label htmlFor="appraisalDate" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Appraisal Date</label>
          <TextField
            id="appraisalDate"
            name="appraisalDate"
            type="date"
            value={employData.appraisalDate || ""}
            onChange={handleChange}
            variant="outlined"
            InputLabelProps={{ shrink: true }}
            sx={{ width: '160px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        <Grid item>
          <label htmlFor="photo" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Employe Photo<span style={{ color: 'red' }}>*</span></label>

          <Button
            variant="contained"
            component="label"
            sx={{ width: '200px', height: '40px' }}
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
                  setEmployData(prev => ({
                    ...prev,
                    employeePhoto: file
                  }));
                }
              }}
            />

          </Button>

          {employData.employeePhoto instanceof File && (
            <Typography variant="body2" mt={1}>
              {employData.employeePhoto.name}
            </Typography>
          )}

        </Grid>

        <Grid item>
          <label htmlFor="photo" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Family Photo</label>

          <Button
            variant="contained"
            component="label"
            sx={{ width: '200px', height: '40px' }}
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
                  setEmployData(prev => ({
                    ...prev,
                    familyPhoto: file
                  }));
                }
              }}
            />

          </Button>

          {employData.familyPhoto instanceof File && (
            <Typography variant="body2" mt={1}>
              {employData.familyPhoto.name}
            </Typography>
          )}

        </Grid>


        {/* Reason */}
        <Grid item>
          <label htmlFor="reason" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Reason</label>
          <TextField
            id="reason"
            name="reason"
            value={employData.reason || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Date of Death */}
        <Grid item>
          <label htmlFor="dateOfDeath" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Date of Death</label>
          <TextField
            id="dateOfDeath"
            name="dateOfDeath"
            type="date"
            value={employData.dateOfDeath || ""}
            onChange={handleChange}
            variant="outlined"
            InputLabelProps={{ shrink: true }}
            sx={{ width: '190px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Commitment Completion Date */}
        <Grid item>
          <label htmlFor="commitmentCompletionDate" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Commitment Completion Date</label>
          <TextField
            id="commitmentCompletionDate"
            name="commitmentCompletionDate"
            type="date"
            value={employData.commitmentCompletionDate || ""}
            onChange={handleChange}
            variant="outlined"
            InputLabelProps={{ shrink: true }}
            sx={{ width: '240px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Identity Mark */}
        <Grid item>
          <label htmlFor="identityMark" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Identity Mark</label>
          <TextField
            id="identityMark"
            name="identityMark"
            value={employData.identityMark || ""}
            onChange={handleChange}
            variant="outlined"
            sx={{ width: '190px', '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        {/* Reimbursement Applicable */}
        <Grid item>
          <FormControlLabel
            control={
              <Checkbox
                id="reimbursementApplicable"
                name="reimbursementApplicable"
                checked={employData.reimbursementApplicable === "Yes"}
                onChange={(e) =>
                  handleChange({
                    target: {
                      name: "reimbursementApplicable",
                      value: e.target.checked ? "Yes" : "No",
                    },
                  })
                }
                color="primary"
              />
            }
            label="Reimbursement Applicable"
            sx={{
              '& .MuiFormControlLabel-label': {
                fontWeight: 500,
                color: '#444',
              },
              mt: 3,
            }}
          />
        </Grid>



      </Grid>


    </Grid>
  );

  const renderStep2 = () => (
    <Grid container spacing={3}>
      {/* Row 6 - Bank Details */}

      <Grid item>
        <label htmlFor="salaryTemplate" style={{ marginBottom: '8px', display: 'block' }}>Salary Template<span style={{ color: 'red' }}>*</span></label>
        <TextField
          select
          id="salaryTemplate"
          name="salaryTemplate"
          value={employData.salaryTemplate || ""}
          onChange={handleChange}
          sx={{ width: '230px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        >
          {salaryTemplates.length > 0 ? (
            salaryTemplates.map((t) => (
              <MenuItem key={t._id} value={t._id}>{t.templateName}</MenuItem>
            ))
          ) : (
            <MenuItem disabled>{employData.designation ? 'No templates for designation' : 'Select designation first'}</MenuItem>
          )}
        </TextField>
      </Grid>
      <Grid item>
        <label htmlFor="bankName" style={{ marginBottom: '8px', display: 'block' }}>Bank Name<span style={{ color: 'red' }}>*</span></label>
        <TextField
          id="bankName"
          name="bankName"
          value={employData.bankName || ""}
          onChange={handleChange}
          sx={{ width: '230px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        />
      </Grid>
      <Grid item>
        <label htmlFor="bankBranch" style={{ marginBottom: '8px', display: 'block' }}>Bank Branch</label>
        <TextField
          id="bankBranch"
          name="bankBranch"
          value={employData.bankBranch || ""}
          onChange={handleChange}
          sx={{ width: '200px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        />
      </Grid>

      <Grid item>
        <label htmlFor="bankIFSC" style={{ marginBottom: '8px', display: 'block' }}>Bank IFSC<span style={{ color: 'red' }}>*</span></label>
        <TextField
          id="bankIFSC"
          name="bankIFSC"
          value={employData.bankIFSC || ""}
          onChange={handleChange}
          sx={{ width: '150px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        />
      </Grid>
      <Grid item>
        <label htmlFor="bankAddress" style={{ marginBottom: '8px', display: 'block', marginTop: '-15px' }}>Bank Address</label>
        <TextField
          id="bankAddress"
          name="bankAddress"
          value={employData.bankAddress || ""}
          onChange={handleChange}
          sx={{ width: '220px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        />
      </Grid>
      <Grid item>
        <label htmlFor="nameAsPerAccount" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Name as per A/C</label>
        <TextField
          id="nameAsPerAccount"
          name="nameAsPerAccount"
          value={employData.nameAsPerAccount || ""}
          onChange={handleChange}
          sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        />
      </Grid>



      <Grid item>
        <label htmlFor="salaryAccountNumber" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Salary A/C Number</label>
        <TextField
          id="salaryAccountNumber"
          name="salaryAccountNumber"
          value={employData.salaryAccountNumber || ""}
          onChange={handleChange}
          sx={{ width: '230px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        />
      </Grid>
      <Grid item>
        <label htmlFor="paymentMode" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Payment Mode</label>
        <TextField
          select
          id="paymentMode"
          name="paymentMode"
          value={employData.paymentMode || ""}
          onChange={handleChange}
          sx={{ width: '150px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        >
          <MenuItem value="Cash">Cash</MenuItem>
          <MenuItem value="Cheque">Cheque</MenuItem>
          <MenuItem value="Transfer">Bank Transfer</MenuItem>
        </TextField>
      </Grid>
      <Grid item>
        <label htmlFor="accountType" style={{ marginBottom: '8px', display: 'block', marginTop: '-10px' }}>A/C Type</label>
        <TextField
          select
          id="accountType"
          name="accountType"
          value={employData.accountType || ""}
          onChange={handleChange}
          sx={{ width: '130px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        >
          <MenuItem value="Savings">Savings</MenuItem>
          <MenuItem value="Current">Current</MenuItem>
          <MenuItem value="Salary">Salary</MenuItem>
        </TextField>

      </Grid>

      {/* Row 7 - LIC Details */}

      <Grid item>
        <label htmlFor="bankRefNo" style={{ marginBottom: '8px', display: 'block', marginTop: '-10px' }}>Bank Ref No</label>
        <TextField
          id="bankRefNo"
          name="bankRefNo"
          value={employData.bankRefNo || ""}
          onChange={handleChange}
          sx={{ width: '150px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        />
      </Grid>
      <Grid item>
        <label htmlFor="wardCircleRange" style={{ marginBottom: '8px', display: 'block', marginTop: '-10px' }}>Ward/Circle/Range</label>
        <TextField
          id="wardCircleRange"
          name="wardCircleRange"
          value={employData.wardCircleRange || ""}
          onChange={handleChange}
          sx={{ width: '230px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        />
      </Grid>
      <Grid item>
        <label htmlFor="licPolicyNumber" style={{ marginBottom: '8px', display: 'block', marginTop: '-10px' }}>LIC Policy Number</label>
        <TextField
          id="licPolicyNumber"
          name="licPolicyNumber"
          value={employData.licPolicyNumber || ""}
          onChange={handleChange}
          sx={{ width: '230px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        />
      </Grid>


      {/* Row 8 - LIC Extra */}

      <Grid item>
        <label htmlFor="policyTerm" style={{ marginBottom: '8px', display: 'block', marginTop: '-10px' }}>Policy Term</label>
        <TextField
          id="policyTerm"
          name="policyTerm"
          value={employData.policyTerm || ""}
          onChange={handleChange}
          sx={{ width: '230px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        />
      </Grid>
      <Grid item>
        <label htmlFor="licId" style={{ marginBottom: '8px', display: 'block', marginTop: '-10px' }}>LIC ID</label>
        <TextField
          id="licId"
          name="licId"
          value={employData.licId || ""}
          onChange={handleChange}
          sx={{ width: '130px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        />
      </Grid>
      <Grid item>
        <label htmlFor="annualRenewalDate" style={{ marginBottom: '8px', display: 'block', marginTop: '-10px' }}>Annual Renewal Date</label>
        <TextField
          type="date"
          id="annualRenewalDate"
          name="annualRenewalDate"
          value={employData.annualRenewalDate || ""}
          onChange={handleChange}
          InputLabelProps={{ shrink: true }}
          sx={{ width: '170px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        />
      </Grid>


      {/* Row 9 - HRA, Bonus, Gratuity, LWF */}

      <Grid item>
        <FormControlLabel
          control={
            <Checkbox
              id="hraApplicable"
              name="hraApplicable"
              checked={employData.hraApplicable === "Yes"} // checked when Yes
              onChange={(e) =>
                handleChange({
                  target: {
                    name: "hraApplicable",
                    value: e.target.checked ? "Yes" : "No",
                  },
                })
              }
            />
          }
          label="HRA Applicable"
          sx={{ marginTop: '12px' }}
        />
      </Grid>

      <Grid item>
        <FormControlLabel
          control={
            <Checkbox
              id="bonusApplicable"
              name="bonusApplicable"
              checked={employData.bonusApplicable === "Yes"} // checked when Yes
              onChange={(e) =>
                handleChange({
                  target: {
                    name: "bonusApplicable",
                    value: e.target.checked ? "Yes" : "No",
                  },
                })
              }
            />
          }
          label="Bonus Applicable"
          sx={{ marginTop: '12px' }}
        />
      </Grid>

      <Grid item>
        <FormControlLabel
          control={
            <Checkbox
              id="gratuityApplicable"
              name="gratuityApplicable"
              checked={employData.gratuityApplicable === "Yes"} // checked when Yes
              onChange={(e) =>
                handleChange({
                  target: {
                    name: "gratuityApplicable",
                    value: e.target.checked ? "Yes" : "No",
                  },
                })
              }
            />
          }
          label="Gratuity Applicable"
          sx={{ marginTop: '12px' }}
        />
      </Grid>





      <Grid item>
        <FormControlLabel
          control={
            <Checkbox
              id="lwfApplicable"
              name="lwfApplicable"
              checked={employData.lwfApplicable === "Yes"} // checked when Yes
              onChange={(e) =>
                handleChange({
                  target: {
                    name: "lwfApplicable",
                    value: e.target.checked ? "Yes" : "No",
                  },
                })
              }
            />
          }
          label="LWF Applicable"
          sx={{ marginTop: '-5px' }}
        />
      </Grid>


      <Grid item>
        <label htmlFor="pfApplicable" style={{ marginBottom: '8px', display: 'block', marginTop: '-10px' }}>PF Applicable</label>
        <TextField
          select
          id="pfApplicable"
          name="pfApplicable"
          value={employData.pfApplicable || ""}
          onChange={handleChange}
          sx={{ width: '230px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        >
          <MenuItem value="Enabled">Enabled</MenuItem>
          <MenuItem value="Disabled">Disabled</MenuItem>
          <MenuItem value="International Worker">International Worker</MenuItem>
        </TextField>
      </Grid>


      {/* Row 10 - Education & Personal */}
      {/* <Grid container spacing={3} marginTop={-1}> */}
      <Grid item>
        <label htmlFor="educationalQualification" style={{ marginBottom: '8px', display: 'block', marginTop: '-10px' }}>Educational Qualification</label>
        <TextField
          id="educationalQualification"
          name="educationalQualification"
          value={employData.educationalQualification || ""}
          onChange={handleChange}
          sx={{ width: '170px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        />
      </Grid>
      <Grid item>
        <label htmlFor="nationality" style={{ marginBottom: '8px', display: 'block', marginTop: '-10px' }}>
          Nationality
        </label>
        <TextField
          select
          id="nationality"
          name="nationality"
          value={employData.nationality || ""}
          onChange={handleChange}
          sx={{
            width: '150px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
        >
          <MenuItem value="">Select Nationality</MenuItem>
          <MenuItem value="Indian">Indian</MenuItem>
          <MenuItem value="Non-Indian">Non-Indian</MenuItem>
        </TextField>
      </Grid>
      <Grid item>
        <FormControlLabel
          control={
            <Checkbox
              id="physicallyHandicapped"
              name="physicallyHandicapped"
              checked={employData.physicallyHandicapped === "Yes"} // checked when Yes
              onChange={(e) =>
                handleChange({
                  target: {
                    name: "physicallyHandicapped",
                    value: e.target.checked ? "Yes" : "No",
                  },
                })
              }
            />
          }
          label="Physically Handicapped"
          sx={{ marginTop: '20px' }}
        />
      </Grid>



      <Grid item>
        <label htmlFor="category" style={{ marginBottom: '8px', display: 'block', marginTop: '-10px' }}>Category</label>
        <TextField
          id="category"
          name="category"
          value={employData.category || ""}
          onChange={handleChange}
          sx={{ width: '230px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        />
      </Grid>
      {/* <Grid item>
            <label htmlFor="registeredInPMRPY" style={{ marginBottom: '8px', display: 'block' }}>Registered in PMRPY</label>
            <TextField
              select
              id="registeredInPMRPY"
              name="registeredInPMRPY"
              value={employData.registeredInPMRPY || ""}
              onChange={handleChange}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            >
              <MenuItem value="Yes">Yes</MenuItem>
              <MenuItem value="No">No</MenuItem>
            </TextField>


        {/* Row 11 - PF Details */}

      <Grid item>
        <label htmlFor="pfMember" style={{ marginBottom: '8px', display: 'block', marginTop: '-10px' }}>If already member, enter PF</label>
        <TextField
          id="pfMember"
          name="pfMember"
          value={employData.pfMember || ""}
          onChange={handleChange}
          sx={{ width: '200px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        />
      </Grid>
      {/* <Grid item>
            <label htmlFor="pfJoiningDate" style={{ marginBottom: '8px', display: 'block' }}>PF Joining Date</label>
            <TextField
              type="date"
              id="pfJoiningDate"
              name="pfJoiningDate"
              value={employData.pfJoiningDate || ""}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid> */}
      <Grid item>
        <label htmlFor="pfNumber" style={{ marginBottom: '8px', display: 'block', marginTop: '-10px' }}>PF Number</label>
        <TextField
          id="pfNumber"
          name="pfNumber"
          value={employData.pfNumber || ""}
          onChange={handleChange}
          sx={{ width: '150px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        />
      </Grid>



      {/* <Grid item>
            <label htmlFor="pfLastDate" style={{ marginBottom: '8px', display: 'block' }}>PF Last Date</label>
            <TextField
              type="date"
              id="pfLastDate"
              name="pfLastDate"
              value={employData.pfLastDate || ""}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid> */}
      <Grid item>
        <label htmlFor="uan" style={{ marginBottom: '8px', display: 'block', marginTop: '-10px' }}>UAN</label>
        <TextField
          id="uan"
          name="uan"
          value={employData.uan || ""}
          onChange={handleChange}
          sx={{ width: '150px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        />
      </Grid>
      <Grid item>
        <FormControlLabel
          control={
            <Checkbox
              id="pensionApplicable"
              name="pensionApplicable"
              checked={employData.pensionApplicable === "Yes"} // checked when Yes
              onChange={(e) =>
                handleChange({
                  target: {
                    name: "pensionApplicable",
                    value: e.target.checked ? "Yes" : "No",
                  },
                })
              }
            />
          }
          label="Pension Applicable"
          sx={{ marginTop: '12px' }}
        />
      </Grid>




      <Grid item>
        <FormControlLabel
          control={
            <Checkbox
              checked={employData.noLimitChecked || false}
              onChange={(e) =>
                setEmployData({
                  ...employData,
                  noLimitChecked: e.target.checked,
                  noLimit: e.target.checked ? "" : employData.noLimit,
                })
              }
              color="primary"
            />
          }
          label="No Limit"
          sx={{ mb: 1, display: "block" }}
        />

        {/* <TextField
              id="noLimit"
              name="noLimit"
              value={employData.noLimit || ""}
              onChange={handleChange}
              disabled={employData.noLimitChecked || false} // disable input if checkbox is checked
              placeholder="Enter value"
              sx={{
                width: "330px",
                "& .MuiInputBase-root": { height: "40px" },
                "& .MuiOutlinedInput-input": { padding: "8px" },
              }}
            /> */}
      </Grid>

      <Grid item>
        <FormControlLabel
          control={
            <Checkbox
              id="esiApplicable"
              name="esiApplicable"
              checked={employData.esiApplicable === "Yes"} // checked if Yes
              onChange={(e) =>
                handleChange({
                  target: {
                    name: "esiApplicable",
                    value: e.target.checked ? "Yes" : "No",
                  },
                })
              }
            />
          }
          label="ESI Applicable"
          sx={{ mb: 1 }}
        />
      </Grid>
      <Grid item>
        <FormControlLabel
          control={
            <Checkbox
              id="pensionOnHigherWages"
              name="pensionOnHigherWages"
              checked={employData.pensionOnHigherWages === "Yes"} // checked if Yes
              onChange={(e) =>
                handleChange({
                  target: {
                    name: "pensionOnHigherWages",
                    value: e.target.checked ? "Yes" : "No",
                  },
                })
              }
            />
          }
          label="Pension on Higher Wages"
          sx={{ mb: 1 }}
        />
      </Grid>


      {/* <Grid item>
            <label htmlFor="esiJoiningDate" style={{ marginBottom: '8px', display: 'block' }}>ESI Joining Date</label>
            <TextField
              type="date"
              id="esiJoiningDate"
              name="esiJoiningDate"
              value={employData.esiJoiningDate || ""}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid> */}
      <Grid item>
        <label htmlFor="esiNumber" style={{ marginBottom: '8px', display: 'block', marginTop: '-10px' }}>ESI Number</label>
        <TextField
          id="esiNumber"
          name="esiNumber"
          value={employData.esiNumber || ""}
          onChange={handleChange}
          sx={{ width: '150px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
        />
      </Grid>
      {/* <Grid item>
            <label htmlFor="esiLastDate" style={{ marginBottom: '8px', display: 'block' }}>ESI Last Date</label>
            <TextField
              type="date"
              id="esiLastDate"
              name="esiLastDate"
              value={employData.esiLastDate || ""}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid> */}


    </Grid>
  );

  const renderStep3 = () => (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold", color: "#333" }}>
        Salary Structure
      </Typography>

      {/* Show template info */}
      {selectedTemplate && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
            Template: {selectedTemplate.templateName}
          </Typography>
          <Typography variant="body2">
            Basic : {selectedTemplate.basicPercentage || 0}%
          </Typography>
        </Box>
      )}

      <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 3 }}>
        <Table>
          <TableBody>
            {/* ✅ Dynamic components from template */}
            {selectedTemplate?.components?.length > 0 && (
              <>
                <TableRow>
                  <TableCell sx={{ fontWeight: "bold" }}>Component Name</TableCell>
                  <TableCell sx={{ fontWeight: "bold" }}>Based On</TableCell>
                  <TableCell sx={{ fontWeight: "bold" }}>Is ESICApplicable</TableCell>
                  <TableCell sx={{ fontWeight: "bold" }}>Is PFApplicable</TableCell>


                  <TableCell sx={{ fontWeight: "bold" }}>Percentage</TableCell>
                </TableRow>

                {selectedTemplate.components.map((c, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      {c.component?.componentName || "—"}
                    </TableCell>
                    <TableCell>{c.basedOn || "—"}</TableCell>
                     <TableCell>{c.isESIApplicable ? "Yes" : "No"}</TableCell>
    <TableCell>{c.isPFApplicable ? "Yes" : "No"}</TableCell>
                    <TableCell>{c.percentage ? `${c.percentage}%` : "—"}</TableCell>
                  </TableRow>
                ))}
              </>
            )}








          </TableBody>
        </Table>
      </TableContainer>

      <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 3 }}>
        <Table>
          <TableBody>

            <Grid item xs={12} sm={3} sx={{ ml: 2 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={employData.isPFApplicable}
                    onChange={handleCheckboxChange}
                    name="is Employer PF"
                  />
                }
                label="Is Employer PF"
              />
            </Grid>
            <Grid item xs={12} sm={3} sx={{ mt: -5, ml: 25 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={employData.isESICApplicable}
                    onChange={handleCheckboxChange}
                    name="isESICApplicable"
                  />
                }
                label="Is ESIC Applicable"
              />
            </Grid>
            <Grid  sx={{ mt: -5.5, ml: 50 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={employData.addBasicToPf}
                    onChange={handleCheckboxChange}
                    name="addBasicToPf"
                  />
                }
                label="Add Basic to PF"
              />
            </Grid>


            {/* Row 1 */}
            <TableRow>
              <TableCell>Monthly Salary</TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  type="number"
                  name="monthlySalary"
                  value={employData.monthlySalary || 0}
                  onChange={handleChange}
                  size="small"
                />
              </TableCell>
              <TableCell>Yearly Salary</TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  type="number"
                  name="yearlySalary"
                  value={employData.yearlySalary || 0}
                  onChange={handleChange}
                  size="small"
                />
              </TableCell>
            </TableRow>

            {/* Row 2 - PF */}
            <TableRow>
              <TableCell>Employee PF Monthly</TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  type="number"
                  name="employeePFMonthly"
                  value={employData.employeePFMonthly || 0}
                  onChange={handleChange}
                  size="small"
                  disabled={config && config.pfAddToCTC === false} // 👈 disable if false
                />
              </TableCell>
              <TableCell>Employee PF Annually</TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  type="number"
                  name="employeePFAnnually"
                  value={employData.employeePFAnnually || 0}
                  onChange={handleChange}
                  size="small"
                  disabled
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Employer PF Monthly</TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  type="number"
                  name="employerPFMonthly"
                  value={employData.employerPFMonthly || 0}
                  onChange={handleChange}
                  size="small"
                  disabled={config && config.pfAddToCTC === false} // 👈 disable if false
                />
              </TableCell>
              <TableCell>Employer PF Annually</TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  type="number"
                  name="employerPFAnnually"
                  value={employData.employerPFAnnually || 0}
                  onChange={handleChange}
                  size="small"
                  disabled
                />
              </TableCell>
            </TableRow>

            {/* Row 3 - MLWF */}
            <TableRow>
              <TableCell>Employee MLWF</TableCell>
              <TableCell colSpan={1}>
                <TextField
                  fullWidth
                  type="number"
                  name="employeeMlwf"
                  value={employData.employeeMlwf || 0}
                  onChange={handleChange}
                  size="small"
                  disabled={config && config.mlwfAddToCTC === false} // 👈 disable if false
                />
              </TableCell>
              <TableCell >Employer MLWF</TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  type="number"
                  name="employerMlwf"
                  value={employData.employerMlwf || 0}
                  onChange={handleChange}
                  size="small"
                  disabled={config && config.mlwfAddToCTC === false} // 👈 disable if false
                />
              </TableCell>
            </TableRow>

            {/* Row 4 - ESIC */}
            <TableRow>
              <TableCell>Employee ESIC Monthly</TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  type="number"
                  name="employeeESICMonthly"
                  value={employData.employeeESICMonthly || 0}
                  onChange={handleChange}
                  size="small"
                  disabled={config && config.esicAddToCTC === false} // 👈 disable if false
                />
              </TableCell>
              <TableCell>Employee ESIC Annually</TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  type="number"
                  name="employeeESICAnnually"
                  value={employData.employeeESICAnnually || 0}
                  onChange={handleChange}
                  size="small"
                  disabled
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Employer ESIC Monthly</TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  type="number"
                  name="employerESICMonthly"
                  value={employData.employerESICMonthly || 0}
                  onChange={handleChange}
                  size="small"
                  disabled={config && config.esicAddToCTC === false} // 👈 disable if false
                />
              </TableCell>
              <TableCell>Employer ESIC Annually</TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  type="number"
                  name="employerESICAnnually"
                  value={employData.employerESICAnnually || 0}
                  onChange={handleChange}
                  size="small"
                  disabled
                />
              </TableCell>
            </TableRow>

            {/* Row 5 - CTC */}
            <TableRow>
              <TableCell>CTC</TableCell>
              <TableCell colSpan={4} >
                <TextField
                  fullWidth
                  type="number"
                  name="ctc"
                  value={employData.ctc || 0}
                  onChange={handleChange}
                  size="small" 
                  
                />
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    </Box>



  );




  const renderStep4 = () => (

    <Grid container spacing={3}>


      <Grid container spacing={3} marginTop={-1}>
        <Grid item>
          <label htmlFor="recruitmentAgency" style={{ marginBottom: '8px', display: 'block' }}>Recruitment Agency</label>
          <TextField
            id="recruitmentAgency"
            name="recruitmentAgency"
            value={employData.recruitmentAgency || ""}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '230px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>

        {/* <Grid item>
          <label htmlFor="companyVehicle" style={{ marginBottom: '8px', display: 'block' }}>Company Vehicle</label>
          <TextField
            id="companyVehicle"
            name="companyVehicle"
            value={employData.companyVehicle || ""}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid> */}

        <Grid item>
          <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>Bank Mandate</label>
          <TextField
            id="bankMandate"
            name="bankMandate"
            value={employData.bankMandate || ""}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '230px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid>
      </Grid>

      {/* Row 6 - Corp Credit Card, Employment Status, Transport Route */}
      <Grid container spacing={3} marginTop={-1}>
        {/* <Grid item>
          <label htmlFor="corpCreditCard" style={{ marginBottom: '8px', display: 'block' }}>Corp Credit Card Number</label>
          <TextField
            id="corpCreditCard"
            name="corpCreditCard"
            value={employData.corpCreditCard || ""}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid> */}

        {/* <Grid item>
          <label htmlFor="employmentStatus" style={{ marginBottom: '8px', display: 'block' }}>Employment Status</label>
          <TextField
            id="employmentStatus"
            name="employmentStatus"
            value={employData.employmentStatus || ""}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid> */}

        {/* <Grid item>
          <label htmlFor="transportRoute" style={{ marginBottom: '8px', display: 'block' }}>Transport Route</label>
          <TextField
            id="transportRoute"
            name="transportRoute"
            value={employData.transportRoute || ""}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid> */}
      </Grid>

      {/* Row 7 - Laptops and Work Location */}
      <Grid container spacing={3} marginTop={-1}>
        {/* <Grid item>
          <label htmlFor="laptops" style={{ marginBottom: '8px', display: 'block' }}>Laptops</label>
          <TextField
            id="laptops"
            name="laptops"
            value={employData.laptops || ""}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid> */}

        {/* <Grid item>
          <label htmlFor="workLocation" style={{ marginBottom: '8px', display: 'block' }}>Work Location</label>
          <TextField
            id="workLocation"
            name="workLocation"
            value={employData.workLocation || ""}
            variant="outlined"
            onChange={handleChange}
            sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
          />
        </Grid> */}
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
            <label style={{ marginBottom: "8px", display: "block" }}>Qualification<span style={{ color: 'red' }}>*</span></label>
            <TextField
              value={edu.qualification}
              onChange={(e) => handleEducationChange(index, "qualification", e.target.value)}
              sx={{ width: "130px", "& .MuiInputBase-root": { height: "40px" } }}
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

          {/* <Grid item xs={12} sm={4}>
      <label style={{ marginBottom: "8px", display: "block" }}>Subject</label>
      <TextField
        value={edu.subject}
        onChange={(e) => handleEducationChange(index, "subject", e.target.value)}
        sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" } }}
      />
    </Grid> */}

          <Grid item xs={12} sm={4}>
            <label style={{ marginBottom: "8px", display: "block" }}>Year</label>
            <TextField
              value={edu.year}
              onChange={(e) => handleEducationChange(index, "year", e.target.value)}
              sx={{ width: "130px", "& .MuiInputBase-root": { height: "40px" } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label style={{ marginBottom: "8px", display: "block" }}>Percentage</label>
            <TextField
              value={edu.percentage}
              onChange={(e) => handleEducationChange(index, "percentage", e.target.value)}
              sx={{ width: "130px", "& .MuiInputBase-root": { height: "40px" } }}
            />
          </Grid>

          <Grid item xs={12} display="flex" justifyContent="space-between" alignItems="center">
            {/* <strong>Education {index + 1}</strong> */}
            <strong>Education</strong>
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
            <label style={{ marginBottom: "8px", display: "block" }}>Family Member Name<span style={{ color: 'red' }}>*</span></label>
            <TextField
              value={member.name}
              onChange={(e) => handleFamilyChange(index, "name", e.target.value)}
              sx={{ width: '300px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <label style={{ marginBottom: "8px", display: "block" }}>Address</label>
            <TextField
              value={member.address}
              onChange={(e) => handleFamilyChange(index, "address", e.target.value)}
              sx={{ width: '300px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label style={{ marginBottom: "8px", display: "block" }}>District</label>
            <TextField
              value={member.district}
              onChange={(e) => handleFamilyChange(index, "district", e.target.value)}
              sx={{ width: '200px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label style={{ marginBottom: "8px", display: "block" }}>State</label>
            <TextField
              value={member.state}
              onChange={(e) => handleFamilyChange(index, "state", e.target.value)}
              sx={{ width: '200px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label style={{ marginBottom: "8px", display: "block", marginTop: '-7px' }}>Relation with Employee<span style={{ color: 'red' }}>*</span></label>
            <TextField
              value={member.relationWithEmployee}
              onChange={(e) => handleFamilyChange(index, "relationWithEmployee", e.target.value)}
              sx={{ width: '230px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label style={{ marginBottom: "8px", display: "block", marginTop: '-7px' }}>Date of Birth / Age</label>
            <TextField
              type="date"
              value={member.dateOfBirth}
              onChange={(e) => handleFamilyChange(index, "dateOfBirth", e.target.value)}
              sx={{ width: '160px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label style={{ marginBottom: "8px", display: "block", marginTop: '-7px' }}>Whether Residing with Him</label>
            <TextField
              value={member.residingWithEmployee}
              onChange={(e) => handleFamilyChange(index, "residingWithEmployee", e.target.value)}
              sx={{ width: '230px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label style={{ marginBottom: "8px", display: "block", marginTop: '-7px' }}>Family Member Aadhaar Number</label>
            <TextField
              value={member.aadhaarNumber}
              onChange={(e) => handleFamilyChange(index, "aadhaarNumber", e.target.value)}
              sx={{ width: '200px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} display="flex" justifyContent="space-between" alignItems="center" marginLeft={110}>
            <strong>Family Member</strong>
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

  const renderStep6 = () => (

    <Grid container spacing={3}>
      {/* Your existing company fields */}

      {nominees.map((nominee, index) => (
        <Grid container spacing={3} key={index} marginTop={2} padding={2}
          border="1px solid #ccc"
          borderRadius="8px"
          position="relative"
          bgcolor="#f9f9f9">


          <Grid item xs={12} sm={6}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>Nominee Name<span style={{ color: 'red' }}>*</span></label>
            <TextField

              value={nominee.name}
              onChange={(e) => handleNomineeChange(index, "name", e.target.value)}

              sx={{ width: '300px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>Address</label>
            <TextField

              value={nominee.address}
              onChange={(e) => handleNomineeChange(index, "address", e.target.value)}
              sx={{ width: '280px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>District</label>
            <TextField

              value={nominee.district}
              onChange={(e) => handleNomineeChange(index, "district", e.target.value)}
              sx={{ width: '200px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>State</label>
            <TextField

              value={nominee.state}
              onChange={(e) => handleNomineeChange(index, "state", e.target.value)}
              sx={{ width: '200px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>PIN</label>
            <TextField

              value={nominee.pin}
              onChange={(e) => handleNomineeChange(index, "pin", e.target.value)}
              sx={{ width: '130px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Relation with Employee<span style={{ color: 'red' }}>*</span></label>
            <TextField

              value={nominee.relationWithEmployee}
              onChange={(e) => handleNomineeChange(index, "relationWithEmployee", e.target.value)}
              sx={{ width: '240px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Date of Birth<span style={{ color: 'red' }}>*</span></label>
            <TextField
              l
              type="date"
              InputLabelProps={{ shrink: true }}
              value={nominee.dateOfBirth}
              onChange={(e) => handleNomineeChange(index, "dateOfBirth", e.target.value)}
              sx={{ width: '160px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Proportion to Pratuity</label>
            <TextField

              value={nominee.proportionToPratuity}
              onChange={(e) => handleNomineeChange(index, "proportionToPratuity", e.target.value)}
              sx={{ width: '230px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Marital Status</label>
            <TextField

              value={nominee.maritalStatus}
              onChange={(e) => handleNomineeChange(index, "maritalStatus", e.target.value)}
              sx={{ width: '180px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }} llWidth
            />
          </Grid>

          {/* <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>Religion</label>
            <TextField

              value={nominee.religion}
              onChange={(e) => handleNomineeChange(index, "religion", e.target.value)}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid> */}

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Father's/Husband's Name</label>
            <TextField

              value={nominee.fatherOrHusbandName}
              onChange={(e) => handleNomineeChange(index, "fatherOrHusbandName", e.target.value)}
              sx={{ width: '230px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Residing with Employee</label>
            <TextField

              value={nominee.residingWithEmployee}
              onChange={(e) => handleNomineeChange(index, "residingWithEmployee", e.target.value)}
              sx={{ width: '230px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>

          {/* <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>Guardian Name</label>
            <TextField

              value={nominee.guardianName}
              onChange={(e) => handleNomineeChange(index, "guardianName", e.target.value)}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid> */}

          {/* <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>Guardian Address</label>
            <TextField

              value={nominee.guardianAddress}
              onChange={(e) => handleNomineeChange(index, "guardianAddress", e.target.value)}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid> */}

          {/* <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block' }}>Relation with Nominee</label>
            <TextField

              value={nominee.relationWithNominee}
              onChange={(e) => handleNomineeChange(index, "relationWithNominee", e.target.value)}
              sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid> */}

          <Grid item xs={12} sm={4}>
            <label htmlFor="bankMandate" style={{ marginBottom: '8px', display: 'block', marginTop: '-14px' }}>Nominee's Aadhaar Number</label>
            <TextField

              value={nominee.aadhaarNumber}
              onChange={(e) => handleNomineeChange(index, "aadhaarNumber", e.target.value)}
              sx={{ width: '200px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
            />
          </Grid>
          <Grid item xs={12} display="flex" justifyContent="space-between" alignItems="center" marginLeft={110} marginTop={-9}>
            <strong>Nominee </strong>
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



  if (view === "list") {
    return (
      <Box p={3}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h5">Employies List</Typography>
          <Button variant="contained" onClick={() => setView('form')}>Add New Employe</Button>
        </Box>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow >
                <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>Employee Name</TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>Email</TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>Phone</TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>Plan</TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>Actions</TableCell>
              </TableRow>

            </TableHead>
            <TableBody>
              {companies.map((c) => (
                <TableRow key={c._id}>
                  <TableCell>{c.name}</TableCell>
                  <TableCell>{c.email}</TableCell>
                  <TableCell>{c.phone}</TableCell>
                  <TableCell>{c.designation?.name || "-"}</TableCell>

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

              {/* Employee Details Dialog Model*/}
              <Dialog open={!!selectedCompany} onClose={handleClose} maxWidth="md" fullWidth>
                <DialogTitle>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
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
                            <TableCell>{selectedCompany.name || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                            <TableCell>{selectedCompany.email || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Phone</TableCell>
                            <TableCell>{selectedCompany.phone || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Gender</TableCell>
                            <TableCell>{selectedCompany.gender || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Date of Birth</TableCell>
                            <TableCell>{selectedCompany.dateOfBirth ? String(selectedCompany.dateOfBirth).split('T')[0] : "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Joining Date</TableCell>
                            <TableCell>{selectedCompany.joiningDate ? String(selectedCompany.joiningDate).split('T')[0] : "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Department</TableCell>
                            <TableCell>{selectedCompany.department?.name || selectedCompany.department?.departmentName || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Designation<span style={{ color: 'red' }}>*</span></TableCell>
                            <TableCell>{selectedCompany.designation?.name || selectedCompany.designation?.designationName || "-"}</TableCell>
                          </TableRow>
                          {/* Additional Personal & Employment Details */}
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Code</TableCell>
                            <TableCell>{selectedCompany.code || "-"}</TableCell>
                          </TableRow>
                          {/* <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Internal ID</TableCell>
                            <TableCell>{selectedCompany.internalId || "-"}</TableCell>
                          </TableRow> */}
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Blood Group</TableCell>
                            <TableCell>{selectedCompany.bloodGroup || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Identity Mark</TableCell>
                            <TableCell>{selectedCompany.identityMark || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Nationality</TableCell>
                            <TableCell>{selectedCompany.nationality || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Father's Name</TableCell>
                            <TableCell>{selectedCompany.fathersName || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Mother's Name</TableCell>
                            <TableCell>{selectedCompany.mothersName || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Marital Status</TableCell>
                            <TableCell>{selectedCompany.maritalStatus || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Date of Marriage</TableCell>
                            <TableCell>{selectedCompany.dateOfMarriage ? String(selectedCompany.dateOfMarriage).split('T')[0] : "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Spouse</TableCell>
                            <TableCell>{selectedCompany.spouse || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Dependents</TableCell>
                            <TableCell>{selectedCompany.numberOfDependents ?? "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Aadhaar</TableCell>
                            <TableCell>{selectedCompany.aadhaarNumber || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>PAN</TableCell>
                            <TableCell>{selectedCompany.pan || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>NASSCOM Reg No</TableCell>
                            <TableCell>{selectedCompany.nasscomRegNo || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Caste</TableCell>
                            <TableCell>{selectedCompany.caste || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Religion</TableCell>
                            <TableCell>{selectedCompany.religion || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Probation Period</TableCell>
                            <TableCell>{selectedCompany.probationPeriod || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Confirmation Date</TableCell>
                            <TableCell>{selectedCompany.confirmationDate ? String(selectedCompany.confirmationDate).split('T')[0] : "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Notice Period</TableCell>
                            <TableCell>{selectedCompany.noticePeriod || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Appraisal Date</TableCell>
                            <TableCell>{selectedCompany.appraisalDate ? String(selectedCompany.appraisalDate).split('T')[0] : "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Commitment Completion Date</TableCell>
                            <TableCell>{selectedCompany.commitmentCompletionDate ? String(selectedCompany.commitmentCompletionDate).split('T')[0] : "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Resignation Letter Date</TableCell>
                            <TableCell>{selectedCompany.resignsLetterDate ? String(selectedCompany.resignsLetterDate).split('T')[0] : "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Last Working Day</TableCell>
                            <TableCell>{selectedCompany.resignDateLWD ? String(selectedCompany.resignDateLWD).split('T')[0] : "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Reason For Leaving</TableCell>
                            <TableCell>{selectedCompany.reasonForLeaving || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Date of Death</TableCell>
                            <TableCell>{selectedCompany.dateOfDeath ? String(selectedCompany.dateOfDeath).split('T')[0] : "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Reimbursement Applicable</TableCell>
                            <TableCell>{selectedCompany.isReimbursementApplicable ? 'Yes' : 'No'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Permanent Address</TableCell>
                            <TableCell>{selectedCompany.permanentAddress ? `${selectedCompany.permanentAddress.flat || ''} ${selectedCompany.permanentAddress.building || ''}, ${selectedCompany.permanentAddress.road || ''}, ${selectedCompany.permanentAddress.area || ''}, ${selectedCompany.permanentAddress.city || ''}, ${selectedCompany.permanentAddress.state || ''} - ${selectedCompany.permanentAddress.pin || ''}` : '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Residential Address</TableCell>
                            <TableCell>{selectedCompany.residentialAddress ? `${selectedCompany.residentialAddress.flat || ''} ${selectedCompany.residentialAddress.building || ''}, ${selectedCompany.residentialAddress.road || ''}, ${selectedCompany.residentialAddress.area || ''}, ${selectedCompany.residentialAddress.city || ''}, ${selectedCompany.residentialAddress.state || ''} - ${selectedCompany.residentialAddress.pin || ''}` : '-'}</TableCell>
                          </TableRow>
                          {selectedCompany.photo && (
                            <TableRow>
                              <TableCell sx={{ fontWeight: 600 }}>Photo</TableCell>
                              <TableCell>
                                {selectedCompany.photo ? (
                                  <a href={`https://backend.revo.co.in/${selectedCompany.photo.replace(/^public[\\/]+/, '')}`} target="_blank" rel="noreferrer">View Photo</a>
                                ) : '-'}
                              </TableCell>
                            </TableRow>
                          )}
                          {selectedCompany.familyPhoto && (
                            <TableRow>
                              <TableCell sx={{ fontWeight: 600 }}>Family Photo</TableCell>
                              <TableCell>
                                {selectedCompany.familyPhoto ? (
                                  <a href={`https://backend.revo.co.in/${selectedCompany.photo.replace(/^public[\\/]+/, '')}`} target="_blank" rel="noreferrer">View Family Photo</a>
                                ) : '-'}

                              </TableCell>
                            </TableRow>
                          )}

                          {/* Finance Details */}
                          <TableRow>
                            <TableCell colSpan={2} sx={{ fontWeight: 700 }}>Finance</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Bank</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.bankName || "-"} {selectedCompany.financeDetails?.bankBranch ? `(${selectedCompany.financeDetails.bankBranch})` : ""}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Account No</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.salaryAccountNumber || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Payment Mode</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.paymentMode || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Account Type</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.accountType || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>PF Applicable</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.pfApplicable || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>PF Number</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.pfNumber || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>PF Joining Date<span style={{ color: 'red' }}>*</span></TableCell>
                            <TableCell>{selectedCompany.financeDetails?.pfJoiningDate ? String(selectedCompany.financeDetails.pfJoiningDate).split('T')[0] : '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>PF Last Date</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.pfLastDate ? String(selectedCompany.financeDetails.pfLastDate).split('T')[0] : '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>UAN</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.uan || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>ESI Number</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.esiNumber || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>ESI Joining Date</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.esiJoiningDate ? String(selectedCompany.financeDetails.esiJoiningDate).split('T')[0] : '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>ESI Last Date</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.esiLastDate ? String(selectedCompany.financeDetails.esiLastDate).split('T')[0] : '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Salary Template</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.salaryTemplate.templateName || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Ward/Circle/Range</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.wardCircleRange || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>LIC Policy Number</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.licPolicyNumber || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Policy Term</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.policyTerm || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>LIC ID</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.licId || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Annual Renewal Date</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.annualRenewalDate ? String(selectedCompany.financeDetails.annualRenewalDate).split('T')[0] : '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>HRA Applicable</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.isHraApplicable ? 'Yes' : 'No'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Bonus Applicable</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.isBonusApplicable ? 'Yes' : 'No'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Gratuity Applicable</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.isGratuityApplicable ? 'Yes' : 'No'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>LWF Applicable</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.isLwfApplicable ? 'Yes' : 'No'}</TableCell>
                          </TableRow>
                          {/* <TableRow>
                            <TableCell>Registered in PMRPY</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.isRegisteredInPMRPY ? 'Yes' : 'No'}</TableCell>
                          </TableRow> */}
                          <TableRow>
                            <TableCell>Already PF Member</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.isAlreadyMemberOfPF ? 'Yes' : 'No'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Pension Applicable</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.isPensionApplicable ? 'Yes' : 'No'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Pension on Higher Wages</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.isPensionOnHigherWages ? 'Yes' : 'No'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>ESI Applicable</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.isEsiApplicable ? 'Yes' : 'No'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Educational Qualification</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.educationalQualification || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Physically Handicapped</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.isPhysicallyHandicapped ? 'Yes' : 'No'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Category</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.category || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>No Limit</TableCell>
                            <TableCell>{selectedCompany.financeDetails?.noLimit ? 'Yes' : 'No'}</TableCell>
                          </TableRow>

                          {/* Compensation Details Section */}
                          <TableRow>
                            <TableCell colSpan={2} sx={{ fontWeight: 700 }}>Compensation Details</TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell>Monthly Salary</TableCell>
                            <TableCell>{selectedCompany.compensationDetails?.monthlySalary || "-"}</TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell>Yearly Salary</TableCell>
                            <TableCell>{selectedCompany.compensationDetails?.yearlySalary || "-"}</TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell>Employee PF Monthly</TableCell>
                            <TableCell>{selectedCompany.compensationDetails?.employeePFMonthly || selectedCompany.compensationDetails?.employeePF || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Employee PF Annually</TableCell>
                            <TableCell>{selectedCompany.compensationDetails?.employeePFAnnually || (selectedCompany.compensationDetails?.employeePF || 0) * 12}</TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell>Employee ESIC Monthly</TableCell>
                            <TableCell>{selectedCompany.compensationDetails?.employeeESICMonthly || selectedCompany.compensationDetails?.employeeESIC || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Employee ESIC Annually</TableCell>
                            <TableCell>{selectedCompany.compensationDetails?.employeeESICAnnually || (selectedCompany.compensationDetails?.employeeESIC || 0) * 12}</TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell>Employee MLWF</TableCell>
                            <TableCell>{selectedCompany.compensationDetails?.employeeMlwf || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Employer PF Monthly</TableCell>
                            <TableCell>{selectedCompany.compensationDetails?.employerPFMonthly || selectedCompany.compensationDetails?.employerPf || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Employer PF Annually</TableCell>
                            <TableCell>{selectedCompany.compensationDetails?.employerPFAnnually || (selectedCompany.compensationDetails?.employerPf || 0) * 12}</TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell>Employer ESIC Monthly</TableCell>
                            <TableCell>{selectedCompany.compensationDetails?.employerESICMonthly || selectedCompany.compensationDetails?.employerESIC || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Employer ESIC Annually</TableCell>
                            <TableCell>{selectedCompany.compensationDetails?.employerESICAnnually || (selectedCompany.compensationDetails?.employerESIC || 0) * 12}</TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell>Employer MLWF</TableCell>
                            <TableCell>{selectedCompany.compensationDetails?.employerMlwf || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>CTC</TableCell>
                            <TableCell>{selectedCompany.compensationDetails?.ctc || "-"}</TableCell>
                          </TableRow>

                          {/* Other Details */}
                          <TableRow>
                            <TableCell colSpan={2} sx={{ fontWeight: 700 }}>Other</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Recruitment Agency</TableCell>
                            <TableCell>{selectedCompany.otherDetails?.recruitmentAgency || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Work Location</TableCell>
                            <TableCell>{selectedCompany.otherDetails?.workLocation || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Company Vehicle</TableCell>
                            <TableCell>{selectedCompany.otherDetails?.companyVehicle || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Credit Card</TableCell>
                            <TableCell>{selectedCompany.otherDetails?.corpCreditCardNumber || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Bank Mandate</TableCell>
                            <TableCell>{selectedCompany.otherDetails?.bankMandate || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Employment Status</TableCell>
                            <TableCell>{selectedCompany.otherDetails?.employmentStatus || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Transport Route</TableCell>
                            <TableCell>{selectedCompany.otherDetails?.transportRoute || "-"}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell colSpan={2} sx={{ fontWeight: 700 }}>Education</TableCell>
                          </TableRow>
                          <TableRow>



                            <TableCell colSpan={2}>
                              {selectedCompany.otherDetails?.educationalDetails?.length ? (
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
                                    {selectedCompany.otherDetails.educationalDetails.map((e, i) => (
                                      <TableRow key={i}>
                                        <TableCell>{i + 1}</TableCell>
                                        <TableCell>{e.qualification || '-'}</TableCell>
                                        <TableCell>{e.university || '-'}</TableCell>
                                        <TableCell>{e.subject || '-'}</TableCell>
                                        <TableCell>{e.year || '-'}</TableCell>
                                        <TableCell>{e.percentage || '-'}</TableCell>
                                      </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                              ) : '-'}
                            </TableCell>
                          </TableRow>

                          {/* Family Members */}
                          <TableRow>
                            <TableCell colSpan={2} sx={{ fontWeight: 700 }}>Family Members</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell colSpan={2}>
                              {(selectedCompany.familyDetails && selectedCompany.familyDetails.length > 0) ? (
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
                                        <TableCell>{m.isResidingWith ? 'Yes' : 'No'}</TableCell>
                                        <TableCell>{m.aadhaarNumber || '-'}</TableCell>
                                        <TableCell>{`${m.address || ''} ${m.district || ''} ${m.state || ''}`.trim() || '-'}</TableCell>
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
                            <TableCell colSpan={2} sx={{ fontWeight: 700 }}>Nominees</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell colSpan={2}>
                              {(selectedCompany.nomineeDetails && selectedCompany.nomineeDetails.length > 0) ? (
                                <Table size="small">
                                  <TableHead>
                                    <TableRow>
                                      <TableCell sx={{ fontWeight: 'bold' }}>#</TableCell>
                                      <TableCell sx={{ fontWeight: 'bold' }}>Name</TableCell>
                                      <TableCell sx={{ fontWeight: 'bold' }}>Relation</TableCell>
                                      <TableCell sx={{ fontWeight: 'bold' }}>DOB</TableCell>
                                      <TableCell sx={{ fontWeight: 'bold' }}>Marital</TableCell>
                                      <TableCell sx={{ fontWeight: 'bold' }}>Religion</TableCell>
                                      <TableCell sx={{ fontWeight: 'bold' }}>Father/Husband</TableCell>
                                      <TableCell sx={{ fontWeight: 'bold' }}>Residing</TableCell>
                                      <TableCell sx={{ fontWeight: 'bold' }}>Gratuity %</TableCell>
                                      <TableCell sx={{ fontWeight: 'bold' }}>Aadhaar</TableCell>
                                      <TableCell sx={{ fontWeight: 'bold' }}>Address</TableCell>
                                      <TableCell sx={{ fontWeight: 'bold' }}>Guardian</TableCell>
                                    </TableRow>

                                  </TableHead>
                                  <TableBody>
                                    {selectedCompany.nomineeDetails.map((n, idx) => (
                                      <TableRow key={idx}>
                                        <TableCell>{idx + 1}</TableCell>
                                        <TableCell>{n.name || '-'}</TableCell>
                                        <TableCell>{n.relation || '-'}</TableCell>
                                        <TableCell>{n.dateOfBirth || '-'}</TableCell>
                                        <TableCell>{n.maritalStatus || '-'}</TableCell>
                                        <TableCell>{n.religion || '-'}</TableCell>
                                        <TableCell>{n.fatherOrHusbandName || '-'}</TableCell>
                                        <TableCell>{n.isResidingWith ? 'Yes' : 'No'}</TableCell>
                                        <TableCell>{n.gratuityProportion || '-'}</TableCell>
                                        <TableCell>{n.aadhaarNumber || '-'}</TableCell>
                                        <TableCell>{`${n.address || ''} ${n.district || ''} ${n.state || ''} ${n.pin || ''}`.trim() || '-'}</TableCell>
                                        <TableCell>{(n.guardianName || n.guardianRelationWithNominee || n.guardianAddress) ? `${n.guardianName || '-'} (${n.guardianRelationWithNominee || '-'}) - ${n.guardianAddress || '-'}` : '-'}</TableCell>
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


              {companies.length === 0 && (
                <TableRow><TableCell colSpan={5} align="center">No employe found</TableCell></TableRow>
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
        <Typography variant="h4" fontWeight="bold">{editId ? "Update Employee" : "Add Employee"}</Typography>
        <Button variant="outlined" onClick={() => setView("list")}>View All Employes</Button>
      </Box>
      <Paper elevation={3} sx={{ p: 3 }}>
        <Stepper activeStep={activeStep} sx={{ mb: 3 }}>
          {steps.map((label, index) => (
            <Step key={label}>
              <StepLabel onClick={() => setActiveStep(index)} sx={{ cursor: 'pointer' }}>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        <form
          id="employee-form"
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
          {activeStep === 5 && renderStep6()}

          <Box mt={3} display="flex" justifyContent="space-between">
            <Button
              disabled={activeStep === 0}
              variant="outlined"
              onClick={handleBack}
              sx={{ mt: 2, width: '150px', height: '40px', }}
            >
              Back
            </Button>

            <Button
              variant="contained"
              color="primary"
              type="submit"
              sx={{ mt: 2, width: '150px', height: '40px', }}
            >
              {activeStep === steps.length - 1
                ? editId
                  ? "Update Empolye"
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

