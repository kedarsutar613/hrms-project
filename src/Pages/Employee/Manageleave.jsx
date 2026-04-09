import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  CircularProgress
} from "@mui/material";
import { toast } from "react-toastify";
import { ManageLeaveService } from "../../API/Employee/ManageLeave.Service";
import { DataGrid } from "@mui/x-data-grid";
import CommonPageLayout from "../HR/CommonPageLayout";
const manageLeaveService = new ManageLeaveService();

function Manageleave() {
  const [teamRequests, setTeamRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openRejectDialog, setOpenRejectDialog] = useState(false);
  const [selectedLeaveId, setSelectedLeaveId] = useState(null);
  const [reason, setReason] = useState("");

  // fetch leave requests
  const fetchTeamRequests = async () => {
    try {
      setLoading(true);

      const response = await manageLeaveService.getTeamrequest();

      const data = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
        ? response.data
        : response?.data?.data || [];

      setTeamRequests(data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch leave requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamRequests();
  }, []);

  // approve / reject
  const handleStatusChange = async (id, status, rejectionReason = "") => {
    try {
      await manageLeaveService.updateLeaveStatus(id, {
        status,
        rejectionReason
      });

      toast.success(`Leave ${status.toLowerCase()} successfully`);
      fetchTeamRequests();
    } catch (err) {
      console.error(err);
      toast.error("Failed to update leave status");
    }
  };

  const handleOpenRejectDialog = (id) => {
    setSelectedLeaveId(id);
    setReason("");
    setOpenRejectDialog(true);
  };

  const handleRejectConfirm = async () => {
    if (!reason.trim()) {
      toast.warning("Please enter rejection reason");
      return;
    }

    await handleStatusChange(selectedLeaveId, "Rejected", reason);

    setOpenRejectDialog(false);
    setSelectedLeaveId(null);
  };

  // columns
  const teamColumns = [
    {
      field: "leaveType",
      headerName: "Leave Type",
      flex: 1,
      renderCell: (params) => params.row?.leaveType?.title || "-"
    },
    {
      field: "fromDate",
      headerName: "From",
      flex: 1,
      renderCell: (params) =>
        params.value
          ? new Date(params.value).toLocaleDateString("en-CA")
          : "-"
    },
    {
      field: "toDate",
      headerName: "To",
      flex: 1,
      renderCell: (params) =>
        params.value
          ? new Date(params.value).toLocaleDateString("en-CA")
          : "-"
    },
    {
      field: "numberOfDays",
      headerName: "Days",
      flex: 0.6
    },
    {
      field: "description",
      headerName: "Description",
      flex: 1
    },
    {
      field: "status",
      headerName: "Status",
      flex: 0.7,
      renderCell: ({ row }) => {
        const color =
          row.status === "Approved"
            ? "green"
            : row.status === "Rejected"
            ? "red"
            : "orange";

        return (
          <Typography
            sx={{
              fontWeight: "bold",
              marginTop: 1,
              color
            }}
          >
            {row.status}
          </Typography>
        );
      }
    },
    {
      field: "actions",
      headerName: "Actions",
      flex: 1.3,
      sortable: false,
      renderCell: ({ row }) =>
        row.status === "Pending" ? (
          <Box display="flex" gap={1}>
            <Button
              variant="contained"
              size="small"
              sx={{
                backgroundColor: "#2e7d32",
                marginTop: 1,
                textTransform: "uppercase",
                fontWeight: 600,
                "&:hover": {
                  backgroundColor: "#1b5e20"
                }
              }}
              onClick={() => handleStatusChange(row._id, "Approved")}
            >
              ACCEPT
            </Button>

            <Button
              variant="contained"
              size="small"
              sx={{
                backgroundColor: "#d32f2f",
                 marginTop: 1,
                textTransform: "uppercase",
                fontWeight: 600,
                "&:hover": {
                  backgroundColor: "#b71c1c"
                }
              }}
              onClick={() => handleOpenRejectDialog(row._id)}
            >
              REJECT
            </Button>
          </Box>
        ) : (
          "-"
        )
    }
  ];

  return (
      <CommonPageLayout title={ " Team Leave Requests"}>
      {/* <Typography variant="h4" fontWeight="bold" mb={3}>
        Team Leave Requests
      </Typography> */}

      {loading ? (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress />
        </Box>
      ) : (
        <Box sx={{ height: 520, width: "100%" }}>
          <DataGrid
            rows={teamRequests.map((leave) => ({
              id: leave._id,
              ...leave
            }))}
            columns={teamColumns}
            pageSize={10}
            rowsPerPageOptions={[10, 20, 50]}
            disableSelectionOnClick
            sx={{
              border: "none",
              "& .MuiDataGrid-columnHeaders": {
                backgroundColor: "#f5f5f5",
                fontWeight: "bold"
              },
              "& .MuiDataGrid-row:hover": {
                backgroundColor: "#fafafa"
              }
            }}
          />
        </Box>
      )}

      {/* Reject Dialog */}

      <Dialog
        open={openRejectDialog}
        onClose={() => setOpenRejectDialog(false)}
      >
        <DialogTitle>Reject Leave Request</DialogTitle>

        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Rejection Reason"
            fullWidth
            multiline
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenRejectDialog(false)}>
            Cancel
          </Button>

          <Button
            variant="contained"
            color="error"
            onClick={handleRejectConfirm}
          >
            Reject
          </Button>
        </DialogActions>
      </Dialog>
   </CommonPageLayout>
  );
}

export default Manageleave;