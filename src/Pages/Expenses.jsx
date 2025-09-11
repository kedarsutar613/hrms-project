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
import { ExpensesService } from "../API/Expenses.services";

const paymentService = new ExpensesService();

const Expenses = () => {
  const [paymentData, setPaymentData] = useState({
    firm: "",
    category: "",
    date: "",
    payee: "",
    amount: "",
    receiptPhoto: "",
  });

  const [payments, setPayments] = useState([]);
  const [editId, setEditId] = useState(null);

  // Fetch existing payments
  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const response = await paymentService.getexpenses();
      const data = response?.data || response;
      setPayments(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error("Error fetching payments:", err.response?.data || err.message);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPaymentData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setPaymentData((prev) => ({ ...prev, receiptPhoto: file }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      Object.keys(paymentData).forEach((key) => {
        formData.append(key, paymentData[key]);
      });

      if (editId) {
        await paymentService.updateexpenses(editId, formData);
        setEditId(null);
      } else {
        await paymentService.addexpenses(formData);
      }

      setPaymentData({
        firm: "",
        category: "",
        date: "",
        payee: "",
        amount: "",
        receiptPhoto: "",
      });

      fetchPayments();
    } catch (err) {
      console.error("Error saving payment:", err.response?.data || err.message);
    }
  };

  const handleEdit = (payment) => {
    setPaymentData({
      firm: payment.firm,
      category: payment.category,
      date: payment.date,
      payee: payment.payee,
      amount: payment.amount,
      receiptPhoto: payment.receiptPhoto || "",
    });
    setEditId(payment._id);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this payment?")) {
      try {
        await paymentService.deleteexpenses(id);
        fetchPayments();
      } catch (err) {
        console.error("Error deleting payment:", err.response?.data || err.message);
      }
    }
  };

  return (
    <Box p={3}>
      <Typography variant="h5" mb={2}>
        {editId ? "Update Payment" : "Add Payment"}
      </Typography>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <Grid container spacing={2} mb={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Firm"
              name="firm"
              value={paymentData.firm}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Category"
              name="category"
              value={paymentData.category}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Date"
              name="date"
              type="date"
              value={paymentData.date}
              onChange={handleChange}
              fullWidth
              InputLabelProps={{ shrink: true }}
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Payee"
              name="payee"
              value={paymentData.payee}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Amount"
              name="amount"
              type="number"
              value={paymentData.amount}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Button variant="outlined" component="label" fullWidth>
              {paymentData.receiptPhoto ? "Change Receipt Photo" : "Upload Receipt Photo"}
              <input type="file" hidden onChange={handleFileChange} />
            </Button>
            {paymentData.receiptPhoto && <Typography mt={1}>{paymentData.receiptPhoto.name || paymentData.receiptPhoto}</Typography>}
          </Grid>
        </Grid>

        <Button type="submit" variant="contained" color="primary">
          {editId ? "Update Payment" : "Add Payment"}
        </Button>
      </form>

      {/* Table */}
      <Box mt={4} sx={{ overflowX: "auto" }}>
        <TableContainer component={Paper}>
          <Table sx={{ minWidth: 900 }}>
            <TableHead>
              <TableRow>
                <TableCell>Firm</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Payee</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Receipt Photo</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {payments.map((payment) => (
                <TableRow key={payment._id}>
                  <TableCell>{payment.firm}</TableCell>
                  <TableCell>{payment.category}</TableCell>
                  <TableCell>{payment.date}</TableCell>
                  <TableCell>{payment.payee}</TableCell>
                  <TableCell>₹{payment.amount}</TableCell>
                  <TableCell>
                    {payment.receiptPhoto && (
                      <a href={payment.receiptPhoto} target="_blank" rel="noopener noreferrer">
                        View
                      </a>
                    )}
                  </TableCell>
                  <TableCell>
                    <IconButton color="primary" onClick={() => handleEdit(payment)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton color="error" onClick={() => handleDelete(payment._id)}>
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

export default Expenses;
