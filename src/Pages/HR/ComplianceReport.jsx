import React, { useState } from "react";
import {
  Box,
  Typography,
  Grid,
  TextField,
  MenuItem,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@mui/material";

function ComplianceReport() {
  const [filters, setFilters] = useState({
    type: "",
    status: "",
    date: "",
  });

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const data = [];

  return (
    <Box p={{ xs: 2, md: 3 }}>
      {/* 🔹 TITLE */}
      <Typography variant="h5" fontWeight="600" mb={2}>
        Compliance Report
      </Typography>

      {/* 🔹 FILTER CARD */}
      <Paper
        sx={{
          p: 2,
          mb: 3,
          borderRadius: 2,
        }}
      >
        <Grid container spacing={2} alignItems="center">
          {/* TYPE */}
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              size="small"
              select
              label="Filter by Type"
              name="type"
              value={filters.type}
              onChange={handleChange}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="ESI">ESI</MenuItem>
              <MenuItem value="PF">PF</MenuItem>
            </TextField>
          </Grid>

          {/* STATUS */}
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              size="small"
              select
              label="Filter by Status"
              name="status"
              value={filters.status}
              onChange={handleChange}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="Pending">Pending</MenuItem>
              <MenuItem value="Completed">Completed</MenuItem>
            </TextField>
          </Grid>

          {/* DATE */}
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              size="small"
              type="date"
              label="Filter by Date"
              name="date"
              InputLabelProps={{ shrink: true }}
              value={filters.date}
              onChange={handleChange}
            />
          </Grid>
        </Grid>
      </Paper>

      {/* 🔹 TABLE */}
      <Paper
        sx={{
          borderRadius: 2,
          overflow: "hidden",
        }}
      >
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: "#f5f7fa" }}>
              <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Description</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                  No records found
                </TableCell>
              </TableRow>
            ) : (
              data.map((row, index) => (
                <TableRow key={index}>
                  <TableCell>{row.date}</TableCell>
                  <TableCell>{row.type}</TableCell>
                  <TableCell>{row.description}</TableCell>
                  <TableCell>{row.status}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}

export default ComplianceReport;