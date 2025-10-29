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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TablePagination,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Divider,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Tooltip,
  CircularProgress,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { InvoiceService } from "../../API/SuperAdmin/Invoice.Service";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const invoiceService = new InvoiceService();

const InvoiceMasterPage = () => {
  const [invoiceData, setInvoiceData] = useState({
    client: "",
    firm: "",
    dueDate: "",
    invoiceDate: "",
    terms: "",
    taxRate: 0,
    subTotal: 0,
    total: 0,
    balanceDue: 0,
    pan: "",
    tan: "",
    gst:"",
    billTo: {
      recipientName: "",
      street: "",
      city: "",
      zipCode: "",
      state: "",
    },
    shipTo: {                 // <-- add this
      recipientName: "",
      street: "",
      city: "",
      
      state: "",
      district: "",      //
    },
  });


  const [items, setItems] = useState([
    { description: "", details: "", quantity: 0, rate: 0, amount: 0 },
  ]);



  const [openListModal, setOpenListModal] = useState(false);
  const [selectdInvoice, setSelectedInvoice] = useState(null);


  const [invoices, setInvoices] = useState([]);
  const [editId, setEditId] = useState(null);
  const [view, setView] = useState("form");


  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const response = await invoiceService.getInvoice();
      const data = response?.data || response;
      console.log("invoice", data)
      setInvoices(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error("Error fetching invoices:", err.response?.data || err.message);
    }
  };
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name.startsWith("billTo.")) {
      const key = name.split(".")[1];
      setInvoiceData((prev) => ({
        ...prev,
        billTo: { ...prev.billTo, [key]: value },
      }));
    } else if (name.startsWith("shipTo.")) {
      const key = name.split(".")[1];
      setInvoiceData((prev) => ({
        ...prev,
        shipTo: { ...prev.shipTo, [key]: value },
      }));
    } else {
      setInvoiceData((prev) => ({ ...prev, [name]: value }));
    }
  };



  useEffect(() => {
    calculateTotals();
  }, [items, invoiceData.taxRate]);

  const calculateTotals = () => {
    const subTotal = items.reduce((acc, item) => acc + item.amount, 0);
    const total = subTotal + (subTotal * (Number(invoiceData.taxRate) || 0)) / 100;
    setInvoiceData((prev) => ({
      ...prev,
      subTotal,
      total,
      balanceDue: total,
    }));
  };
  const handleAddRow = () => {
    setItems([
      ...items,
      { description: "", details: "", quantity: 0, rate: 0, amount: 0 },
    ]);

  };





  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...invoiceData,
        items,
      };

      if (editId) {
        await invoiceService.updateInvoice(editId, payload);
        setEditId(null);
        toast.success("Invoice updated successfully!");
      } else {
        await invoiceService.addInvoice(payload);
        toast.success("Invoice added successfully!");
      }

      // Reset form
      setInvoiceData({
        client: "",
        firm: "",
        billTo: { recipientName: "", street: "", city: "", zipCode: "", state: "" },
        shipTo: { recipientName: "", street: "", city: "", zipCode: "", state: "" },
        dueDate: "",
        invoiceDate: "",
        terms: "",
        pan: "",
        tan: "",
        gst: "",
        taxRate: 0,
        subTotal: 0,
        total: 0,
        balanceDue: 0,
      });
      setItems([{ description: "", details: "", quantity: 0, rate: 0, amount: 0 }]);

      fetchInvoices(); // Refresh invoice list
    } catch (err) {
      console.error("Error saving invoice:", err.response?.data || err.message);
      toast.error(`Error saving invoice: ${err.response?.data?.message || err.message}`);
    }
  };

  const handleEdit = (invoice) => {
    setInvoiceData({
      client: invoice.client,
      firm: invoice.firm,
      dueDate: invoice.dueDate,
      invoiceDate: invoice.invoiceDate,
      terms: invoice.terms,
      pan: invoice.pan,
      tan: invoice.tan,
      gst: invoice.gst,
      taxRate: invoice.taxRate,
      subTotal: invoice.subTotal,
      total: invoice.total,
      balanceDue: invoice.balanceDue,
      billTo: invoice.billTo || {},
      shipTo: invoice.shipTo || {},
    });
    setItems(invoice.items || [{ description: "", details: "", quantity: 0, rate: 0, amount: 0 }]);
    setEditId(invoice._id);
    setView("form"); 
  };


  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this invoice?")) {
      try {
        await invoiceService.deleteInvoice(id);
        toast.success("Invoice delete successfully!")
        fetchInvoices();
      } catch (err) {
        console.error("Error deleting invoice:", err.response?.data || err.message);
      }
    }
  };


  const handleItemChange = (index, field, value) => {
    const updatedItems = [...items];
    if (field === "rate" || field === "quantity") {
      updatedItems[index][field] = Number(value) || 0;
    } else {
      updatedItems[index][field] = value;
    }
    updatedItems[index].amount = updatedItems[index].rate * updatedItems[index].quantity;
    setItems(updatedItems);
  };


  return (
    <Box p={3}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5" mb={2}>

        </Typography>
        <Button variant="outlined" onClick={() => { setOpenListModal(true); fetchInvoices(); }}>
          View All Quotation
        </Button>



      </Box>
      <Typography variant="h5" mb={2}>
        {editId ? "Update Invoice" : "Add Invoice"}
      </Typography>


      <Paper elevation={3} sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <label htmlFor="dueDate" style={{ marginBottom: "8px", display: "block" }}>
                Due Date
              </label>
              <TextField
                id="dueDate"
                name="dueDate"
                type="date"
                value={invoiceData.dueDate || ""}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: "330px",
                  "& .MuiInputBase-root": { height: "40px" },
                  "& .MuiOutlinedInput-input": { padding: "8px" },
                }}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
             <Grid item xs={12} sm={6}>
              <label htmlFor="dueDate" style={{ marginBottom: "8px", display: "block" }}>
               InvoiceDate
              </label>
              <TextField
                id="invoiceDate"
                name="invoiceDate"
                type="date"
                value={invoiceData.invoiceDate || ""}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: "330px",
                  "& .MuiInputBase-root": { height: "40px" },
                  "& .MuiOutlinedInput-input": { padding: "8px" },
                }}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <label htmlFor="terms" style={{ marginBottom: "8px", display: "block" }}>
                Terms
              </label>
              <TextField
                id="terms"
                name="terms"
                value={invoiceData.terms || ""}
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
              <label htmlFor="terms" style={{ marginBottom: "8px", display: "block" }}>
              GST
              </label>
              <TextField
                id="gst"
                name="gst"
                value={invoiceData.gst || ""}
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
              <label htmlFor="terms" style={{ marginBottom: "8px", display: "block" }}>
                PAN
              </label>
              <TextField
                id="pan"
                name="pan"
                value={invoiceData.pan || ""}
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
              <label htmlFor="terms" style={{ marginBottom: "8px", display: "block" }}>
              TAN
              </label>
              <TextField
                id="tan"
                name="tan"
                value={invoiceData.tan || ""}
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


          <Grid item xs={12} >
            <Typography variant="h6" marginTop={3}>Bill To</Typography>
          </Grid>
          <Grid container spacing={2} mb={2} marginTop={2}>
            {/* Bill To */}


            <Grid item xs={12} sm={6}>
              <label htmlFor="recipientName" style={{ marginBottom: "8px", display: "block" }}>
                Recipient Name
              </label>
              <TextField
               
                name="billTo.recipientName"
                value={invoiceData.billTo?.recipientName || ""}
                onChange={handleChange}
                variant="outlined"
                sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: "8px" } }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <label htmlFor="recipientName" style={{ marginBottom: "8px", display: "block" }}>
                Street
              </label>
              <TextField
                
                name="billTo.street"
                value={invoiceData.billTo?.street || ""}
                onChange={handleChange}
                variant="outlined"
                sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: "8px" } }}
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
            {/* <Grid item xs={12} sm={6}>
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
            </Grid> */}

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
            <Grid  sm={6} marginRight={70} marginTop={10} marginLeft={-43}>
              <Typography variant="h6">Contact Details</Typography>
            </Grid>

            {/* BILL TO Section */}
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <label htmlFor="billTo.recipientName" style={{ marginBottom: "8px", display: "block" }}>
                  Recipient Name
                </label>
                <TextField
                
                  name="shipTo.recipientName"
                  value={invoiceData.shipTo?.recipientName || ""}
                  onChange={handleChange}
                  variant="outlined"
                  sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: "8px" } }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <label htmlFor="billTo.street" style={{ marginBottom: "8px", display: "block" }}>
               Building/Street
                </label>
                <TextField
                  
                  name="shipTo.street"
                  value={invoiceData.shipTo?.street || ""}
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
                 
                  name="shipTo.city"
                  value={invoiceData.shipTo?.city || ""}
                  onChange={handleChange}
                  variant="outlined"
                  sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: "8px" } }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <label htmlFor="billTo.zipCode" style={{ marginBottom: "8px", display: "block" }}>
                 District
                </label>
                <TextField
                  
                  name="shipTo.district"
                  value={invoiceData.shipTo?.district || ""}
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
                
                  name="shipTo.state"
                  value={invoiceData.shipTo?.state || ""}
                  onChange={handleChange}
                  variant="outlined"
                  sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: "8px" } }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <label htmlFor="billTo.state" style={{ marginBottom: "8px", display: "block" }}>
               Email
                </label>
                <TextField
                
                  name="shipTo.email"
                  value={invoiceData.shipTo?.email || ""}
                  onChange={handleChange}
                  variant="outlined"
                  sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: "8px" } }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <label htmlFor="billTo.state" style={{ marginBottom: "8px", display: "block" }}>
            Phone Number
                </label>
                <TextField
                
                  name="shipTo.email"
                  value={invoiceData.shipTo?.phone || ""}
                  onChange={handleChange}
                  variant="outlined"
                  sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: "8px" } }}
                />
              </Grid>
            </Grid>
          </Grid>
          <TableContainer>
        <Table>
  <TableHead>
    <TableRow>
      <TableCell>Description</TableCell>
      <TableCell>Details</TableCell>
      <TableCell>Quantity</TableCell>
      <TableCell>Rate</TableCell>
      <TableCell>Tax (%)</TableCell>
      <TableCell>Amount</TableCell>
    </TableRow>
  </TableHead>

  <TableBody>
    {items.map((item, index) => (
      <TableRow key={index}>
        <TableCell>
          <TextField
            value={item.description}
            onChange={(e) => handleItemChange(index, "description", e.target.value)}
            variant="outlined"
            size="small"
          />
        </TableCell>

        <TableCell>
          <TextField
            value={item.details}
            onChange={(e) => handleItemChange(index, "details", e.target.value)}
            variant="outlined"
            size="small"
          />
        </TableCell>

        <TableCell>
          <TextField
            type="number"
            value={item.quantity}
            onChange={(e) => handleItemChange(index, "quantity", e.target.value)}
            variant="outlined"
            size="small"
          />
        </TableCell>

        <TableCell>
          <TextField
            type="number"
            value={item.rate}
            onChange={(e) => handleItemChange(index, "rate", e.target.value)}
            variant="outlined"
            size="small"
          />
        </TableCell>

        {/* ✅ NEW Tax column */}
        <TableCell>
          <TextField
            type="number"
            value={item.tax}
            onChange={(e) => handleItemChange(index, "tax", e.target.value)}
            variant="outlined"
            size="small"
          />
        </TableCell>

        {/* ✅ Calculated Amount */}
        <TableCell>
          <TextField
            type="number"
            value={(
              (item.quantity || 0) *
              (item.rate || 0) *
              (1 + (item.tax || 0) / 100)
            ).toFixed(2)}
            variant="outlined"
            size="small"
            InputProps={{
              readOnly: true,
            }}
          />
        </TableCell>
      </TableRow>
    ))}

    <TableRow>
      <TableCell colSpan={6}>
        <Button variant="outlined" onClick={handleAddRow}>
          + Add New
        </Button>
      </TableCell>
    </TableRow>
  </TableBody>
