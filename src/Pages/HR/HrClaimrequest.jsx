import React, { useEffect, useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Typography,
  Grid,
  TextField,
  MenuItem,Box
} from '@mui/material';
import { ClaimsService } from '../../API/HR Services/Finance.service';
import { toast } from 'react-toastify';
import CommonPageLayout from "../HR/CommonPageLayout";
const claimsService = new ClaimsService();

function HrClaimRequestEmp() {
  const [claims, setClaims] = useState([]);
  const [filteredClaims, setFilteredClaims] = useState([]);
  const [filters, setFilters] = useState({
    fromDate: '',
    toDate: '',
    status: '',
    category: '',
    employeeName: '',
  });

  // ✅ Fetch all claims
  const fetchClaims = async () => {
    try {
      const response = await claimsService.getClaims();
      console.log('Fetched claims:', response);
      const data = response?.data || response;
      const claimArray = Array.isArray(data) ? data : [data];
      setClaims(claimArray);
      setFilteredClaims(claimArray);
    } catch (err) {
      console.error('Error fetching claims:', err);
      toast.error('Failed to fetch claims!');
    }
  };

  // ✅ Update claim status
  const handleStatusUpdate = async (id, newStatus) => {
    try {
      const payload = { status: newStatus };
      await claimsService.updateClaimstatus(id, payload);
      toast.success(`Claim ${newStatus} successfully!`);
      fetchClaims();
    } catch (err) {
      console.error('Error updating claim status:', err);
      toast.error('Failed to update status!');
    }
  };

  // ✅ Apply all filters (date, status, category, employee name)
  const applyFilters = () => {
    let filtered = [...claims];

    // Filter by status
    if (filters.status) {
      filtered = filtered.filter((claim) => claim.status === filters.status);
    }

    // Filter by category
    if (filters.category) {
      filtered = filtered.filter(
        (claim) =>
          claim.category?.toLowerCase() === filters.category.toLowerCase()
      );
    }

    // Filter by employee name
    if (filters.employeeName) {
      filtered = filtered.filter((claim) =>
        claim.employeeId?.name
          ?.toLowerCase()
          .includes(filters.employeeName.toLowerCase())
      );
    }

    // Filter by date range
    if (filters.fromDate) {
      filtered = filtered.filter(
        (claim) => new Date(claim.claimDate) >= new Date(filters.fromDate)
      );
    }

    if (filters.toDate) {
      filtered = filtered.filter(
        (claim) => new Date(claim.claimDate) <= new Date(filters.toDate)
      );
    }

    setFilteredClaims(filtered);
  };

  // ✅ Handle input change
  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  useEffect(() => {
    fetchClaims();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, claims]);

  // ✅ Extract unique categories for dropdown
  const uniqueCategories = [
    ...new Set(claims.map((c) => c.category).filter(Boolean)),
  ];

  return (  
       <CommonPageLayout title={ " Expense Claims"}>
            {/* <Box sx={{ p: 3, maxWidth: 1250, mx: 'auto', mt: -3 }}>
  <Typography
    variant="h4"
    fontWeight="bold"
    mb={2}ml={-4}
  >
    Expense Claims
  </Typography>
</Box> */}
    {/* <Paper sx={{ padding: 3, marginTop: -4 }}> */}


      {/* 🔍 Filter Section */}
      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={12} sm={3}>
          <TextField
            label="From Date"
            type="date"
            name="fromDate"
            value={filters.fromDate}
            onChange={handleFilterChange}
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
        </Grid>

        <Grid item xs={12} sm={3}>
          <TextField
            label="To Date"
            type="date"
            name="toDate"
            value={filters.toDate}
            onChange={handleFilterChange}
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
        </Grid>

        <Grid item xs={12} sm={3}>
          <TextField
            select
            name="status"
            value={filters.status}
            onChange={handleFilterChange}
            fullWidth
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value="">
              <em>Select Status</em>
            </MenuItem>
            <MenuItem value="Pending">Pending</MenuItem>
            <MenuItem value="Approved">Approved</MenuItem>
            <MenuItem value="Rejected">Rejected</MenuItem>
          </TextField>
        </Grid>

        <Grid item xs={12} sm={3}>
          <TextField
            select
            name="category"
            value={filters.category}
            onChange={handleFilterChange}
            fullWidth
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value="">
              <em>Select Category</em>
            </MenuItem>
            <MenuItem value="Travel">Travel</MenuItem>
            <MenuItem value="Food">Food</MenuItem>
            <MenuItem value="Medical">Medical</MenuItem>
            <MenuItem value="Accommodation">Accommodation</MenuItem>
            <MenuItem value="Office Supplies">Office Supplies</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
          </TextField>
        </Grid>

        <Grid item xs={12} sm={3}>
          <TextField
            label="Employee Name"
            name="employeeName"
            value={filters.employeeName}
            onChange={handleFilterChange}
            fullWidth
          />
        </Grid>
      </Grid>

      {/* 🧾 Claims Table */}
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>Claim ID</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Claim Date</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Employee Name</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Email</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Category</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Amount (₹)</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Description</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Proof</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filteredClaims.length > 0 ? (
              filteredClaims.map((claim) => (
                <TableRow key={claim._id}>
                  <TableCell>{claim.claimId || '-'}</TableCell>
                  <TableCell>
                    {new Date(claim.claimDate).toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </TableCell>
                  <TableCell>{claim.employeeId?.name || '-'}</TableCell>
                  <TableCell>{claim.employeeId?.email || '-'}</TableCell>
                  <TableCell>{claim.category || '-'}</TableCell>
                  <TableCell>{claim.amount || '-'}</TableCell>
                  <TableCell>{claim.description || '-'}</TableCell>
                  <TableCell>
                    {claim.proof ? (
                      <a
                        href={`/${claim.proof}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View Proof
                      </a>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell
                    sx={{
                      color:
                        claim.status === 'Approved'
                          ? 'green'
                          : claim.status === 'Rejected'
                            ? 'red'
                            : 'orange',
                      fontWeight: 600,
                    }}
                  >
                    {claim.status || '-'}
                  </TableCell>
                  <TableCell>
                    {claim.status === 'Pending' ? (
                      <>
                        <Button
                          variant="contained"
                          color="success"
                          size="small"
                          onClick={() =>
                            handleStatusUpdate(claim._id, 'Approved')
                          }
                          sx={{ mr: 1 }}
                        >
                          Approve
                        </Button>
                        <Button
                          variant="contained"
                          color="error"
                          size="small"
                          onClick={() =>
                            handleStatusUpdate(claim._id, 'Rejected')
                          }
                        >
                          Reject
                        </Button>
                      </>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={10} align="center">
                  No claims found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    {/* </Paper> */}

    </CommonPageLayout>
  );
}

export default HrClaimRequestEmp;
