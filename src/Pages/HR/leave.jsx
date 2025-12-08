import React, { useEffect, useState } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  Grid,
  Paper,
  Checkbox,
  FormControlLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent, IconButton
} from "@mui/material";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { LeaveService } from "../../API/HR Services/Leave.service";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { DataGrid } from "@mui/x-data-grid";

const leaveService = new LeaveService();

const initialLeaveData = {
  title: "",
  annualQuota: "",
  noticePeriodInDays: "",
  isCarryForwardAllowed: false,
};

const Leave = () => {
  const [leaveData, setLeaveData] = useState(initialLeaveData);
  const [openListModal, setOpenListModal] = useState(false);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // ✅ Handle text input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setLeaveData((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ Handle checkbox toggle
  const handleCheckbox = (e) => {
    const { checked } = e.target;
    setLeaveData((prev) => ({ ...prev, isCarryForwardAllowed: checked }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!leaveData.title || !leaveData.annualQuota || !leaveData.noticePeriodInDays) {
      toast.error("Please fill all required fields");
      return;
    }

    const payload = {
      title: leaveData.title,
      annualQuota: Number(leaveData.annualQuota),
      noticePeriodInDays: Number(leaveData.noticePeriodInDays),
      isCarryForwardAllowed: leaveData.isCarryForwardAllowed,
    };

    try {
      if (editingId) {
        await leaveService.updateLeave(editingId, payload);
        toast.success("Leave updated successfully!");
      } else {
        await leaveService.addLeave(payload);
        toast.success("Leave added successfully!");
      }
      setLeaveData(initialLeaveData);
      setEditingId(null);
      fetchLeaves();
    } catch (err) {
      console.error("❌ Error saving leave:", err);
      toast.error("Failed to save leave");
    }
  };


  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const response = await leaveService.getLeaves();
      console.log("✅ Full API Response:", response);


      const data =
        Array.isArray(response?.data?.data)
          ? response.data.data
          : Array.isArray(response?.data)
            ? response.data
            : Array.isArray(response)
              ? response
              : [];


      console.log("✅ Final Parsed Leaves:", data);
      setLeaves(data);
    } catch (err) {
      console.error("❌ Error fetching leaves:", err);
    } finally {
      setLoading(false);
    }
  };

  const leaveColumns = [
    {
      field: "title",
      headerName: "Title",
      flex: 1,
      headerClassName: "header-style",
    },
    {
      field: "annualQuota",
      headerName: "Annual Quota",
      flex: 1,
      headerClassName: "header-style",
    },
    {
      field: "noticePeriodInDays",
      headerName: "Approve Period (Days)",
      flex: 1,
      headerClassName: "header-style",
    },
    {
      field: "isCarryForwardAllowed",
      headerName: "Carry Forward",
      flex: 1,
      valueGetter: (params) =>
        params.row?.isCarryForwardAllowed ? "Yes" : "No",
      headerClassName: "header-style",
    },
    {
      field: "action",
      headerName: "Action",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <>
          <IconButton
            color="primary"
            onClick={() => handleEdit(params.row)}
            sx={{
              border: "1px solid ",
              padding: "4px",
              borderRadius: "8px"
            }}
          >
            <EditIcon />
          </IconButton>

          <IconButton
            color="error"
            onClick={() => handleDelete(params.row._id)}
            sx={{
              border: "1px solid ",
              padding: "4px",
              borderRadius: "8px"
            }}
          >
            <DeleteIcon />
          </IconButton>
        </>
      ),
      headerClassName: "header-style",
    },
  ];


  const handleEdit = (leave) => {
    setLeaveData({
      title: leave.title,
      annualQuota: leave.annualQuota,
      noticePeriodInDays: leave.noticePeriodInDays,
      isCarryForwardAllowed: leave.isCarryForwardAllowed,
    });
    setEditingId(leave._id); // store id to know we’re editing
    setOpenListModal(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this leave?")) {
      try {
        await leaveService.deleteLeave(id);
        toast.success("Leave deleted successfully!");
        fetchLeaves(); // refresh list
      } catch (err) {
        console.error("❌ Error deleting leave:", err);
        toast.error("Failed to delete leave");
      }
    }
  };
  // ✅ Auto-fetch leaves on mount
  useEffect(() => {
    fetchLeaves();
  }, []);

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: "auto", mt: -3, mt: -3, mr: -4, ml: -4 }}>
      {/* Header + Button */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4" fontWeight="bold">
          Add Leave
        </Typography>
        {/* <Button
  variant="outlined"
  onClick={async () => {
    await fetchLeaves(); // ✅ Wait for data
    setOpenListModal(true); // ✅ Then open dialog
  }}
>
  View Leave
</Button> */}

      </Box>

      {/* Add Leave Form */}
      <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            {/* Title */}
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Leave Title<span style={{ color: "red" }}>*</span>
              </Typography>
              <TextField
                fullWidth
                name="title"
                value={leaveData.title}
                onChange={handleChange}
                variant="outlined"
                required
                sx={{
                  width: "230px",
                  "& .MuiInputBase-root": { height: "40px" },
                  "& .MuiOutlinedInput-input": { padding: "8px" },
                }}
              />
            </Grid>

            {/* Annual Quota */}
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Annual Quota<span style={{ color: "red" }}>*</span>
              </Typography>
              <TextField
                fullWidth
                name="annualQuota"
                type="number"
                value={leaveData.annualQuota}
                onChange={handleChange}
                variant="outlined"
                required
                sx={{
                  width: "230px",
                  "& .MuiInputBase-root": { height: "40px" },
                  "& .MuiOutlinedInput-input": { padding: "8px" },
                }}
              />
            </Grid>

            {/* Notice Period */}
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Notice Period (Days)<span style={{ color: "red" }}>*</span>
              </Typography>
              <TextField
                fullWidth
                name="noticePeriodInDays"
                type="number"
                value={leaveData.noticePeriodInDays}
                onChange={handleChange}
                variant="outlined"
                required
                sx={{
                  width: "230px",
                  "& .MuiInputBase-root": { height: "40px" },
                  "& .MuiOutlinedInput-input": { padding: "8px" },
                }}
              />
            </Grid>

            {/* Carry Forward */}
            <Grid item xs={12} sm={6} mt={3}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={leaveData.isCarryForwardAllowed}
                    onChange={handleCheckbox}
                  />
                }
                label="Carry Forward Allowed"
              />
            </Grid>
          </Grid>

          <Box display="flex" justifyContent="flex-end" mt={3}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              sx={{ px: 6, py: 1.2 }}
            >
              {editingId ? "Update" : "Save"}
            </Button>

          </Box>
        </form>
        <DialogTitle>All Leave Records</DialogTitle>

        <DialogContent dividers>

          {/* ⭐ REPLACED TABLE WITH DATAGRID HERE ⭐ */}
          <div style={{ height: 350, width: "100%" }}>
            <DataGrid
              rows={leaves || []}                 // <-- show data
              columns={leaveColumns}              // <-- show columns
              getRowId={(row) => row._id}         // <-- required for MUI
              pageSizeOptions={[5, 10, 20]}
              disableRowSelectionOnClick
              sx={{
                "& .header-style": {
                  fontWeight: "bold",
                  fontSize: "16px",
                },
              }}
            />
          </div>

        </DialogContent>
      </Paper>

      <Dialog
        open={openListModal}
        onClose={() => setOpenListModal(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>All Leave Records</DialogTitle>

        <DialogContent dividers>

          {/* ⭐ REPLACED TABLE WITH DATAGRID HERE ⭐ */}
          <div style={{ height: 350, width: "100%" }}>
            <DataGrid
              rows={leaves || []}                 // <-- show data
              columns={leaveColumns}              // <-- show columns
              getRowId={(row) => row._id}         // <-- required for MUI
              pageSizeOptions={[5, 10, 20]}
              disableRowSelectionOnClick
              sx={{
                "& .header-style": {
                  fontWeight: "bold",
                  fontSize: "16px",
                },
              }}
            />
          </div>

        </DialogContent>

        <Box display="flex" justifyContent="flex-end" p={2}>
          <Button
            onClick={() => setOpenListModal(false)}
            variant="contained"
            color="primary"
          >
            Close
          </Button>
        </Box>
      </Dialog>



      <ToastContainer position="top-right" autoClose={3000} />
    </Box>
  );
};

export default Leave;
