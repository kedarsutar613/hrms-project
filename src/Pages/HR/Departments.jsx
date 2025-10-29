import React, { useState, useEffect } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Card,
  CardContent,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CloseIcon from "@mui/icons-material/Close";
import { DepartmentService } from "../../API/HR Services/Department.service";
import { toast, ToastContainer } from "react-toastify";

const departmentService = new DepartmentService();

const initialDepartmentData = {
  name: "",
  departmentId: "",
  description: ""
};


const Departments = () => {
  const [departmentData, setDepartmentData] = useState(initialDepartmentData);
  const [departments, setDepartments] = useState([]);
  const [editId, setEditId] = useState(null);
  const [view, setView] = useState("list"); // 'form' or 'list'
  const [selectedDepartment, setSelectedDepartment] = useState(null)


  const [openListModal, setOpenListModal] = useState(false);


  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDepartmentData((prev) => ({ ...prev, [name]: value }));
  };
  // Handle checkbox change
  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: checked }));
  };


  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate required fields
    if (!departmentData.name) {
      toast.error("Please enter department name");
      return;
    }

    // Prepare data with proper types
    const payload = {
      name: departmentData.name,
      departmentId: departmentData.departmentId || "",
      description: departmentData.description || ""
    };

    console.log("Sending payload:", payload);

    try {
      if (editId) {
        await departmentService.updateDepartment(editId, payload);
        toast.success("Department updated successfully!");
        setEditId(null);
      } else {
        await departmentService.addDepartment(payload);
        toast.success("Department added successfully!");
      }
      setDepartmentData(initialDepartmentData);
      await fetchDepartments();
      setView("list");
    } catch (err) {
      console.error("Full error:", err);
      console.error("Error response:", err.response);
      const errorMessage = err.response?.data?.message || err.response?.data?.error || "Failed to save department";
      toast.error(errorMessage);
    }
  };

  const handleClose = () => {
    console.log("Closing dialog");
    setSelectedDepartment(null);
  };

  // Fetch salary list

  const fetchDepartments = async () => {
    try {
      const response = await departmentService.getDepartments();
      console.log("Full response from API:", response);

      const data = response?.data;
      if (Array.isArray(data)) {
        setDepartments(data);
      } else if (data && typeof data === 'object') {
        setDepartments([data]);
      } else {
        setDepartments([]);
      }
    } catch (err) {
      console.error("Error fetching departments:", err);
      toast.error("Failed to fetch departments");
      setDepartments([]);
    }
  };
  // Handle Edit click
  const handleEdit = (department) => {
    // Populate the form with selected department data
    setDepartmentData({
      name: department.name || "",
      departmentId: department.departmentId || "",
      description: department.description || ""
    });

    // Set the ID for editing
    setEditId(department._id);

    // Close any open dialog (if you are showing the table in a modal)
    setOpenListModal(false);   // <-- Close the modal/list
    setSelectedDepartment(null); // <-- Close details dialog if open

    // Switch view to form
    setView("form");
  };

  const handleDelete = async (_id) => {
    if (!_id) return toast.error("Invalid ID");

    // Confirm before deleting
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this salary component?"
    );
    if (!confirmDelete) return;

    try {
      // Delete API call
      await departmentService.deleteDepartment(_id);

      // Update local list after successful delete
      setSalaryList((prevList) => prevList.filter((item) => item._id !== _id));

      toast.success("Deleted successfully!");
    } catch (err) {
      console.error("Error deleting salary component:", err);
      toast.error(err?.response?.data?.message || "Delete failed!");
    }
  };

  const handleView = (department) => {
    console.log("View clicked for department:", department);
    setSelectedDepartment(department);
  };




  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: "auto" }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4" fontWeight="bold">
          {editId ? "Update Department" : "Add Department"}
        </Typography>
        <Button
          variant="outlined"
          onClick={() => {
            setOpenListModal(true);
            fetchDepartments();
          }}
        >
          View All Department
        </Button>
      </Box>

      <Paper elevation={3} sx={{ p: 3, borderRadius: 1 }}>


        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} alignItems="center">
            {/* Name */}
            <Grid item xs={12} sm={6} >
              <Typography variant="body2" sx={{ mb: 1 }}>
                Department Name<span style={{ color: 'red' }}>*</span>
              </Typography>
              <TextField
                fullWidth
                name="name"
                value={departmentData.name || ""}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '230px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
                required
              />
            </Grid>

            {/* Department ID */}
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ mb: 1}}>
                Department ID<span style={{ color: 'red' }}>*</span>
              </Typography>
              <TextField
                fullWidth
                name="departmentId"
                value={departmentData.departmentId || ""}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '130px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
                required
              />
            </Grid>

             <Grid item xs={12} sm={4}>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Description
            </Typography>
            <TextField
              fullWidth
              name="description"
              value={departmentData.description || ""}
              onChange={handleChange}
              variant="outlined"
              multiline
               sx={{
                      width: '330px',
                      '& .MuiInputBase-root': { height: '40px' },
                      '& .MuiOutlinedInput-input': { padding: '8px' },
                    }}
            />
          </Grid>
          
          
          </Grid>

          <Box display="flex" justifyContent="flex-end" mt={3}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              sx={{ mt: -3, px: 8, py: 1 }}
            >
              {editId ? "Update" : "Save"}
            </Button>
          </Box>
        </form>
      </Paper>



      <Dialog
        open={openListModal}
        onClose={() => setOpenListModal(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>All Departments</DialogTitle>
        <DialogContent dividers>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow >
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>Department Name</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>Department ID</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>Description</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>Created At</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>Actions</TableCell>
                </TableRow>

              </TableHead>
              <TableBody>
                {Array.isArray(departments) && departments.length > 0 ? (
                  departments.map((department) => (
                    <TableRow key={department._id}>
                      <TableCell>{department.name || "-"}</TableCell>
                      <TableCell>{department.departmentId || "-"}</TableCell>
                      <TableCell>{department.description || "-"}</TableCell>
                      <TableCell>
                        {department.createdAt
                          ? new Date(department.createdAt).toLocaleDateString()
                          : "-"}
                      </TableCell>
                      <TableCell>
                        {/* <IconButton
                          color="info"
                          onClick={() => handleView(department)}
                        >
                          <VisibilityIcon />
                        </IconButton> */}
                        <IconButton
                          color="primary"
                          onClick={() => handleEdit(department)}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          color="error"
                          onClick={() => handleDelete(department._id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      No departments found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
    <Box display="flex" justifyContent="flex-end" p={2}>
          <Button onClick={() => setOpenListModal(false)} variant="contained">
            Close
          </Button>
        </Box>    
      </Dialog>

      <Dialog
        open={!!selectedDepartment}
        onClose={handleClose}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">Department Details</Typography>
            <IconButton onClick={handleClose} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedDepartment && (
            <Box sx={{ mt: 2 }}>
              <Card variant="outlined" sx={{ mb: 2, p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Department Information
                </Typography>
                <TableContainer>
                  <Table>
                    <TableBody>
                      {[
                        { label: "Department Name", value: selectedDepartment.name },
                        { label: "Department ID", value: selectedDepartment.departmentId },
                        { label: "Description", value: selectedDepartment.description },
                        { label: "Created At", value: selectedDepartment.createdAt ? new Date(selectedDepartment.createdAt).toLocaleDateString() : "-" },
                        { label: "Updated At", value: selectedDepartment.updatedAt ? new Date(selectedDepartment.updatedAt).toLocaleDateString() : "-" },
                      ].map((field, index) => (
                        <TableRow key={index}>
                          <TableCell sx={{ fontWeight: 600, width: "40%" }}>
                            {field.label}
                          </TableCell>
                          <TableCell>{field.value || "-"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Card>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} variant="contained" color="primary">
            Close
          </Button>
        </DialogActions>
      </Dialog>

      <ToastContainer position="top-right" autoClose={3000} />
    </Box>
  );
};

export default Departments;
