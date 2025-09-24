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
      <Typography variant="h5" mb={2}>
        {editId ? "Update Quotation" : "Add Quotation"}
      </Typography>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <Grid container spacing={2} mb={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Client Firm"
              name="clientFirm"
              value={quotationData.clientFirm}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Services"
              name="services"
              value={quotationData.services}
              onChange={handleChange}
              fullWidth
              multiline
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              label="Rate"
              name="rate"
              type="number"
              value={quotationData.rate}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              label="Tax (%)"
              name="tax"
              type="number"
              value={quotationData.tax}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              label="Validity"
              name="validity"
              value={quotationData.validity}
              onChange={handleChange}
              fullWidth
              placeholder="e.g. 30 Days"
            />
          </Grid>
        </Grid>

        <Button type="submit" variant="contained" color="primary">
          {editId ? "Update Quotation" : "Add Quotation"}
        </Button>
      </form>

      {/* Table */}
      <Box mt={4} sx={{ overflowX: "auto" }}>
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
      </Box>
    </Box>
  );
};

export default QuotationMasterPage;
