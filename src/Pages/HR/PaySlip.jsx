import React, { useEffect, useState } from "react";
import { Box, Typography, Button, Paper, Grid } from "@mui/material";
import { PaySlipService } from "../../API/HR Services/Payslip.Service";

const paySlipService = new PaySlipService();

function PaySlip() {
  const [paySlips, setPaySlips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPaySlips();
  }, []);

  const fetchPaySlips = async () => {
    try {
      const data = await paySlipService.getAllPayrolls(); 
      setPaySlips(data);
    } catch (err) {
      console.error("Error fetching pay slips:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Typography>Loading PaySlips...</Typography>;

  if (paySlips.length === 0) return <Typography>No PaySlips found</Typography>;

  return (
<Box sx={{ p: 3 }}>
  <Typography variant="h4" fontWeight="bold" mb={3}>
    PaySlips
  </Typography>

  <Grid container spacing={3} alignItems="stretch">
    {paySlips.map((slip) => (
      <Grid item xs={12} sm={6} md={4} key={slip._id} sx={{ display: "flex" }}>
        <Paper
          elevation={4}
          sx={{
            p: 3,
            borderRadius: 2,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            height: "100%",  // full height
            width: "100%",   // full width of grid item
            minHeight: "250px",
            transition: "transform 0.2s",
            "&:hover": { transform: "scale(1.03)" },
          }}
        >
          <Box>
            <Typography variant="h6" fontWeight="600" gutterBottom>
              {slip.employee?.name} ({slip.employee?.code})
            </Typography>

            <Typography variant="body2" color="text.secondary" gutterBottom>
              Month: <strong>{slip.month}</strong>, Year: <strong>{slip.year}</strong>
            </Typography>

            <Typography variant="body2" color="text.secondary" gutterBottom>
              Net Salary: <strong>₹{slip.netSalary}</strong>
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Generated At: <strong>{new Date(slip.generatedAt).toLocaleDateString()}</strong>
            </Typography>
          </Box>

          <Button
            variant="contained"
            color="primary"
            sx={{ mt: 2, borderRadius: 2 }}
            href={slip.downloadUrl}
            target="_blank"
          >
            Download Payslip
          </Button>
        </Paper>
      </Grid>
    ))}
  </Grid>
</Box>


  );
}

export default PaySlip;
