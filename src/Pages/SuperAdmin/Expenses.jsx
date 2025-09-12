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
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { ExpensesService } from "../../API/Expenses.services";

const expensesService = new ExpensesService();

const Expenses = () => {
  const [formData, setFormData] = useState({
    firm: "",
    category: "",
    date: "",
    payee: "",
    amount: "",
    receiptPhoto: null,
  });

  const [expenses, setExpenses] = useState([]);
  const [firms, setFirms] = useState([]); // unique firms for dropdown
  const [editId, setEditId] = useState(null);

  // Fetch expenses on mount
  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      const response = await expensesService.getexpenses();
      const data = response?.data || response;
      const expensesArray = Array.isArray(data) ? data : [data];

      setExpenses(expensesArray);

      // Extract unique firms safely
      const uniqueFirms = Array.from(
        new Map(
          expensesArray
            .filter((e) => e.firm)
            .map((e) => [e.firm._id, e.firm])
        ).values()
      );

      setFirms(uniqueFirms);
    } catch (err) {
      console.error("Error fetching expenses:", err.response?.data || err.message);
    }
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle file change
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFormData((prev) => ({ ...prev, receiptPhoto: file }));
  };

  // Handle form submit (add/update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append("firm", formData.firm);
      fd.append("category", formData.category);
      fd.append("date", formData.date);
      fd.append("payee", formData.payee);
      fd.append("amount", String(formData.amount));

      if (formData.receiptPhoto) {
        fd.append("receiptPhoto", formData.receiptPhoto);
      }

      if (editId) {
        await expensesService.updateexpenses(editId, fd);
        setEditId(null);
      } else {
        await expensesService.addexpenses(fd);
      }

      setFormData({
        firm: "",
        category: "",
        date: "",
        payee: "",
        amount: "",
        receiptPhoto: null,
      });

      fetchExpenses();
    } catch (err) {
      console.error("Error saving expense:", err.response?.data || err.message);
      alert("Save failed: " + (err.response?.data?.message || "Internal Server Error"));
    }
  };

  // Handle edit click
  const handleEdit = (expense) => {
    setFormData({
      firm: expense.firm?._id || "",
      category: expense.category || "",
      date: expense.date ? expense.date.split("T")[0] : "",
      payee: expense.payee || "",
      amount: expense.amount || "",
      receiptPhoto: null,
    });
    setEditId(expense._id);
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this expense?")) {
      try {
        await expensesService.deleteexpenses(id);
        fetchExpenses();
      } catch (err) {
        console.error("Error deleting expense:", err.response?.data || err.message);
      }
    }
  };

  return (
    <Box p={3}>
      <Typography variant="h5" mb={2}>
        {editId ? "Update Expense" : "Add Expense"}
      </Typography>

      <form onSubmit={handleSubmit}>
        <Grid container spacing={2} mb={2}>
          {/* Firm Dropdown */}
          <Grid item xs={12} sm={6}>
            <TextField
              select
              label="Firm"
              name="firm"
              value={formData.firm}
              onChange={handleChange}
              fullWidth
              required
            >
              {firms.map((firm) => (
                <MenuItem key={firm._id} value={firm._id}>
                  {firm.name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* Category */}
          <Grid item xs={12} sm={6}>
            <TextField
              label="Category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>

          {/* Date */}
          <Grid item xs={12} sm={6}>
            <TextField
              label="Date"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              fullWidth
              InputLabelProps={{ shrink: true }}
              required
            />
          </Grid>

          {/* Payee */}
          <Grid item xs={12} sm={6}>
            <TextField
              label="Payee"
              name="payee"
              value={formData.payee}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>

          {/* Amount */}
          <Grid item xs={12} sm={6}>
            <TextField
              label="Amount"
              name="amount"
              type="number"
              value={formData.amount}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>

          {/* Receipt Photo */}
          <Grid item xs={12} sm={6}>
            <Button variant="outlined" component="label" fullWidth>
              {formData.receiptPhoto ? "Change Receipt Photo" : "Upload Receipt Photo"}
              <input type="file" hidden onChange={handleFileChange} />
            </Button>
            {formData.receiptPhoto ? (
              <Typography mt={1}>{formData.receiptPhoto.name}</Typography>
            ) : editId && expenses.find(e => e._id === editId)?.receiptPhoto ? (
              <Typography mt={1}>
                <a
                  href={expenses.find(e => e._id === editId).receiptPhoto}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View existing photo
                </a>
              </Typography>
            ) : null}
          </Grid>
        </Grid>

        <Button type="submit" variant="contained" color="primary">
          {editId ? "Update Expense" : "Add Expense"}
        </Button>
      </form>

      {/* Expenses Table */}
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
              {expenses.map((expense) => (
                <TableRow key={expense._id}>
                  <TableCell>{expense.firm?.name}</TableCell>
                  <TableCell>{expense.category}</TableCell>
                  <TableCell>{expense.date?.split("T")[0]}</TableCell>
                  <TableCell>{expense.payee}</TableCell>
                  <TableCell>₹{expense.amount}</TableCell>
                  <TableCell>
                    {expense.receiptPhoto && (
                      <a
                        href={expense.receiptPhoto}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View
                      </a>
                    )}
                  </TableCell>
                  <TableCell>
                    <IconButton color="primary" onClick={() => handleEdit(expense)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton color="error" onClick={() => handleDelete(expense._id)}>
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
