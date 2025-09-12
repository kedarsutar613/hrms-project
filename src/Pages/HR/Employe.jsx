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
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { EmployeService } from "../../API/HR Services/Employee.service";

const employeService = new EmployeService();

const Employee = () => {
  // Step management
  const [step, setStep] = useState(1);

  // Form data: all employee fields
  const [formData, setFormData] = useState({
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
    bankName: "",
    branch: "",
    ifscCode: "",
    bankAddress: "",
    accountNumber: "",
    paymentMode: "",
    accountType: "",
    bankRefNumber: "",
    pfNumber: "",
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
    document: "",
    PreviousSalarySlip: "",
    Resume: "",
    AadhaarCard: "",
    PAN: "",
  });

  const [employees, setEmployees] = useState([]);
  const [editId, setEditId] = useState(null);

  // Fetch employees on mount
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
        bankName: "",
        branch: "",
        ifscCode: "",
        bankAddress: "",
        accountNumber: "",
        paymentMode: "",
        accountType: "",
        bankRefNumber: "",
        pfNumber: "",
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
        document: "",
        PreviousSalarySlip: "",
        Resume: "",
        AadhaarCard: "",
        PAN: "",
      });
      setStep(1);
      fetchEmployees();
    } catch (err) {
      console.error("Error saving employee:", err);
    }
  };

  const handleEdit = (emp) => {
    setFormData(emp);
    setEditId(emp._id);
    setStep(1);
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

  // Define fields for each step
  const steps = [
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
    ],
    [
      "nationality",
      "religion",
      "aadhaarNumber",
      "photo",
      "bankName",
      "branch",
      "ifscCode",
      "bankAddress",
      "accountNumber",
      "paymentMode",
    ],
    [
      "accountType",
      "bankRefNumber",
      "pfNumber",
      "uan",
      "esicIpNumber",
      "mcwfNumber",
      "nomineeName",
      "nomineeAddress",
      "nomineeRelation",
      "nomineeDOB",
    ],
    [
      "residingWithEmployee",
      "isNominee",
      "nomineePercentage",
      "companyName",
      "location",
      "designation",
      "from",
      "to",
      "remark",
      "document",
    ],
    [
      "PreviousSalarySlip",
      "Resume",
      "AadhaarCard",
      "PAN",
    ],
  ];

  const currentFields = steps[step - 1];

  return (
    <Box p={3}>
      <Typography variant="h5" mb={2}>
        {editId ? "Update Employee" : "Add Employee"} (Step {step})
      </Typography>

      <form onSubmit={handleSubmit}>
        <Grid container spacing={2} mb={2}>
          {currentFields.map((field) => (
            <Grid item xs={12} sm={6} key={field}>
              <TextField
                label={field}
                name={field}
                value={formData[field]}
                onChange={handleChange}
                fullWidth
              />
            </Grid>
          ))}
        </Grid>

        <Box display="flex" justifyContent="space-between" mb={2}>
          {step > 1 && (
            <Button variant="outlined" onClick={() => setStep(step - 1)}>
              Previous
            </Button>
          )}
          {step < steps.length && (
            <Button variant="contained" onClick={() => setStep(step + 1)}>
              Next
            </Button>
          )}
          {step === steps.length && (
            <Button type="submit" variant="contained" color="primary">
              {editId ? "Update Employee" : "Save Employee"}
            </Button>
          )}
        </Box>
      </form>

      {/* Employees Table */}
      <Box mt={4}>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {employees.map((emp) => (
                <TableRow key={emp._id}>
                  <TableCell>{emp.name}</TableCell>
                  <TableCell>{emp.email}</TableCell>
                  <TableCell>{emp.phone}</TableCell>
                  <TableCell>{emp.role || "-"}</TableCell>
                  <TableCell>
                    <IconButton color="primary" onClick={() => handleEdit(emp)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton color="error" onClick={() => handleDelete(emp._id)}>
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
};

export default Employee;
