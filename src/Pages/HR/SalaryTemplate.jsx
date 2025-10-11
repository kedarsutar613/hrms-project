import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Grid,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Checkbox,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton, Icon
} from "@mui/material";

import { InputAdornment } from "@mui/material";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { SalaryService } from "../../API/HR Services/SalaryService";
import { SalaryTemplateService } from "../../API/HR Services/SalaryTemplate.Service";
import { DesignationService } from "../../API/HR Services/Designation.service";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Edit, Delete, Visibility } from "@mui/icons-material";

function SalaryTemplate() {
  const salaryService = new SalaryService();
  const salaryTemplateService = new SalaryTemplateService();
  const designationService = new DesignationService();
  const [openListModal, setOpenListModal] = useState(false);
  const [salaryList, setSalaryList] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [items, setItems] = useState([]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [salaryComponents, setSalaryComponents] = useState([]);
  const [openViewModal, setOpenViewModal] = useState(false);
  const [viewSalary, setViewSalary] = useState(null);



  const [formData, setFormData] = useState({
    templateName: "",
    applicableFor: "",
    totalGross: "",
    templateDate: "",
    status: "Inactive", // default
  });

  useEffect(() => {
    fetchSalaryList();
    fetchDesignations();
    fetchSalaryList();
    fetchSalary();

  }, []);

  const fetchSalary = async () => {
    try {
      setLoading(true);
      const res = await salaryService.getSalaryComponents();
      const data = Array.isArray(res.data) ? res.data : Array.isArray(res) ? res : [];
      setSalaryComponents(data); // <-- set here for lookup

      // initialize items for new template
      const initialItems = data.map((comp) => ({
        componentId: comp._id,
        componentName: comp.componentName,
        percentageOfGross: "",
        fixedValue: "",
        status: comp.status, // default to Active if not present
      }));
      setItems(initialItems);

    } catch (err) {
      console.error("Error fetching salary components:", err);
      setSalaryComponents([]);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };


  const fetchDesignations = async () => {
    try {
      const response = await designationService.getDesignations();
      const data = response?.data || response;
      console.log("Fetched designations:", data);

      setDesignations(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error("Error fetching designations:", err);
    }
  };

  const fetchSalaryList = async () => {
    try {
      const res = await salaryTemplateService.getSalaryTemplates(); // ⬅️ correct API method
      const data = res.data || [];
      console.log("Fetched salary list:", data);
      setSalaryList(data);
    } catch (err) {
      console.error("Error fetching salary templates:", err);
      setSalaryList([]);
    }
  };


  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // If totalGross changed, recalc all fixedValues
    if (name === "totalGross") {
      const total = parseFloat(value) || 0;
      const updatedItems = items.map((item) => {
        const percentage = parseFloat(item.percentageOfGross) || 0;
        return { ...item, fixedValue: (total * percentage / 100).toFixed(2) };
      });
      setItems(updatedItems);
    }
  };


  const handleCheckboxChange = (e) => {
    const { checked } = e.target;
    setFormData((prev) => ({ ...prev, status: checked ? "Active" : "Inactive" }));
  };
  const handleItemChange = (index, field, value) => {
    const updatedItems = [...items];
    const totalGross = parseFloat(formData.totalGross) || 0;

    if (field === "percentageOfGross") {
      // If percentage changes, update fixedValue
      const percentage = parseFloat(value) || 0;
      updatedItems[index].percentageOfGross = value;
      updatedItems[index].fixedValue = (totalGross * percentage / 100).toFixed(2);
    } else if (field === "fixedValue") {
      // If fixedValue changes, update percentage
      const fixed = parseFloat(value) || 0;
      updatedItems[index].fixedValue = value;
      updatedItems[index].percentageOfGross = totalGross
        ? ((fixed / totalGross) * 100).toFixed(2)
        : 0;
    } else {
      // For other fields like componentName
      updatedItems[index][field] = value;
    }

    setItems(updatedItems);
  };



  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        templateName: formData.templateName,
        applicableFor: [formData.applicableFor], // wrap in array
        totalGross: parseFloat(formData.totalGross),
        effectiveFrom: formData.templateDate
          ? dayjs(formData.templateDate).toISOString()
          : null,
        status: formData.status,
        components: items
          .filter((item) => item.status === "Active") // ✅ only active rows
          .map((item) => ({
            component: item.componentId, // backend key
            percentageOfGross: parseFloat(item.percentageOfGross) || 0,
            fixedValue: parseFloat(item.fixedValue) || 0,
          })),
      };

      console.log("Submitting payload:", payload);

      if (editId) {
        await salaryTemplateService.updateSalaryTemplate(editId, payload);
        toast.success("Salary template updated successfully!");
      } else {
        await salaryTemplateService.addSalaryTemplate(payload);
        toast.success("Salary template saved successfully!");
      }

      setEditId(null); // reset after save
      fetchSalaryList(); // refresh
    } catch (error) {
      console.error("Error saving template:", error);
      toast.error("Failed to save salary template!");
    }
  };


  const handleEdit = async (salary) => {
    // If salaryComponents is empty, fetch first
    if (salaryComponents.length === 0) {
      await fetchSalary(); // fetch and set salaryComponents
    }

    // Map components with names
    const mappedItems = (salary.components || []).map((c) => {
      const comp = salaryComponents.find((s) => s._id === c.component);
      return {
        componentId: c.component,
        componentName: comp ? comp.componentName : "",
        percentageOfGross: c.percentageOfGross,
        fixedValue: c.fixedValue,
      };
    });

    setItems(mappedItems);

    setFormData({
      templateName: salary.templateName,
      applicableFor: Array.isArray(salary.applicableFor)
        ? salary.applicableFor[0]
        : salary.applicableFor,
      totalGross: salary.totalGross,
      templateDate: salary.effectiveFrom,
      status: salary.status,
    });

    setEditId(salary._id);
    setOpenListModal(false);
  };


  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this salary template?")) {
      try {
        await salaryTemplateService.deleteSalaryTemplate(id);
        toast.success("Salary template deleted successfully!");

        fetchSalaryList(); // refresh list
      } catch (err) {
        console.error("Error deleting salary template:", err);
      }
    }
  };

  const handleView = (salary) => {
    setViewSalary(salary);
    setOpenViewModal(true);
  };


  return (
    <Box sx={{ maxWidth: 1150, mx: "auto", mt: 5 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5">
          {editId ? " Salary Template" : " Salary Template"}
        </Typography>
        <Button
          variant="outlined"
          onClick={() => {
            setOpenListModal(true);
            fetchSalaryList();
          }}
        >
          View All Salary
        </Button>
      </Box>

      <Paper sx={{ p: 4, borderRadius: 1 }}>


        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {/* Template Name */}
            <Grid item>
              <label style={{ marginBottom: "8px", display: "block" }}>Template Name<span style={{ color: 'red' }}>*</span></label>
              <TextField

                id="templateName"
                name="templateName"
                value={formData.templateName}
                onChange={handleChange}
                variant="outlined"
                sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
                required
              />
            </Grid>

            {/* Applicable For */}
            <Grid item>
              <label style={{ marginBottom: "8px", display: "block" }}>Applicable For<span style={{ color: 'red' }}>*</span></label>
              <TextField
                select

                id="applicableFor"
                name="applicableFor"
                value={formData.applicableFor}
                onChange={handleChange}
                variant="outlined"
                sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: '8px' } }}
                required
              >
                <MenuItem value="">Select Designation</MenuItem>
                {designations.map((item) => (
                  <MenuItem key={item._id} value={item._id}>
                    {item.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Total Gross */}
            <Grid item>
              <label style={{ marginBottom: "8px", display: "block" }}>Total Gross<span style={{ color: 'red' }}>*</span></label>
              <TextField
                id="totalGross"
                name="totalGross"
                type="number"
                value={formData.totalGross}
                onChange={handleChange}
                variant="outlined"
                required
                sx={{
                  width: '330px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' }
                }}
                InputProps={{
                  startAdornment: <InputAdornment position="start">₹</InputAdornment>, // Rs symbol at the start
                }}
              />
            </Grid>

            {/* Components Table */}
            <Grid item xs={12}>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Component</TableCell>
                      <TableCell>Percentage of Gross</TableCell>
                      <TableCell>Fixed Amount</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {items.filter((salary) => salary.status === "Active").map((item, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <TextField
                            value={item.componentName}
                            onChange={(e) => handleItemChange(index, "componentName", e.target.value)}
                            variant="outlined"
                            size="small"
                          />
                        </TableCell>

                        <TableCell>
                          <TextField
                            type="number"
                            value={item.percentageOfGross}
                            onChange={(e) => handleItemChange(index, "percentageOfGross", e.target.value)}
                            variant="outlined"
                            size="small"
                            InputProps={{
                              endAdornment: <InputAdornment position="end">%</InputAdornment>, // % symbol at the end
                            }}
                          />
                        </TableCell>

                        <TableCell>
                          <TextField
                            type="number"
                            value={item.fixedValue}
                            onChange={(e) => handleItemChange(index, "fixedValue", e.target.value)}
                            variant="outlined"
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>


                </Table>
              </TableContainer>
            </Grid>

            {/* Effective Date */}
            <Grid container spacing={3}>

              {/* Effective From */}
              <Grid item xs={12} sm={6}>
                <label style={{ marginBottom: "8px", display: "block" }}>Effective From</label>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    value={formData.templateDate ? dayjs(formData.templateDate) : null}
                    onChange={(newValue) =>
                      setFormData((prev) => ({
                        ...prev,
                        templateDate: newValue ? dayjs(newValue).format("YYYY-MM-DD") : "",

                      }))
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
                        required
                      />
                    )}
                  />
                </LocalizationProvider>
              </Grid>
              <Grid item xs={12} sm={6}>
                <label style={{ marginBottom: "8px", display: "block" }}>Effective To</label>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    value={formData.effectiveTo ? dayjs(formData.effectiveTo) : null} // use a separate field
                    onChange={(newValue) =>
                      setFormData((prev) => ({
                        ...prev,
                        effectiveTo: newValue ? dayjs(newValue).format("YYYY-MM-DD") : "", // update separate field
                      }))
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        sx={{
                          width: '330px',
                          '& .MuiInputBase-root': { height: '40px' },
                          '& .MuiOutlinedInput-input': { padding: '8px' },
                        }}
                        required
                      />
                    )}
                  />
                </LocalizationProvider>
              </Grid>



              {/* Status Checkbox */}
              <Grid item xs={12} sm={6} sx={{ display: "flex", alignItems: "center" }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.status === "Active"}
                      onChange={handleCheckboxChange}
                      name="status"
                    />
                  }
                  label="Active"
                />
              </Grid>

              {/* Submit Button */}
              <Grid item xs={12} sx={{ display: "flex", justifyContent: "flex-start" }}>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  size="small" // MUI small preset size
                  sx={{
                    height: "50px", // set button height here
                    px: 6, // horizontal padding
                    py: 0.5, // vertical padding
                    marginLeft: 105,
                    marginTop: 3,

                    borderRadius: 1.5,
                    textTransform: "none",
                    fontWeight: 500,
                    fontSize: "0.875rem", // smaller font size
                  }}
                >
                  Save Template
                </Button>

              </Grid>


            </Grid>


          </Grid>
        </form>
      </Paper>
      <ToastContainer position="top-right" autoClose={3000} />

      <Dialog open={openListModal} onClose={() => setOpenListModal(false)} maxWidth="md" fullWidth>
        <DialogTitle>All Salary Templates</DialogTitle>
        <DialogContent>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Template Name</TableCell>
                  <TableCell>Applicable For</TableCell>
                  <TableCell>Total Gross</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {salaryList.map((salary) => (
                  <TableRow key={salary._id}>
                    <TableCell>{salary.templateName}</TableCell>
                    <TableCell>
                      {Array.isArray(salary.applicableFor)
                        ? salary.applicableFor
                          .map((item) => (item.name ? item.name : item)) // get name if exists
                          .join(", ")
                        : salary.applicableFor || ""}
                    </TableCell>

                    <TableCell>{salary.totalGross}</TableCell>
                    <TableCell>{salary.status}</TableCell>
                    <TableCell>
                      <IconButton onClick={() => handleEdit(salary)} color="primary">
                        <Edit />
                      </IconButton>
                      <IconButton onClick={() => handleDelete(salary._id)} color="error">
                        <Delete />
                      </IconButton>
                      <IconButton onClick={() => handleView(salary)} color="secondary">
                        <Visibility />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>

            </Table>
          </TableContainer>
        </DialogContent>
      </Dialog>

      <Dialog open={openViewModal} onClose={() => setOpenViewModal(false)} maxWidth="md" fullWidth>
        <DialogTitle>View Salary Template</DialogTitle>
        <DialogContent>
          {viewSalary && (
            <Box sx={{ mt: 2 }}>
              <Typography><strong>Template Name:</strong> {viewSalary.templateName}</Typography>
              <Typography>
                <strong>Applicable For:</strong>{" "}
                {Array.isArray(viewSalary.applicableFor)
                  ? viewSalary.applicableFor.map((item) => item.name || item).join(", ")
                  : viewSalary.applicableFor || ""}
              </Typography>
              <Typography><strong>Total Gross:</strong> {viewSalary.totalGross}</Typography>
              <Typography><strong>Status:</strong> {viewSalary.status}</Typography>
              <Typography sx={{ mt: 2 }}><strong>Components:</strong></Typography>
              <TableContainer component={Paper} sx={{ mt: 1 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Component</TableCell>
                      <TableCell>Percentage of Gross</TableCell>
                      <TableCell>Fixed Amount</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {viewSalary.components?.map((c, idx) => (
                      <TableRow key={idx}>
                        <TableCell>
                          {c.componentName
                            ? c.componentName
                            : c.component && typeof c.component === "object"
                              ? c.component.componentName
                              : c.component || ""}
                        </TableCell>
                        <TableCell>{c.percentageOfGross}</TableCell>
                        <TableCell>{c.fixedValue}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </DialogContent>
      </Dialog>


    </Box>
  );
}

export default SalaryTemplate;