</Table>


            <Grid container spacing={2} mt={2}>
              {/* Sub Total */}
              <Grid item xs={12} sm={3}>
                <TextField
                  label="Total"
                  value={invoiceData.subTotal ? invoiceData.subTotal.toFixed(2) : "0.00"}
                  InputProps={{ readOnly: true }}
                  variant="outlined"
                  sx={{
                    width: "100%",
                    "& .MuiInputBase-root": { height: "40px" },
                    "& .MuiOutlinedInput-input": { padding: "8px" },
                  }}
                />
              </Grid>

              {/* Tax Rate */}
              <Grid item xs={12} sm={3}>
                <TextField
                  label="Tax Total"
                  type="number"
                  value={invoiceData.taxRate || 0}
                  onChange={(e) =>
                    setInvoiceData((prev) => ({
                      ...prev,
                      taxRate: Number(e.target.value) || 0,
                    }))
                  }
                  variant="outlined"
                  sx={{
                    width: "100%",
                    "& .MuiInputBase-root": { height: "40px" },
                    "& .MuiOutlinedInput-input": { padding: "8px" },
                  }}
                />
              </Grid>

              {/* Total */}
              <Grid item xs={12} sm={3}>
                <TextField
                  label=" Sub Total"
                  value={invoiceData.total ? invoiceData.total.toFixed(2) : "0.00"}
                  InputProps={{ readOnly: true }}
                  variant="outlined"
                  sx={{
                    width: "100%",
                    "& .MuiInputBase-root": { height: "40px" },
                    "& .MuiOutlinedInput-input": { padding: "8px" },
                  }}
                />
              </Grid>

              {/* Balance Due */}
              <Grid item xs={12} sm={3}>
                <TextField
                  label="Balance Due"
                  value={invoiceData.balanceDue ? invoiceData.balanceDue.toFixed(2) : "0.00"}
                  InputProps={{ readOnly: true }}
                  variant="outlined"
                  sx={{
                    width: "100%",
                    "& .MuiInputBase-root": { height: "40px" },
                    "& .MuiOutlinedInput-input": { padding: "8px" },
                  }}
                />
              </Grid>
            </Grid>


          </TableContainer>





          <Box mt={2}>
            <Button type="submit" variant="contained" color="primary">
              {editId ? "Update Invoice" : "Add Invoice"}
            </Button>
          </Box>
        </form>
        <Box p={3}>


          {view === "list" && (
            <Box>
              <Box mb={2}>
                <Button variant="outlined" onClick={() => setView("form")}>
                  Back to Form
                </Button>
              </Box>
              <TableContainer component={Paper} sx={{ mt: 1 }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Invoice Number</TableCell>
                      <TableCell>Client</TableCell>
                      <TableCell>Due Date</TableCell>
                      <TableCell>Total</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {invoices.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          No invoices found
                        </TableCell>
                      </TableRow>
                    )}
                    {invoices.map((inv) => (
                      <TableRow key={inv._id}>
                        <TableCell>{inv.invoiceNumber}</TableCell>
                        <TableCell>{inv.client}</TableCell>
                        <TableCell>{inv.dueDate}</TableCell>
                        <TableCell>{inv.total}</TableCell>
                        <TableCell>
                          <IconButton onClick={() => handleEdit(inv)} color="primary">
                            <EditIcon />
                          </IconButton>
                          <IconButton onClick={() => handleDelete(inv._id)} color="error">
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </Box>
      </Paper>
      {view === "list" && (
        <Box>
          <Box mb={2}>
            <Button variant="outlined" onClick={() => setView("form")}>
              Back to Form
            </Button>
          </Box>
          <TableContainer component={Paper} sx={{ mt: 1 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Invoice Number</TableCell>
                  <TableCell>Client</TableCell>
                  <TableCell>Due Date</TableCell>
                  <TableCell>Total</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {invoices.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      No invoices found
                    </TableCell>
                  </TableRow>
                )}
                {invoices.map((inv) => (
                  <TableRow key={inv._id}>
                    <TableCell>{inv.invoiceNumber}</TableCell>
                    <TableCell>{inv.client}</TableCell>
                    <TableCell>{inv.dueDate}</TableCell>
                    <TableCell>{inv.total}</TableCell>
                    <TableCell>
                      <IconButton onClick={() => handleEdit(inv)} color="primary">
                        <EditIcon />
                      </IconButton>
                      <IconButton onClick={() => handleDelete(inv._id)} color="error">
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />


      <Dialog
        open={openListModal}
        onClose={() => setOpenListModal(false)}
        maxWidth="md"
        fullWidth
      >
        <Box p={3}>
          <Typography variant="h6" mb={2}>
            All Invoices
          </Typography>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Client Name</TableCell>
                  <TableCell>Owner</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Invoice Date</TableCell>
                  <TableCell>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {invoices.map((inv) => (
                  <TableRow key={inv._id}>
                    <TableCell>{inv.clientName?.name}</TableCell>
                    <TableCell>{inv.invoiceOwner}</TableCell>
                    <TableCell>{inv.invoiceStatus}</TableCell>
                    <TableCell>{inv.invoiceDate}</TableCell>
                    <TableCell>
                      <Button onClick={() => {
                        handleEdit(inv);
                        setOpenListModal(false); // close dialog
                      }}>
                        <EditIcon />
                      </Button>

                      <Button onClick={() => handleDelete(inv._id)}>
                        <DeleteIcon />
                      </Button>
                      <Button onClick={() => setSelectedInvoice(inv)}>
                        <VisibilityIcon />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Dialog>


      <Dialog
        open={!!selectdInvoice}
        onClose={() => setSelectedInvoice(null)}
        maxWidth="sm"
        fullWidth
      >
        <Box p={3}>
          <Typography variant="h6" mb={2}>
            Invoice Details
          </Typography>

          {selectdInvoice && (
            <TableContainer>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell><b>Client Name</b></TableCell>
                    <TableCell>{selectdInvoice.clientName?.name || "-"}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><b>Owner</b></TableCell>
                    <TableCell>{selectdInvoice.invoiceOwner}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><b>Status</b></TableCell>
                    <TableCell>{selectdInvoice.invoiceStatus}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><b>Invoice Date</b></TableCell>
                    <TableCell>{selectdInvoice.invoiceDate}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><b>Due Date</b></TableCell>
                    <TableCell>{selectdInvoice.dueDate}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><b>Tax %</b></TableCell>
                    <TableCell>{selectdInvoice.taxPercentage}</TableCell>
                  </TableRow>

                  {selectdInvoice.items?.map((item, idx) => (
                    <React.Fragment key={idx}>
                      <TableRow>
                        <TableCell><b>Item {idx + 1}</b></TableCell>
                        <TableCell>{item.productOrServiceName}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Unit</TableCell>
                        <TableCell>{item.unit}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Rate</TableCell>
                        <TableCell>{item.rate}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Quantity</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Amount</TableCell>
                        <TableCell>{item.amount}</TableCell>
                      </TableRow>
                    </React.Fragment>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          <Box mt={2} display="flex" justifyContent="flex-end">
            <Button onClick={() => setSelectedInvoice(null)} variant="outlined">
              Close
            </Button>
          </Box>
        </Box>
      </Dialog>


    </Box>

  );
};

export default InvoiceMasterPage;
