import React, { useEffect, useState } from "react";
import { Box, Typography, Paper, TextField } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { RecruitmentService } from "../../API/HR Services/Interview.service";

const recruitmentService = new RecruitmentService();

function Joblist() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");

  // 🔥 FETCH JOBS
  const fetchJobs = async () => {
    try {
      setLoading(true);

      const response = await recruitmentService.getJobs();
      console.log("📌 Jobs API Response:", response);

      setJobs(response?.data || []);
    } catch (error) {
      console.error("❌ Failed to load jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // 🔍 SEARCH FILTER
  const filteredJobs = jobs.filter((job) =>
    job.roleName?.toLowerCase().includes(searchText.toLowerCase())
  );

  // TABLE ROWS
  const rows = filteredJobs.map((job, index) => ({
    id: job._id || index,
    roleName: job.roleName || "—",
    salaryRange: job.salaryRange || "—",
    openDate: job.openDate || null,
    closeDate: job.closeDate || null,
    rounds: job.rounds || [],
    isActive: job.isActive,
  }));

  // TABLE COLUMNS
  const columns = [
    { field: "roleName", headerName: "Role Name", flex: 1.5 },
    { field: "salaryRange", headerName: "Salary Range", flex: 1 },

    {
      field: "openDate",
      headerName: "Open Date",
      flex: 1,
      valueFormatter: (params) =>
        params.value ? new Date(params.value).toLocaleDateString() : "—",
    },

    {
      field: "closeDate",
      headerName: "Close Date",
      flex: 1,
      valueFormatter: (params) =>
        params.value ? new Date(params.value).toLocaleDateString() : "—",
    },

    {
      field: "rounds",
      headerName: "Total Rounds",
      flex: 1,
      valueGetter: (params) => params.row.rounds?.length || 0,
    },

    {
      field: "finalRound",
      headerName: "Final Round",
      flex: 1.2,
      valueGetter: (params) =>
        params.row.rounds?.find((r) => r.isFinal)?.roundName || "—",
    },

    {
      field: "isActive",
      headerName: "Status",
      flex: 1,
      valueFormatter: (params) => (params.value ? "Active" : "Closed"),
    },
  ];

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: "auto",  mt: -4, mr: -4, ml: -4 }}>
      <Typography variant="h4" sx={{ mb: 2, fontWeight: "bold" }}>
        Job List
      </Typography>

      {/* Search */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <TextField
          fullWidth
          size="small"
          label="Search by Role Name"
          
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          sx={{ maxWidth: 200 }}
        />
      </Paper>

      {/* Table */}
      <Paper sx={{ p: 2 }}>
        <Box sx={{ height: 520 }}>
          <DataGrid
            rows={rows}
            columns={columns}
            loading={loading}
            pageSizeOptions={[10, 25, 50]}
            initialState={{
              pagination: { paginationModel: { pageSize: 10, page: 0 } },
            }}
          />
        </Box>
      </Paper>
    </Box>
  );
}

export default Joblist;
