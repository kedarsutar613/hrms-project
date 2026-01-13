import React, { useEffect, useState } from "react";
import { Box, Button, TextField, Typography, Paper, IconButton, } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import DeleteIcon from '@mui/icons-material/Delete';
import { toast, ToastContainer } from "react-toastify";
import { HolidayService } from "../../API/HR Services/Holidays.service";
import ConfirmDialog from '../../Components/Common/ConfirmDialog';
const holidayService = new HolidayService();

function Holidaysmaster() {
    const [holidayName, setHolidayName] = useState("");
    const [holidayDate, setHolidayDate] = useState("");
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);
    const [totalCount, setTotalCount] = useState(0);
    const [deleteConfirm, setDeleteConfirm] = useState({
        open: false,
        holidayId: null,
        holidayName: '',
    });

    const [isDeleting, setIsDeleting] = useState(false);

    const fetchHolidays = async () => {
        try {
            setLoading(true);

            const res = await holidayService.getHolidays();
            setTotalCount(res.count);
            console.log("Full Response:", res);
            console.log("Holidays Array:", res.data);

            const formattedRows = res.data.map((item, index) => ({
                id: item._id || index,
                holidayName: item.holidayName,
                holidayDate: item.holidayDate,
            }));

            setRows(formattedRows);
        } catch (error) {
            console.error("Fetch Holidays Error:", error);
        } finally {
            setLoading(false);
        }
    };

const openDeleteConfirm = (holidayId, holidayName) => {
  setDeleteConfirm({
    open: true,
    holidayId,
    holidayName,
  });
};


const closeDeleteConfirm = () => {
  setDeleteConfirm({
    open: false,
    holidayId: null,
    holidayName: '',
  });
};


const confirmDelete = async () => {
  if (!deleteConfirm.holidayId) return;

  try {
    setIsDeleting(true);
    await holidayService.deleteHoliday(deleteConfirm.holidayId);
    closeDeleteConfirm();
    fetchHolidays(); // refresh grid
  } catch (error) {
    alert('Failed to delete holiday');
  } finally {
    setIsDeleting(false);
  }
};

    useEffect(() => {
        fetchHolidays();
    }, []);

    // ➕ ADD Holiday
    const handleAddHoliday = async () => {
        if (!holidayName || !holidayDate) {
            alert("Please fill all fields");
            return;
        }

        try {
            await holidayService.addHoliday({
                holidayName,
                holidayDate,
            });
            toast.success("Holiday added successfully!");

            setHolidayName("");
            setHolidayDate("");

            fetchHolidays();
        } catch (error) {
            alert(error?.response?.data?.message || "Failed to add holiday");
        }
    };


    const handleDeleteHoliday = async (id) => {
        if (!window.confirm("Are you sure you want to delete this holiday?")) {
            return;
        }

        try {
            console.log("Deleting Holiday ID:", id);
            await holidayService.deleteHoliday(id);
            toast.success("Holiday deleted successfully!");
            console.log("Deleted Holiday ID:", id);
            fetchHolidays();
        } catch (error) {
            alert("Failed to delete holiday");
        }
    };

    // 📊 DataGrid Columns
    const columns = [
        {
            field: "holidayName",
            headerName: "Holiday Name",
            flex: 1,
        },
        {
            field: "holidayDate",
            headerName: "Holiday Date",
            flex: 1,
            renderCell: (params) => {
                const date = params.value;
                if (!date) return "-";

                const formattedDate = new Date(date).toLocaleDateString("en-CA");
                // en-CA → YYYY-MM-DD

                return formattedDate;
            },
        }
        ,

        {
            field: "actions",
            headerName: "Actions",
            width: 120,
           renderCell: (params) => (
  <IconButton
    color="error"
    onClick={() =>
      openDeleteConfirm(params.row.id, params.row.holidayName)
    }
    sx={{
      border: '1px solid',
      padding: '4px',
      borderRadius: '8px',
    }}
  >
    <DeleteIcon />
  </IconButton>
),
        },
    ];

    return (
        <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto', mt: -6, mr: -4, ml: -7 }}>
            <Box p={3}>
                <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    mb={2}
                >
                    <Typography variant="h4" fontWeight="bold">
                        {'Holidays '}
                    </Typography>
                    {/* <Button variant="outlined" onClick={() => setListDialogOpen(true)}>
              View All Assets
            </Button> */}
                </Box>
                <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
                    <Box display="flex" gap={2} mb={3}>
                        <TextField
                            label="Holiday Name"
                            value={holidayName}
                            onChange={(e) => setHolidayName(e.target.value)}
                            size="small"
                        />

                        <TextField
                            type="date"
                            label="Holiday Date"
                            InputLabelProps={{ shrink: true }}
                            value={holidayDate}
                            onChange={(e) => setHolidayDate(e.target.value)}
                            size="small"
                        />

                        <Button variant="contained" onClick={handleAddHoliday}>
                            Add Holiday
                        </Button>
                    </Box>

                    <Typography variant="subtitle2" color="text.secondary" mb={1}>
                        Total Holidays: {totalCount}
                    </Typography>

                    <Box height={400}>
                        <DataGrid
                            rows={rows}
                            columns={columns}
                            rowCount={totalCount}
                            loading={loading}
                            pageSize={5}
                            rowsPerPageOptions={[5, 10]}
                        />
                    </Box>
                </Paper>
            </Box>
            <ToastContainer position="top-right" autoClose={3000} />

    <ConfirmDialog
  open={deleteConfirm.open}
  title="Delete Holiday"
  message={`Are you sure you want to delete the holiday "${deleteConfirm.holidayName}"? This action cannot be undone.`}
  confirmText="Delete"
  cancelText="Cancel"
  onConfirm={confirmDelete}
  onCancel={closeDeleteConfirm}
  type="delete"
  loading={isDeleting}
/>


        </Box>

    );
}

export default Holidaysmaster;
