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
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { DesignationService } from "../../API/HR Services/Designation.service";

const designationService = new DesignationService();

const Designations = () => {
  const [formData, setFormData] = useState({
    name: "",
    departmentId: "",
    department: "",
  });
  const [designations, setDesignations] = useState([]);
  const [editId, setEditId] = useState(null);
  const [viewDesignation, setViewDesignation] = useState(null);

  // Fetch designations on mount
  useEffect(() => {
    fetchDesignations();
  }, []);

  const fetchDesignations = async () => {
    try {
      const response = await designationService.getDesignations();
      const data = response?.data || response;
      setDesignations(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error("Error fetching designations:", err);
    }
  };

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "departmentId" ? Number(value) : value,
    }));
  };

  // Handle form submit (Add or Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      console.log("Submitting formData:", formData, "editId:", editId);

      if (editId) {
        // Update designation using correct ID field
        await designationService.updateDesignations(editId, formData);
        console.log("Updated designation with ID:", editId);
        setEditId(null);
      } else {
        const response = await designationService.addDesignation(formData);
        console.log("Added new designation:", response.data);
      }

      // Reset form
      setFormData({ name: "", departmentId: "", department: "" });

      // Refresh list
      fetchDesignations();
    } catch (err) {
      console.error(
        "Error saving designation:",
        err.response?.data || err.message
      );
    }
  };

  // Handle edit click
  const handleEdit = (designation) => {
    setFormData({
      name: designation.name,
      departmentId: designation.departmentId,
      department: designation.department,
    });

    // Use backend ID field (designationId)
    setEditId(designation.designationId);
  };

  // Handle delete click
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this designation?")) {
      try {
        await designationService.deleteDesignations(id);
        fetchDesignations();
      } catch (err) {
        console.error(
          "Error deleting designation:",
          err.response?.data || err.message
        );
      }
    }
  };

  return (
    <Box p={3}>
      <Typography variant="h5" mb={2}>
        {editId ? "Update Designation" : "Add Designation"}
      </Typography>

      {/* Form */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            {["name", "departmentId", "department"].map((field) => (
              <Grid item xs={12} sm={6} key={field}>
                <TextField
                  label={field}
                  name={field}
                  type={field === "departmentId" ? "number" : "text"}
                  value={formData[field]}
                  onChange={handleChange}
                  fullWidth
                  required
                />
              </Grid>
            ))}
          </Grid>

          <Box display="flex" justifyContent="flex-end" mt={3}>
            <Button type="submit" variant="contained" color="primary">
              {editId ? "Update" : "Add"}
            </Button>
          </Box>
        </form>
      </Paper>

      {/* Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Department ID</TableCell>
              <TableCell>Department</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {designations.map((designation) => (
              <TableRow key={designation.designationId}>
                <TableCell>{designation.name}</TableCell>
                <TableCell>{designation.departmentId}</TableCell>
                <TableCell>{designation.department}</TableCell>
                <TableCell>
                  <IconButton
                    color="primary"
                    onClick={() => setViewDesignation(designation)}
                  >
                    <VisibilityIcon />
                  </IconButton>
                  <IconButton
                    color="primary"
                    onClick={() => handleEdit(designation)}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    color="error"
                    onClick={() => handleDelete(designation.designationId)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* View Dialog */}
      <Dialog
        open={Boolean(viewDesignation)}
        onClose={() => setViewDesignation(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Designation Details</DialogTitle>
        <DialogContent dividers>
          {viewDesignation && (
            <Table>
              <TableBody>
                {["name", "departmentId", "department"].map((key) => (
                  <TableRow key={key}>
                    <TableCell sx={{ fontWeight: "bold" }}>{key}</TableCell>
                    <TableCell>{viewDesignation[key] ?? "-"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDesignation(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Designations;
