import React, { useState, useEffect } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stepper,
  Step,
  StepLabel,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { EmployeService } from "../../API/HR Services/Employee.service";

const employeService = new EmployeService();

const Employee = () => {
  const [activeStep, setActiveStep] = useState(0);

  const [formData, setFormData] = useState({
    // Personal
    name: "",
    address: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    dateOfJoining: "",
    gender: "",
    maritalStatus: "",
    bloodGroup: "",
    caste: "",
    nationality: "",
    religion: "",
    aadhaarNumber: "",
    photo: "",
    password: "",

    // Finance
    bankName: "",
    branch: "",
    ifscCode: "",
    bankAddress: "",
    accountNumber: "",
    paymentMode: "",
    accountType: "",
    bankRefNumber: "",
    pfNumber: "",
    esiNumber: "",
    uan: "",
    esicIpNumber: "",
    mcwfNumber: "",

    // Family & Nominee
    nomineeName: "",
    nomineeAddress: "",
    nomineeRelation: "",
    nomineeDOB: "",
    residingWithEmployee: "",
    isNominee: "",
    nomineePercentage: "",

    // Company
    companyName: "",
    location: "",
    designation: "",
    from: "",
    to: "",
    remark: "",

    // Documents
    PreviousSalarySlip: "",
    Resume: "",
    AadhaarCard: "",
    PAN: "",
  });

  const [employees, setEmployees] = useState([]);
  const [editId, setEditId] = useState(null);
  const [viewEmployee, setViewEmployee] = useState(null);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await employeService.getEmploye();
      const data = response?.data || response;
      setEmployees(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error("Error fetching employees:", err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await employeService.updateEmploye(editId, formData);
        setEditId(null);
      } else {
        await employeService.addEmploye(formData);
      }

      resetForm();
      fetchEmployees();
    } catch (err) {
      console.error("Error saving employee:", err);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      address: "",
      email: "",
      phone: "",
      dateOfBirth: "",
      dateOfJoining: "",
      gender: "",
      maritalStatus: "",
      bloodGroup: "",
      caste: "",
      nationality: "",
      religion: "",
      aadhaarNumber: "",
      photo: "",
      password: "",
      bankName: "",
      branch: "",
      ifscCode: "",
      bankAddress: "",
      accountNumber: "",
      paymentMode: "",
      accountType: "",
      bankRefNumber: "",
      pfNumber: "",
      esiNumber: "",
      uan: "",
      esicIpNumber: "",
      mcwfNumber: "",
      nomineeName: "",
      nomineeAddress: "",
      nomineeRelation: "",
      nomineeDOB: "",
      residingWithEmployee: "",
      isNominee: "",
      nomineePercentage: "",
      companyName: "",
      location: "",
      designation: "",
      from: "",
      to: "",
      remark: "",
      PreviousSalarySlip: "",
      Resume: "",
      AadhaarCard: "",
      PAN: "",
    });
    setActiveStep(0);
  };

  const handleEdit = (emp) => {
    setFormData(emp);
    setEditId(emp._id);
    setActiveStep(0);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this employee?")) {
      try {
        await employeService.deleteEmploye(id);
        fetchEmployees();
      } catch (err) {
        console.error("Error deleting employee:", err);
      }
    }
  };


  const stepFields = [
    
    [
      "name",
      "address",
      "email",
      "phone",
      "dateOfBirth",
      "dateOfJoining",
      "gender",
      "maritalStatus",
      "bloodGroup",
      "caste",
      "nationality",
      "religion",
      "aadhaarNumber",
      "photo",
      "password",
    ],
    
    [
      "bankName",
      "branch",
      "ifscCode",
      "bankAddress",
      "accountNumber",
      "paymentMode",
      "accountType",
      "bankRefNumber",
      "pfNumber",
      "esiNumber",
      "uan",
      "esicIpNumber",
      "mcwfNumber",
    ],
    // Family & Nominee
    [
      "nomineeName",
      "nomineeAddress",
      "nomineeRelation",
      "nomineeDOB",
      "residingWithEmployee",
      "isNominee",
      "nomineePercentage",
    ],
    // Company
    ["companyName", "location", "designation", "from", "to", "remark"],
    // Documents
    ["PreviousSalarySlip", "Resume", "AadhaarCard", "PAN"],
  ];

  const stepLabels = [
    "Personal",
    "Finance",
    "Family & Nominee",
    "Company",
    "Documents",
  ];

  const currentFields = stepFields[activeStep];

  return (
    <Box p={3}>
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h5" mb={2}>
          {editId ? "Update Employee" : "Add Employee"}
        </Typography>

        <Stepper activeStep={activeStep} alternativeLabel>
          {stepLabels.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} mt={2}>
            {currentFields.map((field) => {
              const isDateField = [
                "dateOfBirth",
                "dateOfJoining",
                "nomineeDOB",
                "from",
                "to",
              ].includes(field);

              return (
                <Grid item xs={12} sm={6} key={field}>
                  <TextField
                    label={field}
                    name={field}
                    type={isDateField ? "date" : "text"}
                    value={
                      isDateField && formData[field]
                        ? formData[field].split("T")[0]
                        : formData[field] || ""
                    }
                    onChange={handleChange}
                    fullWidth
                    InputLabelProps={isDateField ? { shrink: true } : {}}
                  />
                </Grid>
              );
            })}
          </Grid>

          <Box display="flex" justifyContent="space-between" mt={3}>
            <Button
              disabled={activeStep === 0}
              variant="outlined"
              onClick={() => setActiveStep(activeStep - 1)}
            >
              Previous
            </Button>

            {activeStep < stepFields.length - 1 ? (
              <Button
                variant="contained"
                onClick={() => setActiveStep(activeStep + 1)}
              >
                Next
              </Button>
            ) : (
              <Button type="submit" variant="contained" color="primary">
                {editId ? "Update Employee" : "Save Employee"}
              </Button>
            )}
          </Box>  
        </form>
      </Paper>

      {/* Employees Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>Designation</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {employees.map((emp) => (
              <TableRow key={emp._id}>
                <TableCell>{emp.name}</TableCell>
                <TableCell>{emp.email}</TableCell>
                <TableCell>{emp.phone}</TableCell>
                <TableCell>{emp.designation || "-"}</TableCell>
                <TableCell>
                  <IconButton
                    color="primary"
                    onClick={() => setViewEmployee(emp)}
                  >
                    <VisibilityIcon />
                  </IconButton>
                  <IconButton color="primary" onClick={() => handleEdit(emp)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    color="error"
                    onClick={() => handleDelete(emp._id)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* View Employee Dialog */}
      <Dialog
        open={Boolean(viewEmployee)}
        onClose={() => setViewEmployee(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Employee Details</DialogTitle>
        <DialogContent dividers>
          {viewEmployee && (
            <TableContainer>
              <Table>
                <TableBody>
                  {Object.entries(viewEmployee).map(([key, value]) => {
                    const isDateField = [
                      "dateOfBirth",
                      "dateOfJoining",
                      "nomineeDOB",
                      "from",
                      "to",
                    ].includes(key);
                    return (
                      <TableRow key={key}>
                        <TableCell
                          sx={{ fontWeight: "bold", textTransform: "capitalize" }}
                        >
                          {key}
                        </TableCell>
                        <TableCell>
                          {isDateField && value
                            ? new Date(value).toLocaleDateString()
                            : String(value || "-")}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewEmployee(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Employee;
