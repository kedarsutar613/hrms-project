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
  Checkbox,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { PayrollService } from "../../API/HR Services/Payroll.Service";
import { data } from "react-router-dom";

const payrollService = new PayrollService();

const PayrollComponents = () => {
  const [formData, setFormData] = useState({
    componentCode: "",
    componentName: "",
    type: "",
    calculationType: "",
    value: 0,
    taxability: "",
    isPfEligible: false,
    isEsiEligible: false,
    roundingRule: "",
    payFrequency: "",
    showOnPayslip: false,
    status: "Active",
  });

  const [components, setComponents] = useState([]);
  const [editId, setEditId] = useState(null);
  const [viewComponent, setViewComponent] = useState(null);

  // Fetch components on mount
  useEffect(() => {
    fetchComponents();
  }, []);

  const fetchComponents = async () => {
    try {
      const response = await payrollService.getPayroll();
      console.log("Fetched components:", response);
      const data = response?.data || response;
      setComponents(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error("Error fetching components:", err);
    }
  };

  // Handle input change
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Handle submit (Add / Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        console.log("Updating component:", formData, "ID:", editId);
        await payrollService.updatePayroll(editId, formData);
        setEditId(null);
      } else {
        console.log("Adding component:", formData);
        await payrollService.addPayroll(formData);
      }

      // Reset form
      setFormData({
        componentCode: "",
        componentName: "",
        type: "",
        calculationType: "",
        value: 0,
        taxability: "",
        isPfEligible: false,
        isEsiEligible: false,
        roundingRule: "",
        payFrequency: "",
        showOnPayslip: false,
        status: "Active",
      });

      fetchComponents();
    } catch (err) {
      console.error("Error saving component:", err.response?.data || err.message);
    }
  };

  const handleEdit = (component) => {
    setFormData({
      componentCode: component.componentCode,
      componentName: component.componentName,
      type: component.type,
      calculationType: component.calculationType,
      value: component.value,
      taxability: component.taxability,
      isPfEligible: component.isPfEligible,
      isEsiEligible: component.isEsiEligible,
      roundingRule: component.roundingRule,
      payFrequency: component.payFrequency,
      showOnPayslip: component.showOnPayslip,
      status: component.status,
    });
    setEditId(component.id || component._id); // match backend ID
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this component?")) {
      try {
        await payrollService.deletePayroll(id);
        fetchComponents();
      } catch (err) {
        console.error("Error deleting component:", err.response?.data || err.message);
      }
    }
  };

  return (
    <Box p={3}>
      <Typography variant="h5" mb={2}>
        {editId ? "Update Payroll Component" : "Add Payroll Component"}
      </Typography>

      <Paper sx={{ p: 3, mb: 4 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            {[
              { name: "componentCode", type: "text" },
              { name: "componentName", type: "text" },
              { name: "type", type: "text" },
              { name: "calculationType", type: "text" },
              { name: "value", type: "number" },
              { name: "taxability", type: "text" },
              { name: "roundingRule", type: "text" },
              { name: "payFrequency", type: "text" },
              { name: "status", type: "text" },
            ].map((field) => (
              <Grid item xs={12} sm={6} key={field.name}>
                <TextField
                  label={field.name}
                  name={field.name}
                  type={field.type}
                  value={formData[field.name]}
                  onChange={handleChange}
                  fullWidth
                  required
                />
              </Grid>
            ))}

            {/* Checkboxes */}
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.showOnPayslip}
                    onChange={handleChange}
                    name="showOnPayslip"
                  />
                }
                label="Show on Payslip"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.isPfEligible}
                    onChange={handleChange}
                    name="isPfEligible"
                  />
                }
                label="PF Eligible"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.isEsiEligible}
                    onChange={handleChange}
                    name="isEsiEligible"
                  />
                }
                label="ESI Eligible"
              />
            </Grid>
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
              <TableCell>Code</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Value</TableCell>
              <TableCell>PF</TableCell>
              <TableCell>ESI</TableCell>
              <TableCell>Show on Payslip</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {components.map((comp) => (
              <TableRow key={comp.id || comp._id}>
                <TableCell>{comp.componentCode}</TableCell>
                <TableCell>{comp.componentName}</TableCell>
                <TableCell>{comp.type}</TableCell>
                <TableCell>{comp.value}</TableCell>
                <TableCell>{comp.isPfEligible ? "Yes" : "No"}</TableCell>
                <TableCell>{comp.isEsiEligible ? "Yes" : "No"}</TableCell>
                <TableCell>{comp.showOnPayslip ? "Yes" : "No"}</TableCell>
                <TableCell>
                  <IconButton color="primary" onClick={() => handleEdit(comp)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    color="error"
                    onClick={() => handleDelete(comp.id || comp._id)}
                  >
                    <DeleteIcon />
                  </IconButton>
                  <IconButton
                    color="primary"
                    onClick={() => setViewComponent(comp)}
                  >
                    <VisibilityIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* View Dialog */}
      <Dialog
        open={Boolean(viewComponent)}
        onClose={() => setViewComponent(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Component Details</DialogTitle>
        <DialogContent dividers>
          {viewComponent && (
            <Table>
              <TableBody>
                {Object.keys(viewComponent).map((key) => (
                  <TableRow key={key}>
                    <TableCell sx={{ fontWeight: "bold" }}>{key}</TableCell>
                    <TableCell>
                      {["isPfEligible", "isEsiEligible", "showOnPayslip"].includes(
                        key
                      )
                        ? viewComponent[key]
                          ? "Yes"
                          : "No"
                        : viewComponent[key] ?? "-"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewComponent(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PayrollComponents;
