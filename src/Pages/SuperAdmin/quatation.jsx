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
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { QuotationService } from "../../API/SuperAdmin/quatation.service"; 

const quotationService = new QuotationService();


const QuotationMasterPage = () => {
  const [quotationData, setQuotationData] = useState({
    clientFirm: "",
    services: "",
    rate: "",
    tax: "",
    validity: "",
  });

  const [quotations, setQuotations] = useState([]);
  const [editId, setEditId] = useState(null);

  // Fetch quotations on load
  useEffect(() => {
    fetchQuotations();
  }, []);

  const fetchQuotations = async () => {
    try {
      const response = await quotationService.getQuotations();
      const data = response?.data || response;
      setQuotations(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error("Error fetching quotations:", err.response?.data || err.message);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setQuotationData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await quotationService.updateQuotation(editId, quotationData);
        setEditId(null);
      } else {
        await quotationService.addQuotation(quotationData);
      }
      setQuotationData({
        clientFirm: "",
        services: "",
        rate: "",
        tax: "",
        validity: "",
      });
      fetchQuotations();
    } catch (err) {
      console.error("Error saving quotation:", err.response?.data || err.message);
    }
  };

  const handleEdit = (quotation) => {
    setQuotationData({
      clientFirm: quotation.clientFirm,
      services: quotation.services,
      rate: quotation.rate,
      tax: quotation.tax,
      validity: quotation.validity,
    });
    setEditId(quotation._id);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this quotation?")) {
      try {
        await quotationService.deleteQuotation(id);
        fetchQuotations();
      } catch (err) {
        console.error("Error deleting quotation:", err.response?.data || err.message);
      }
    }
  };

  return (
    <Box p={3}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h5" mb={2}>
              {editId ? "Update Quatation" : "Add Quatation"}
            </Typography>
                       
                        <Button variant="outlined" onClick={() => setView("list")}>View All Quatation</Button>
                    </Box>
      {/* Form */}
      <Paper elevation={3} sx={{p: 3}}>
      <form onSubmit={handleSubmit}>
      <Grid container spacing={2} mb={2}>
  <Grid item xs={12} sm={6}>
    <label htmlFor="gstExemption" style={{ marginBottom: "8px", display: "block" }}>
      GST Exemption
    </label>
    <TextField
      id="gstExemption"
      name="gstExemption"
      value={quotationData.gstExemption || ""}
      onChange={handleChange}
      variant="outlined"
      sx={{
        width: "330px",
        "& .MuiInputBase-root": { height: "40px" },
        "& .MuiOutlinedInput-input": { padding: "8px" },
      }}
    />
  </Grid>

  <Grid item xs={12} sm={6}>
    <label htmlFor="status" style={{ marginBottom: "8px", display: "block" }}>
      Status
    </label>
    <TextField
      id="status"
      name="status"
      value={quotationData.status || ""}
      onChange={handleChange}
      variant="outlined"
      sx={{
        width: "330px",
        "& .MuiInputBase-root": { height: "40px" },
        "& .MuiOutlinedInput-input": { padding: "8px" },
      }}
    />
  </Grid>

  <Grid item xs={12} sm={6}>
    <label htmlFor="clientFirm" style={{ marginBottom: "8px", display: "block" }}>
      Client Firm
    </label>
    <TextField
      id="clientFirm"
      name="clientFirm"
      value={quotationData.clientFirm || ""}
      onChange={handleChange}
      variant="outlined"
      sx={{
        width: "330px",
        "& .MuiInputBase-root": { height: "40px" },
        "& .MuiOutlinedInput-input": { padding: "8px" },
      }}
    />
  </Grid>

  <Grid item xs={12} sm={6}>
    <label htmlFor="services" style={{ marginBottom: "8px", display: "block" }}>
      Services
    </label>
    <TextField
      id="services"
      name="services"
      value={quotationData.services || ""}
      onChange={handleChange}
      variant="outlined"
      sx={{
        width: "330px",
        "& .MuiInputBase-root": { height: "40px" },
        "& .MuiOutlinedInput-input": { padding: "8px" },
      }}
    />
  </Grid>

  <Grid item xs={12} sm={6}>
    <label htmlFor="rate" style={{ marginBottom: "8px", display: "block" }}>
      Rate
    </label>
    <TextField
      id="rate"
      name="rate"
      type="number"
      value={quotationData.rate || ""}
      onChange={handleChange}
      variant="outlined"
      sx={{
        width: "330px",
        "& .MuiInputBase-root": { height: "40px" },
        "& .MuiOutlinedInput-input": { padding: "8px" },
      }}
    />
  </Grid>

  <Grid item xs={12} sm={6}>
    <label htmlFor="tax" style={{ marginBottom: "8px", display: "block" }}>
      Tax (%)
    </label>
    <TextField
      id="tax"
      name="tax"
      type="number"
      value={quotationData.tax || ""}
      onChange={handleChange}
      variant="outlined"
      sx={{
        width: "330px",
        "& .MuiInputBase-root": { height: "40px" },
        "& .MuiOutlinedInput-input": { padding: "8px" },
      }}
    />
  </Grid>

  <Grid item xs={12} sm={6}>
    <label htmlFor="validity" style={{ marginBottom: "8px", display: "block" }}>
      Validity
    </label>
    <TextField
      id="validity"
      name="validity"
      value={quotationData.validity || ""}
      onChange={handleChange}
      variant="outlined"
      sx={{
        width: "330px",
        "& .MuiInputBase-root": { height: "40px" },
        "& .MuiOutlinedInput-input": { padding: "8px" },
      }}
    />
  </Grid>
</Grid>


        <Button type="submit" variant="contained" color="primary">
          {editId ? "Update Quotation" : "Add Quotation"}
        </Button>
      </form>
</Paper>
      {/* Table */}
      {/* <Box mt={4} sx={{ overflowX: "auto" }}>
        <TableContainer component={Paper}>
          <Table sx={{ minWidth: 800 }}>
            <TableHead>
              <TableRow>
                <TableCell>Client Firm</TableCell>
                <TableCell>Services</TableCell>
                <TableCell>Rate</TableCell>
                <TableCell>Tax</TableCell>
                <TableCell>Validity</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {quotations.map((quotation) => (
                <TableRow key={quotation._id}>
                  <TableCell>{quotation.clientFirm}</TableCell>
                  <TableCell>{quotation.services}</TableCell>
                  <TableCell>₹{quotation.rate}</TableCell>
                  <TableCell>{quotation.tax}%</TableCell>
                  <TableCell>{quotation.validity}</TableCell>
                  <TableCell>
                    <IconButton color="primary" onClick={() => handleEdit(quotation)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton color="error" onClick={() => handleDelete(quotation._id)}>
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box> */}
    </Box>
  );
};

export default QuotationMasterPage;
