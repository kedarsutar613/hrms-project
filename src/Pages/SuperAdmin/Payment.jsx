import React, { useState, useEffect } from "react";
import {
    Box,
    TextField,
    MenuItem,
    Button,
    Typography,
    Paper, Grid
} from "@mui/material";
import { FirmMasterService } from "../../API/SuperAdmin/Firm.Service";
import { PaymentsService } from "../../API/SuperAdmin/Payment.Service";
import { InvoiceService } from "../../API/SuperAdmin/Invoice.Service";
import { DataGrid } from "@mui/x-data-grid";
const firmService = new FirmMasterService();
const paymentsService = new PaymentsService();
const invoiceService = new InvoiceService();
export default function Payment() {
    const [paymentData, setPaymentData] = useState({
        invoiceId: "",
        amount: "",
        date: "",
        mode: "",
        refId: "",
        remark: "",
    });
    const [firms, setFirms] = useState([]);
    // add near the top with other useState
    const [companies, setCompanies] = useState([]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setPaymentData((prev) => ({
            ...prev,
            [name]: value,
        }));

        // 🔥 If invoiceId changes, fetch invoice detail
        if (name === "invoiceId") {
            fetchInvoicesById(value);
        }
    };


    const handleSubmit = async () => {
        try {
            const payload = {
                invoiceId: paymentData.invoiceId,
                amount: Number(paymentData.amount),
                date: paymentData.date,
                modeOfPayment: paymentData.modeOfPayment,
                refId: paymentData.refId
            };

            console.log("Final Payload:", payload);

            const response = await paymentsService.addPayment(payload);
            alert("Payment saved successfully!");
            handleReset();

        } catch (error) {
            console.error("Error saving payment:", error);
            alert("Failed to save payment!");
        }
    };



    const handleReset = () => {
        setPaymentData({
            client: "",
            amount: "",
            date: "",
            mode: "",
            refId: "",
            remark: "",
        });
    };
    const fetchInvoices = async () => {
        try {
            const response = await invoiceService.getInvoice();
            const data = response?.data || response;
            console.log("invoice", data)
            setFirms(Array.isArray(data) ? data : [data]);
        } catch (err) {
            console.error("Error fetching invoices:", err.response?.data || err.message);
        }
    };


    const fetchInvoicesById = async (invoiceId) => {
        console.log("fetchInvoicesById CALLED with:", invoiceId);

        try {
            const response = await paymentsService.getPayments(invoiceId);
             const invoice = response?.data;
            if (!invoice) return;
           const row = {
                id: invoice._id,
                clientName: invoice.clientName ?? invoice.client,
                total: invoice.total,
                paid: invoice.paid,
                balanceDue: invoice.balanceDue,
            };

            setCompanies([row]);

        } catch (err) {
            console.error("Error fetching invoice by ID:", err);
            setCompanies([]);
        }
    };



    useEffect(() => {
        fetchInvoices();
        fetchInvoicesById();
    }, []);

    return (
        <Box sx={{ maxWidth: 1200, mx: "auto", mt: -2, ml: -1}}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h4" fontWeight={600} mb={2}>
                    {"Payment Entry"}
                </Typography>

                <Button variant="outlined" onClick={() => setOpenListModal(true)}>
                    View Payment List
                </Button>


            </Box>
            <Paper sx={{ p: 3, maxWidth: 1200, mx: "auto",mt:-2 }}>


                <Grid container spacing={3}>
                    {/* Client Name */}
                    <Grid item xs={12} sm={6}>
                        <label style={{ marginBottom: 8, display: "block" }}>Client Name</label>

                        <TextField
                            select
                            id="invoiceId"
                            name="invoiceId"
                            value={paymentData.invoiceId}
                            onChange={handleChange}
                            fullWidth
                            sx={{
                                "& .MuiInputBase-root": { height: "40px", width: "230px" },
                                "& .MuiOutlinedInput-input": { padding: "8px" },
                            }}
                        >
                            {firms.map((firm) => (
                                <MenuItem key={firm._id} value={firm._id}>
                                    {firm.client} ({firm.invoiceNumber})
                                </MenuItem>
                            ))}
                        </TextField>


                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <label style={{ marginBottom: 8, display: "block" }}>Amount</label>
                        <TextField

                            name="amount"
                            value={paymentData.amount}
                            onChange={handleChange}
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                            sx={{
                                "& .MuiInputBase-root": { height: "40px" },
                                "& .MuiOutlinedInput-input": { padding: "8px" },
                            }}
                        />
                    </Grid>

                    {/* Date */}
                    <Grid item xs={12} sm={6}>
                        <label style={{ marginBottom: 8, display: "block" }}>Date</label>
                        <TextField
                            type="date"
                            name="date"
                            value={paymentData.date}
                            onChange={handleChange}
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                            sx={{
                                "& .MuiInputBase-root": { height: "40px" },
                                "& .MuiOutlinedInput-input": { padding: "8px" },
                            }}
                        />
                    </Grid>

                    {/* Mode of Payment */}
                    <Grid item xs={12} sm={6}>
                        <label style={{ marginBottom: 8, display: "block" }}>
                            Mode of Payment
                        </label>
                        <TextField
                            select
                            name="modeOfPayment"
                            value={paymentData.modeOfPayment}
                            onChange={handleChange}
                            fullWidth
                            sx={{
                                "& .MuiInputBase-root": { height: "40px" },
                                "& .MuiOutlinedInput-input": { padding: "8px" },
                            }}
                        >
                            <MenuItem value="Cash">Cash</MenuItem>
                            <MenuItem value="Bank Transfer">Bank Transfer</MenuItem>
                            <MenuItem value="Cheque">Cheque</MenuItem>
                            <MenuItem value="UPI">UPI</MenuItem>
                        </TextField>

                    </Grid>

                    {/* Reference ID */}
                    <Grid item xs={12} sm={6}>
                        <label style={{ marginBottom: 8, display: "block" }}>Reference ID</label>
                        <TextField
                            name="refId"
                            value={paymentData.refId}
                            onChange={handleChange}
                            fullWidth
                            sx={{
                                "& .MuiInputBase-root": { height: "40px" },
                                "& .MuiOutlinedInput-input": { padding: "8px" },
                            }}
                        />
                    </Grid>

                    {/* Remark */}
                    <Grid item xs={12}>
                        <label style={{ marginBottom: 8, display: "block" }}>Remark</label>

                        <TextField
                            name="remark"
                            value={paymentData.remark}
                            onChange={handleChange}
                            multiline
                            fullWidth
                            sx={{
                                "& .MuiOutlinedInput-root": {
                                    height: "40px",
                                    overflow: "hidden",
                                    alignItems: "center",
                                },
                                "& .MuiOutlinedInput-input": {
                                    padding: "8px",
                                    height: "40px",
                                    overflow: "hidden",
                                }
                            }}
                        />
                    </Grid>

                </Grid>

                {/* Buttons */}
                <Box sx={{ display: "flex", justifyContent: "space-between", mt: 3, ml: 113 }}>
                    <Button variant="contained" color="primary" onClick={handleSubmit}>
                        Submit
                    </Button>

                    <Button variant="outlined" color="secondary" onClick={handleReset}>
                        Reset
                    </Button>
                </Box>
                <Box sx={{ mt: 4 }}>
                    <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
                        Invoice Details
                    </Typography>

                    <div style={{ height: 300, width: "100%" }}>
                        <DataGrid
                            rows={companies}
                            columns={[
                                { field: "clientName", headerName: "Client Name", flex: 1 },
                                { field: "total", headerName: "Total Amount", flex: 1 },
                                { field: "paid", headerName: "Paid Amount", flex: 1 },
                                { field: "balanceDue", headerName: "Balance Due", flex: 1 }
                            ]}
                            pageSizeOptions={[5]}
                            disableRowSelectionOnClick
                        />

                    </div>
                </Box>


            </Paper>
        </Box>

    );
}
