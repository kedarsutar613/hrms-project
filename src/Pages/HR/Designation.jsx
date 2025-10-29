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
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Card,
  CardContent,
  FormControl,
  FormControlLabel,
  Checkbox
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CloseIcon from "@mui/icons-material/Close";
import { DesignationService } from "../../API/HR Services/Designation.service";
import { DepartmentService } from "../../API/HR Services/Department.service";
import { toast,ToastContainer } from "react-toastify";


const designationService = new DesignationService();
const departmentService = new DepartmentService();
const initialDesignationData = {
  name: "",
  department: "", // Department ObjectId
  designationId: "",
  description: "",
   isReportingPerson: false,
};

const Designations = () => {
  const [designationData, setDesignationData] = useState(initialDesignationData);
   const [designations, setDesignations] = useState([]);
   const [departments, setDepartments] = useState([]);
   const [editId, setEditId] = useState(null);
   const [view, setView] = useState("list"); // 'form' or 'list'
   const [selectedDesignation, setSelectedDesignation] = useState(null);
   const [openListModal, setOpenListModal] = useState(false);
   const [loading, setLoading] = useState();
     const [search, setSearch] = useState("");

 useEffect(() => {
    fetchDesignations();
    fetchDepartments();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDesignationData((prev) => ({ ...prev, [name]: value }));
  };


 
 const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!designationData.name) {
      toast.error("Please enter designation name");
      return;
    }
    if (!designationData.department) {
      toast.error("Please select a department");
      return;
    }
    
    // Prepare data with proper types
    const payload = {
      name: designationData.name,
      department: designationData.department, // Department ObjectId
      designationId: designationData.designationId || "",
      description: designationData.description || "",
       isReportingPerson: designationData.isReportingPerson, 
    };
    
    // console.log("Sending payload:", payload);
    
    try {
      if (editId) {
        await designationService.updateDesignations(editId, payload);
        toast.success("Designation updated successfully!");
        setEditId(null);
      } else {
        await designationService.addDesignation(payload);
        toast.success("Designation added successfully!");
      }
      setDesignationData(initialDesignationData);
      await fetchDesignations();
      setView("list");
    } catch (err) {
      console.error("Full error:", err);
      console.error("Error response:", err.response);
      const errorMessage = err.response?.data?.message || err.response?.data?.error || "Failed to save designation";
      toast.error(errorMessage);
    }
  };



 const fetchDesignations = async () => {
    try {
      const response = await designationService.getDesignations();
      console.log("Full response from API:", response);
      
      const data = response?.data;
      if (Array.isArray(data)) {
        setDesignations(data);
      } else if (data && typeof data === 'object') {
        setDesignations([data]);
      } else {
        setDesignations([]);
      }
    } catch (err) {
      console.error("Error fetching designations:", err);
      toast.error("Failed to fetch designations");
      setDesignations([]);
    }
  };

   const fetchDepartments = async () => {
      try {
        const response = await departmentService.getDepartments();
        setDepartments(response?.data || []);
      } catch (err) {
        console.error("Error fetching departments:", err);
        toast.error("Failed to fetch departments");
      }
    };

 const handleEdit = (designation) => {
  // Extract department _id from populated department
  const departmentId =
    typeof designation.department === "object"
      ? designation.department?._id || ""
      : designation.department || "";

  setDesignationData({
    name: designation.name || "",
    department: departmentId,
    designationId: designation.designationId || "",
    description: designation.description || "",
     isReportingPerson: designation.isReportingPerson || false, 
  });

  setEditId(designation._id);

  // Close the list dialog
  setOpenListModal(false);

  // Optional: switch to form view if you have a view state
  setView("form");
};


