import React, { useEffect, useState } from 'react';
import { Box, Typography, Button, Paper, Grid } from '@mui/material';
import { PaySlipService } from '../../API/HR Services/Payslip.Service';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';

const paySlipService = new PaySlipService();

function PaySlip() {
  const [paySlips, setPaySlips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPaySlips();
  }, []);

  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  const fetchPaySlips = async () => {
    try {
      const data = await paySlipService.getAllPayrolls();
      console.log('Fetched PaySlips:', data);
      setPaySlips(data);
    } catch (err) {
      console.error('Error fetching pay slips:', err);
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

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold', fontSize: '16px' }}>
                Employee
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold', fontSize: '16px' }}>
                Month
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold', fontSize: '16px' }}>
                Year
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold', fontSize: '16px' }}>
                Net Salary
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold', fontSize: '16px' }}>
                Generated At
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold', fontSize: '16px' }}>
                Download
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paySlips.map((slip) => (
              <TableRow key={slip._id}>
                <TableCell>{slip.employee?.name}</TableCell>
                <TableCell>{monthNames[slip.month - 1]}</TableCell>
                <TableCell>{slip.year}</TableCell>
                <TableCell>₹{slip.netSalary}</TableCell>
                <TableCell>
                  {new Date(slip.generatedAt).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <Button
                    variant="contained"
                    color="primary"
                    size="small"
                    href={slip.downloadUrl}
                    target="_blank"
                  >
                    Download
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

export default PaySlip;
