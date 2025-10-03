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
import { InvoiceService } from "../../API/SuperAdmin/Invoice.Service";

const invoiceService = new InvoiceService();

const InvoiceMasterPage = () => {
  const [invoiceData, setInvoiceData] = useState({
    client: "",
    firm: "",
    items: "",
    amount: "",
    tax: "",
    dueDate: "",
    payments: "",
  });

  const [invoices, setInvoices] = useState([]);
  const [editId, setEditId] = useState(null);

  // Fetch invoices on load
  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const response = await invoiceService.getInvoice();
      const data = response?.data || response;
      setInvoices(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error("Error fetching invoices:", err.response?.data || err.message);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setInvoiceData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await invoiceService.updateInvoice(editId, invoiceData);
        setEditId(null);
      } else {
        await invoiceService.addInvoice(invoiceData);
      }
      setInvoiceData({
        client: "",
        firm: "",
        items: "",
        amount: "",
        tax: "",
        dueDate: "",
        payments: "",
      });
      fetchInvoices();
    } catch (err) {
      console.error("Error saving invoice:", err.response?.data || err.message);
    }
  };

  const handleEdit = (invoice) => {
    setInvoiceData({
      client: invoice.client,
      firm: invoice.firm,
      items: invoice.items,
      amount: invoice.amount,
      tax: invoice.tax,
      dueDate: invoice.dueDate,
      Payments: invoice.payments,
    });
    setEditId(invoice._id);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this invoice?")) {
      try {
        await invoiceService.deleteInvoice(id);
        fetchInvoices();
      } catch (err) {
        console.error("Error deleting invoice:", err.response?.data || err.message);
      }
    }
  };

  return (
  <Box p={3}>
     <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                        <Typography variant="h5" mb={2}>
                 
                </Typography>
                           
                            <Button variant="outlined" onClick={() => setView("list")}>View All InVoice</Button>
                        </Box>
  <Typography variant="h5" mb={2}>
    {editId ? "Update Invoice" : "Add Invoice"}
  </Typography>

  {/* Form */}
   <Paper elevation={3} sx={{p: 3}}>
  <form onSubmit={handleSubmit}>
     <Grid item xs={12}>
        <Typography variant="h6">Bill To</Typography>
      </Grid>
    <Grid container spacing={2} mb={2}>
      {/* Bill To */}
     

     <Grid item xs={12} sm={6}>
  <label htmlFor="recipientName" style={{ marginBottom: "8px", display: "block" }}>
    Recipient Name
  </label>
  <TextField
    id="recipientName"
    name="recipientName"
    value={invoiceData.billTo?.recipientName || ""}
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
  <label htmlFor="recipientName" style={{ marginBottom: "8px", display: "block" }}>
    Recipient Name
  </label>
  <TextField
    id="recipientName"
    name="billTo.recipientName"
    value={invoiceData.billTo?.recipientName || ""}
    onChange={handleChange}
    variant="outlined"
    sx={{
      width: "330px",
      "& .MuiInputBase-root": { height: "40px" },
      "& .MuiOutlinedInput-input": { padding: "8px" },
    }}
  />
</Grid>


  {/* City */}
<Grid item xs={12} sm={6}>
  <label htmlFor="billTo.city" style={{ marginBottom: "8px", display: "block" }}>
    City
  </label>
  <TextField
    id="billTo.city"
    name="billTo.city"
    value={invoiceData.billTo?.city || ""}
    onChange={handleChange}
    variant="outlined"
    sx={{
      width: "330px",
      "& .MuiInputBase-root": { height: "40px" },
      "& .MuiOutlinedInput-input": { padding: "8px" },
    }}
  />
</Grid>

{/* Zip Code */}
<Grid item xs={12} sm={6}>
  <label htmlFor="billTo.zipCode" style={{ marginBottom: "8px", display: "block" }}>
    Zip Code
  </label>
  <TextField
    id="billTo.zipCode"
    name="billTo.zipCode"
    value={invoiceData.billTo?.zipCode || ""}
    onChange={handleChange}
    variant="outlined"
    sx={{
      width: "330px",
      "& .MuiInputBase-root": { height: "40px" },
      "& .MuiOutlinedInput-input": { padding: "8px" },
    }}
  />
</Grid>

{/* State */}
<Grid item xs={12} sm={6}>
  <label htmlFor="billTo.state" style={{ marginBottom: "8px", display: "block" }}>
    State
  </label>
  <TextField
    id="billTo.state"
    name="billTo.state"
    value={invoiceData.billTo?.state || ""}
    onChange={handleChange}
    variant="outlined"
    sx={{
      width: "330px",
      "& .MuiInputBase-root": { height: "40px" },
      "& .MuiOutlinedInput-input": { padding: "8px" },
    }}
  />
</Grid>

    

      {/* Ship To */}
      <Grid item xs={12} sm={6} marginRight={55}>
        <Typography variant="h6">Ship To</Typography>
      </Grid>

{/* BILL TO Section */}
<Grid container spacing={2}>
  <Grid item xs={12} sm={6}>
    <label htmlFor="billTo.recipientName" style={{ marginBottom: "8px", display: "block" }}>
      Recipient Name
    </label>
    <TextField
      id="billTo.recipientName"
      name="billTo.recipientName"
      value={invoiceData.billTo?.recipientName || ""}
      onChange={handleChange}
      variant="outlined"
      sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: "8px" } }}
    />
  </Grid>

  <Grid item xs={12} sm={6}>
    <label htmlFor="billTo.street" style={{ marginBottom: "8px", display: "block" }}>
      Street
    </label>
    <TextField
      id="billTo.street"
      name="billTo.street"
      value={invoiceData.billTo?.street || ""}
      onChange={handleChange}
      variant="outlined"
      sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: "8px" } }}
    />
  </Grid>

  <Grid item xs={12} sm={6}>
    <label htmlFor="billTo.city" style={{ marginBottom: "8px", display: "block" }}>
      City
    </label>
    <TextField
      id="billTo.city"
      name="billTo.city"
      value={invoiceData.billTo?.city || ""}
      onChange={handleChange}
      variant="outlined"
      sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: "8px" } }}
    />
  </Grid>

  <Grid item xs={12} sm={6}>
    <label htmlFor="billTo.zipCode" style={{ marginBottom: "8px", display: "block" }}>
      Zip Code
    </label>
    <TextField
      id="billTo.zipCode"
      name="billTo.zipCode"
      value={invoiceData.billTo?.zipCode || ""}
      onChange={handleChange}
      variant="outlined"
      sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: "8px" } }}
    />
  </Grid>

  <Grid item xs={12} sm={6}>
    <label htmlFor="billTo.state" style={{ marginBottom: "8px", display: "block" }}>
      State
    </label>
    <TextField
      id="billTo.state"
      name="billTo.state"
      value={invoiceData.billTo?.state || ""}
      onChange={handleChange}
      variant="outlined"
      sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: "8px" } }}
    />
  </Grid>
</Grid>

     
      {/* Items */}
   
      {/* Totals */}
     
     
      
    

     
    </Grid>

    <Button type="submit" variant="contained" color="primary">
      {editId ? "Update Invoice" : "Add Invoice"}
    </Button>
  </form>
  </Paper>
</Box>

  );
};

export default InvoiceMasterPage;
