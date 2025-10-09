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
import { toast } from "react-toastify";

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
  const [selectedDepartment, setSelectedDepartment] = useState(null);

  useEffect(() => {
    fetchDepartments();
  }, []);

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
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setDepartmentData((prev) => ({ ...prev, [name]: value }));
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

  const handleEdit = (department) => {
    setDepartmentData({
      name: department.name || "",
      departmentId: department.departmentId || "",
      description: department.description || ""
    });
    setEditId(department._id);
    setView("form");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this department?")) return;
      try {
        await departmentService.deleteDepartment(id);
      toast.success("Department deleted successfully!");
        fetchDepartments();
      } catch (err) {
      console.error("Error deleting department:", err.response?.data || err.message);
      toast.error(err.response?.data?.message || "Failed to delete department");
    }
  };

  const handleView = (department) => {
    console.log("View clicked for department:", department);
    setSelectedDepartment(department);
  };

  const handleClose = () => {
    console.log("Closing dialog");
    setSelectedDepartment(null);
  };

  // List View
  if (view === "list") {
    return (
      <Box p={3}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h5">Departments List</Typography>
          <Button
            variant="contained"
            onClick={() => {
              setView("form");
              setDepartmentData(initialDepartmentData);
              setEditId(null);
            }}
          >
            Add New Department
          </Button>
        </Box>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Department Name</TableCell>
                <TableCell>Department ID</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Created At</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {Array.isArray(departments) && departments.map((department) => (
                <TableRow key={department._id}>
                  <TableCell>{String(department.name || "-")}</TableCell>
                  <TableCell>{String(department.departmentId || "-")}</TableCell>
                  <TableCell>{String(department.description || "-")}</TableCell>
                  <TableCell>
                    {department.createdAt ? new Date(department.createdAt).toLocaleDateString() : "-"}
                  </TableCell>
                  <TableCell>
                    <IconButton onClick={() => handleView(department)} color="info">
                      <VisibilityIcon />
                    </IconButton>
                    <IconButton onClick={() => handleEdit(department)} color="primary">
                      <EditIcon />
                    </IconButton>
                    <IconButton onClick={() => handleDelete(department._id)} color="error">
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {(!Array.isArray(departments) || departments.length === 0) && (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    No departments found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* View Dialog - Shared between list and form views */}
        <Dialog open={!!selectedDepartment} onClose={handleClose} maxWidth="md" fullWidth>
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
                {/* Basic Information */}
                <Card variant="outlined" sx={{ mb: 2, p: 2 }}>
                  <Typography variant="h6" gutterBottom>Department Information</Typography>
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
      </Box>
    );
  }

  // Form View
  return (
    <Box p={3}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5">
          {editId ? "Update Department" : "Add Department"}
        </Typography>
        <Button variant="outlined" onClick={() => setView("list")}>
          View All Departments
        </Button>
      </Box>
      <Paper elevation={3} sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            {[
              "name",
              "departmentId"
            ].map((field) => (
              <Grid item xs={12} sm={6} key={field}>
                <TextField
                  label={field}
                  name={field}
                  value={departmentData[field] || ""}
                  onChange={handleChange}
                  fullWidth
                  required={field === "name"}
                />
              </Grid>
            ))}
            
            {/* Description field on new line with 40% width */}
            <Grid item >
              <TextField xs={12} sm={12} md={6}
                label="description"
                name="description"
                value={departmentData.description || ""}
                onChange={handleChange}
                fullWidth
                multiline
                rows={3}
              />
            </Grid>
          </Grid>

          <Box display="flex" justifyContent="flex-end" mt={3}>
            <Button type="submit" variant="contained" color="primary">
              {editId ? "Update Department" : "Save Department"}
            </Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
};

export default Departments;