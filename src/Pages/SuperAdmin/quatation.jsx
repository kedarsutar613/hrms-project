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
  MenuItem,
  Dialog,
  Autocomplete,
} from "@mui/material";
import { QuotationService } from "../../API/SuperAdmin/quatation.service";
import { CompanyService } from "../../API/SuperAdmin/Company.Service";
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon } from "@mui/icons-material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FirmMasterService } from "../../API/SuperAdmin/Firm.Service";
import { DataGrid } from "@mui/x-data-grid";
const quotationService = new QuotationService();
const companyService = new CompanyService();
const firmService = new FirmMasterService();

const QuotationMasterPage = () => {
  const [quotationData, setQuotationData] = useState({
    clientName: "",
    contactPerson: "",
    contactPersonEmail: "",
    contactPersonPhone: "",
    quotationStatus: "",
    quotationDate: new Date().toISOString().split("T")[0],
    expiryDate: new Date().toISOString().split("T")[0],
    taxPercentage: "",
  });

  const [items, setItems] = useState([
    { productOrServiceName: "", unit: "", rate: "", quantity: "", amount: "" },
  ]);

  const [quotations, setQuotations] = useState([]);
  const [editId, setEditId] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [openListModal, setOpenListModal] = useState(false);
  const [selectedQuotation, setSelectedQuotation] = useState(null);
  const [firms, setFirms] = useState([]);
  const handleAddRow = () => {
    setItems([
      ...items,
      { productOrServiceName: "", unit: "", rate: "", quantity: "", amount: "" },
    ]);
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...items];
    if (field === "rate" || field === "quantity") {
      updatedItems[index][field] = Number(value); // convert to number
    } else {
      updatedItems[index][field] = value;
    }
    const rate = Number(updatedItems[index].rate) || 0;
    const quantity = Number(updatedItems[index].quantity) || 0;
    updatedItems[index].amount = rate * quantity;

    setItems(updatedItems);
  };


  const fetchFirms = async () => {
    try {
      const response = await firmService.getFirm();
      console.log("Full response:", response);


      const data = response?.data || response;


      setFirms(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error("Error fetching firms:", err);
    }
  };


  useEffect(() => {
    fetchQuotations();
    fetchCompanies();
    fetchFirms();
  }, []);

  const fetchQuotations = async () => {
    try {
      const response = await quotationService.getQuotations();
      console.log("Quotation response:", response);
      const data = response?.data || response;
      setQuotations(data);
      console.log("dd", data)
    } catch (err) {
      console.error("Error fetching quotations:", err.response?.data || err.message);
    }
  };
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setQuotationData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };



  const fetchCompanies = async () => {
    try {
      const response = await companyService.getCompanies();
      setCompanies(response?.data || []);
    } catch (err) {
      console.error(err);
      setCompanies([]);
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        client: quotationData.clientName,   // companyId
        contactPerson: quotationData.contactPerson,
        email: quotationData.contactPersonEmail,
        phone: quotationData.contactPersonPhone,
        status: quotationData.quotationStatus,
        quotationDate: quotationData.quotationDate
          ? new Date(quotationData.quotationDate).toISOString()
          : null,
        expiryDate: quotationData.expiryDate
          ? new Date(quotationData.expiryDate).toISOString()
          : null,

        // Items as required by backend
        items: items.map(item => ({
          productOrServiceName: item.productOrServiceName,
          unit: item.unit,
          rate: Number(item.rate),
          quantity: Number(item.quantity),
          amount: Number(item.amount),
          tax: Number(item.tax)   // tax is inside each item
        }))
      };

      // Update or Add
      if (editId) {
        await quotationService.updateQuotation(editId, payload);
        toast.success("Quotation updated successfully!");
        setEditId(null);
      } else {
        await quotationService.addQuotation(payload);
        toast.success("Quotation added successfully!");
      }

      // Reset form
      setQuotationData({
        clientName: "",
        contactPerson: "",
        contactPersonEmail: "",
        contactPersonPhone: "",
        quotationStatus: "",
        quotationDate: "",
        expiryDate: "",
        taxPercentage: ""
      });

      setItems([
        { productOrServiceName: "", unit: "", rate: "", quantity: "", amount: "", tax: "" }
      ]);

      fetchQuotations();
    } catch (err) {
      console.error("Error saving quotation:", err.response?.data || err.message);
    }
  };

  
  const quotationColumns = [
    {
      field: "clientName",
      headerName: "Client Name",
      flex: 1,
renderCell: (params) => {
    return params.row?.
client?.
clientName
|| "-";
  }
   
    },

    {
      field: "status",
      headerName: "Status",
      flex: 1,

      headerClassName: "header-style",
    },

    {
      field: "quotationDate",
      headerName: "Quotation Date",
      flex: 1,

      headerClassName: "header-style",
    },

    {
      field: "actions",
      headerName: "Action",
      flex: 1,
      width: 160,
      sortable: false,
      renderCell: (params) => (
        <>
          <Button onClick={() => handleEdit(params.row)} >
            <EditIcon />
          </Button>

          <Button onClick={() => handleDelete(params.row._id)}>
            <DeleteIcon />
          </Button>

          <Button onClick={() => setSelectedQuotation(params.row)}>
            <VisibilityIcon />
          </Button>
        </>
      ),
      headerClassName: "header-style",
    },
  ];




  const handleEdit = (quotation) => {
    setQuotationData({
      clientName: quotation.client?._id || "", // store client ID
      contactPerson: quotation.client?.clientName || "",
      contactPersonEmail: quotation.client?.email || "",
      contactPersonPhone: quotation.client?.phone || "",
      quotationStatus: quotation.status || "",
      quotationDate: quotation.quotationDate?.split("T")[0] || "",
      expiryDate: quotation.expiryDate?.split("T")[0] || "",
      taxPercentage: quotation.taxPercentage || "",
    });

    setItems(
      quotation.items?.map((item) => ({
        productOrServiceName: item.productOrServiceName,
        unit: item.unit,
        rate: item.rate,
        quantity: item.quantity,
        amount: item.amount,
        tax: item.tax,
      })) || [
        {
          productOrServiceName: "",
          unit: "",
          rate: "",
          quantity: "",
          amount: "",
          tax: "",
        },
      ]
    );

    setEditId(quotation._id);
    setOpenListModal(false);
  };


  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this quotation?")) {
      try {
        await quotationService.deleteQuotation(id);
        toast.success("Quotation delete successfully!");
        fetchQuotations();
      } catch (err) {
        console.error("Error deleting quotation:", err.response?.data || err.message);
      }
    }
  };
  const handleRemoveRow = (index) => {
    const updatedItems = [...items];
    updatedItems.splice(index, 1);
    setItems(updatedItems);
  };



  return (
    <Box p={3} sx={{ maxWidth: 1200, mx: "auto", mt: -4, mr: -4, ml: -4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4" mb={2} fontWeight={600}>
          {editId ? "Update Quotation" : "Add Quotation"}
        </Typography>
        <Button variant="outlined" onClick={() => { setOpenListModal(true); fetchQuotations(); }}>
          View All Quotation
        </Button>
      </Box>

      <Paper elevation={3} sx={{ p: 3,mt:-2 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} mb={2}>
            <Grid item xs={12} sm={6}>
              <label
                htmlFor="firmName"
                style={{ marginBottom: "8px", display: "block" }}
              >
                Client Name
              </label>

              <Autocomplete
                id="clientName"
                options={firms.map((firm) => ({
                  label: firm.companyName,
                  value: firm._id,
                  full: firm,
                }))}
                getOptionLabel={(option) =>
                  typeof option === "string" ? option : option.label
                }
                value={
                  firms.find((f) => f._id === quotationData.clientName)?.companyName ||
                  quotationData.clientName ||
                  ""
                }
                onChange={(event, newValue) => {
                  if (newValue?.full) {
                    setQuotationData((prev) => ({
                      ...prev,
                      clientName: newValue.full._id,  // store ID

                    }));
                  } else {
                    setQuotationData((prev) => ({ ...prev, clientName: "" }));
                  }
                }}
                onInputChange={(event, newInputValue) => {
                  setQuotationData((prev) => ({ ...prev, clientName: newInputValue }));
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    variant="outlined"
                    sx={{
                      width: "330px",
                      "& .MuiInputBase-root": { height: "40px" },
                      "& .MuiOutlinedInput-input": { padding: "8px" },
                    }}
                  />
                )}
              />

            </Grid>


            <Grid item xs={12} sm={6}>
              <label htmlFor="contactPerson" style={{ marginBottom: "8px", display: "block" }}>
                Contact Person
              </label>
              <TextField
                id="contactPerson"
                name="contactPerson"
                value={quotationData.contactPerson}
                onChange={handleChange}
                variant="outlined"
                sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: "8px" } }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <label htmlFor="contactPersonEmail" style={{ marginBottom: "8px", display: "block" }}>
                Email
              </label>
              <TextField
                id="contactPersonEmail"
                name="contactPersonEmail"
                value={quotationData.contactPersonEmail}
                onChange={handleChange}
                variant="outlined"
                sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: "8px" } }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <label htmlFor="contactPersonPhone" style={{ marginBottom: "8px", display: "block" }}>
                Phone Number
              </label>
              <TextField
                id="contactPersonPhone"
                name="contactPersonPhone"
                value={quotationData.contactPersonPhone}
                onChange={handleChange}
                variant="outlined"
                sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: "8px" } }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <label htmlFor="quotationStatus" style={{ marginBottom: "8px", display: "block" }}>
                Status
              </label>
              <TextField
                select
                id="quotationStatus"
                name="quotationStatus"
                value={quotationData.quotationStatus || ""}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: "330px",
                  "& .MuiInputBase-root": { height: "40px" },
                  "& .MuiOutlinedInput-input": { padding: "8px" },
                }}
              >
                {["New", "Sent", "Accepted", "Rejected", "Invoiced"].map((status) => (
                  <MenuItem key={status} value={status}>
                    {status}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>


            <Grid item xs={12} sm={6}>
              <label htmlFor="quotationDate" style={{ marginBottom: "8px", display: "block" }}>
                Quotation Date
              </label>
              <TextField
                id="quotationDate"
                name="quotationDate"
                type="date"
                value={quotationData.quotationDate || ""}
                onChange={handleChange}
                sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: "8px" } }}
                InputLabelProps={{ shrink: true }}
              />

            </Grid>


            <Grid item xs={12} sm={6}>
              <label htmlFor="expiryDate" style={{ marginBottom: "8px", display: "block" }}>
                Expiry Date
              </label>
              <TextField
                id="expiryDate"
                name="expiryDate"
                type="date"
                value={quotationData.expiryDate || ""}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: "330px",
                  "& .MuiInputBase-root": { height: "40px" },
                  "& .MuiOutlinedInput-input": { padding: "8px" },
                }}
                InputLabelProps={{
                  shrink: true, // label stays above the date picker
                }}
              />

            </Grid>


            {/* <Grid item xs={12} sm={6}>
              <label htmlFor="taxPercentage" style={{ marginBottom: "8px", display: "block" }}>
                Tax (%)
              </label>
              <TextField
                id="taxPercentage"
                name="taxPercentage"
                type="number"
                value={quotationData.taxPercentage || ""} // ensure not undefined
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: "330px",
                  "& .MuiInputBase-root": { height: "40px" },
                  "& .MuiOutlinedInput-input": { padding: "8px" }
                }}
              />
            </Grid> */}

          </Grid>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Product/Service Name</TableCell>
                  <TableCell>Unit</TableCell>
                  <TableCell>Rate</TableCell>
                  <TableCell>Quantity</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>GST (%)</TableCell>
                  <TableCell></TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {items.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <TextField
                        value={item.productOrServiceName}
                        onChange={(e) =>
                          handleItemChange(index, "productOrServiceName", e.target.value)
                        }
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>

                    <TableCell>
                      <TextField
                        value={item.unit}
                        onChange={(e) =>
                          handleItemChange(index, "unit", e.target.value)
                        }
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>

                    <TableCell>
                      <TextField
                        type="number"
                        value={item.rate}
                        onChange={(e) =>
                          handleItemChange(index, "rate", e.target.value)
                        }
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>

                    <TableCell>
                      <TextField
                        type="number"
                        value={item.quantity}
                        onChange={(e) =>
                          handleItemChange(index, "quantity", e.target.value)
                        }
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>

                    <TableCell>
                      <TextField
                        value={item.amount}
                        InputProps={{ readOnly: true }}
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>

                    <TableCell>
                      <TextField
                        type="number"
                        value={item.tax || ""}
                        onChange={(e) =>
                          handleItemChange(index, "tax", e.target.value)
                        }
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>

                    {/* ➕ Remove Button */}
                    <TableCell>
                      <Button
                        variant="outlined"
                        color="error"
                        onClick={() => handleRemoveRow(index)}
                      >
                        Remove
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}

                <TableRow>
                  <TableCell colSpan={7}>
                    <Button variant="outlined" onClick={handleAddRow}>
                      + Add New
                    </Button>
                  </TableCell>
                </TableRow>
              </TableBody>

            </Table>
          </TableContainer>


          <Button type="submit" variant="contained" color="primary" sx={{ mt: 2,ml:110 }}>
            {editId ? "Update Quotation" : "Add Quotation"}
          </Button>
        </form>
      </Paper>
      <Dialog
        open={openListModal}
        onClose={() => setOpenListModal(false)}
        maxWidth="md"
        fullWidth
      >
        <Box p={3}>
          <Typography variant="h6" mb={2}>
            All Quotations
          </Typography>


          <div style={{ height: 350, width: "100%" }}>
            <DataGrid
              rows={quotations || []}
              columns={quotationColumns}
              getRowId={(row) => row._id}
              pageSizeOptions={[5, 10]}
              disableRowSelectionOnClick
              sx={{
                "& .header-style": {
                  fontWeight: "bold",
                  fontSize: "16px",
                },
              }}
            />
          </div>
          <Box mt={2} display="flex" justifyContent="flex-end">
                <Button onClick={() => setOpenListModal(false)} variant="outlined">
                  Close
                </Button>
              </Box>
        </Box>
        
      </Dialog>

      <Dialog open={!!selectedQuotation} onClose={() => setSelectedQuotation(null)} maxWidth="sm" fullWidth>
        <Box p={3}>
          <Typography variant="h6" mb={2}>
            Quotation Details
          </Typography>
          {selectedQuotation && (
            <TableContainer>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell><b>Client Name</b></TableCell>
                    <TableCell>{selectedQuotation.client.clientName || "-"}</TableCell>

                  </TableRow>

                  <TableRow>
                    <TableCell><b>Status</b></TableCell>
                    <TableCell>{selectedQuotation.status}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><b>Quotation Date</b></TableCell>
                    <TableCell>{selectedQuotation.quotationDate}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><b>Expiry Date</b></TableCell>
                    <TableCell>{selectedQuotation.expiryDate}</TableCell>
                  </TableRow>

                  {selectedQuotation.items?.map((item, idx) => (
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
                        <TableCell>Tax %</TableCell>
                        <TableCell>{item.tax}</TableCell>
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
            <Button onClick={() => setSelectedQuotation(null)} variant="outlined">
              Close
            </Button>
          </Box>
        </Box>
      </Dialog>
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
    </Box>
  );
};

export default QuotationMasterPage;