const handleDelete = async (id) => {
  if (!window.confirm("Are you sure you want to delete this designation?")) return;

  try {
    await designationService.deleteDesignations(id); 
    console.log("fg",id)
    toast.success("Designation deleted successfully!");
    fetchDesignations(); // refresh table
  } catch (err) {
    console.error("Error deleting designation:", err.response?.data || err.message);
    toast.error(err.response?.data?.message || "Failed to delete designation");
  }
};

    const handleView = (designation) => {
    
    setSelectedDesignation(designation);
  };

  const handleClose = () => {
    // console.log("Closing dialog");
    setSelectedDesignation(null);
  };



  const filteredDesignations = designations.filter(
    (d) =>
      d.name?.toLowerCase().includes(search.toLowerCase()) ||
      d.department?.name?.toLowerCase().includes(search.toLowerCase()) ||
      d.designationId?.toLowerCase().includes(search.toLowerCase())
  );


  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: "auto" }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4" fontWeight="bold">
          {editId ? "Update Designation" : "Add Designation"}
        </Typography>
        <Button
          variant="outlined"
          onClick={() => {
            setOpenListModal(true);
             fetchDesignations();
          }}
        >
          View All Designation
        </Button>
      </Box>

      {/* Form */}
     <Paper elevation={3} sx={{ p: 3, borderRadius: 1 }}>
 

  <form onSubmit={handleSubmit}>
    <Grid container spacing={2} alignItems="center">
      {/* Name */}
      <Grid item xs={12} sm={4}>
        <Typography variant="body2" sx={{ mb: 1 }}>
          Name
        </Typography>
        <TextField
          fullWidth
          name="name"
          value={designationData.name}
          onChange={handleChange}
          variant="outlined"
          sx={{
            width: '330px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
          required
        />
      </Grid>

      {/* Department */}
      <Grid item xs={12} sm={4}>
        <Typography variant="body2" sx={{ mb: 1}}>
          Department
        </Typography>
        <TextField
          select
          fullWidth
          name="department"
          value={designationData.department || ""}
          onChange={handleChange}
          variant="outlined"
          sx={{
            width: '200px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
          required
        >
          <MenuItem value="">Select Department</MenuItem>
          {departments.map((department) => (
            <MenuItem key={department._id} value={department._id}>
              {department.name} {department.departmentId ? `(${department.departmentId})` : ""}
            </MenuItem>
          ))}
        </TextField>
      </Grid>

      {/* Designation ID */}
      <Grid item xs={12} sm={4}>
        <Typography variant="body2" sx={{ mb: 1 }}>
          Designation ID
        </Typography>
        <TextField
          fullWidth
          name="designationId"
          value={designationData.designationId}
          onChange={handleChange}
          variant="outlined"
          sx={{
            width: '100px',
            '& .MuiInputBase-root': { height: '40px' },
            '& .MuiOutlinedInput-input': { padding: '8px' },
          }}
          required
        />
      </Grid>

      {/* Description */}
   <Grid item xs={12} sm={4}>
  <Typography variant="body2" sx={{ mb: 1 }}>
    Description
  </Typography>
  <TextField
    fullWidth
    name="description"
    value={designationData.description || ""}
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



<Grid item xs={12} sm={4}>
  <FormControlLabel
    control={
      <Checkbox
        checked={Boolean(designationData.isReportingPerson)} // Always boolean
        onChange={(e) =>
          setDesignationData((prev) => ({
            ...prev,
            isReportingPerson: e.target.checked, // true if checked, false if unchecked
          }))
        }
        color="primary"
      />
    }
    label="Is Reporting Person"
  />
</Grid>

      

      {/* Submit Button */}
      <Grid item xs={12} sx={{ display: "flex", justifyContent: "flex-end" }}>
        <Button
          type="submit"
          variant="contained"
          color="primary"
           sx={{ mt: 2, width: '150px', height: '40px', ml: 120 }}
          disabled={loading}
        >
          {loading ? "Saving..." : editId ? "Update" : "Save"}
        </Button>
      </Grid>
    </Grid>
  </form>
</Paper>

    <Dialog open={openListModal} onClose={() => setOpenListModal(false)} fullWidth maxWidth="lg">
        <DialogTitle>
          All Designations
          <IconButton
            aria-label="close"
            onClick={() => setOpenListModal(false)}
            sx={{ position: "absolute", right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {/* 🔍 Search Bar */}
          <Box sx={{ mb: 2, display: "flex", justifyContent: "space-between" }}>
            <TextField
              placeholder="Search by name, department, or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="small"
              sx={{ width: "50%" }}
            />
            
          </Box>

          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>Name</TableCell>
                  <TableCell  sx={{ fontWeight: 'bold', fontSize: '18px' }}>Department</TableCell>
                  <TableCell  sx={{ fontWeight: 'bold', fontSize: '18px' }}>ID</TableCell>
                  <TableCell  sx={{ fontWeight: 'bold', fontSize: '18px' }}>Description</TableCell>
                  <TableCell  sx={{ fontWeight: 'bold', fontSize: '18px' }}> ISReporting</TableCell>
                  <TableCell  sx={{ fontWeight: 'bold', fontSize: '18px' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredDesignations.length > 0 ? (
                  filteredDesignations.map((d) => (
                    <TableRow key={d._id}>
                      <TableCell>{d.name}</TableCell>
                      <TableCell>{d.department?.name || "-"}</TableCell>
                      <TableCell>{d.designationId || "-"}</TableCell>
                      <TableCell>{d.description || "-"}</TableCell>
                      <TableCell>{d.isReportingPerson ? "Yes" : "No"}</TableCell>
                      <TableCell>
                        <IconButton onClick={() => handleEdit(d)} color="primary">
                          <EditIcon />
                        </IconButton>
                        <IconButton onClick={() => handleDelete(d._id)} color="error">
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      No records found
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
      <ToastContainer position="top-right" autoClose={3000} />
    </Box>
  );
};

export default Designations;
