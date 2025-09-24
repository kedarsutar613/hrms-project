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
      <Typography variant="h5" mb={2}>
        {editId ? "Update Invoice" : "Add Invoice"}
      </Typography>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <Grid container spacing={2} mb={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Client"
              name="client"
              value={invoiceData.client}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Firm"
              name="firm"
              value={invoiceData.firm}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="Items"
              name="items"
              value={invoiceData.items}
              onChange={handleChange}
              fullWidth
              multiline
              required
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              label="Amount"
              name="amount"
              type="number"
              value={invoiceData.amount}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              label="Tax (%)"
              name="tax"
              type="number"
              value={invoiceData.tax}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              label="Due Date"
              name="dueDate"
              type="date"
              value={invoiceData.dueDate}
              onChange={handleChange}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
       <Grid item xs={12} sm={6}>
  <TextField
    label="Payments"
    name="payments"
    value={invoiceData.payments}
    onChange={handleChange}
    fullWidth
  />
</Grid>

        </Grid>

        <Button type="submit" variant="contained" color="primary">
          {editId ? "Update Invoice" : "Add Invoice"}
        </Button>
      </form>

      {/* Table */}
      <Box mt={4} sx={{ overflowX: "auto" }}>
        <TableContainer component={Paper}>
          <Table sx={{ minWidth: 900 }}>
            <TableHead>
              <TableRow>
                <TableCell>Client</TableCell>
                <TableCell>Firm</TableCell>
                <TableCell>Items</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Tax</TableCell>
                <TableCell>Due Date</TableCell>
                <TableCell>Payments</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {invoices.map((invoice) => (
                <TableRow key={invoice._id}>
                  <TableCell>{invoice.client}</TableCell>
                  <TableCell>{invoice.firm}</TableCell>
                  <TableCell>{invoice.items}</TableCell>
                  <TableCell>₹{invoice.amount}</TableCell>
                  <TableCell>{invoice.tax}%</TableCell>
                  <TableCell>{invoice.dueDate}</TableCell>
                  <TableCell>{invoice.payments}</TableCell>
                  <TableCell>
                    <IconButton color="primary" onClick={() => handleEdit(invoice)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton color="error" onClick={() => handleDelete(invoice._id)}>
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

export default InvoiceMasterPage;
