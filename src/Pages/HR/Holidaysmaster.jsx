import React, { useEffect, useState } from "react";
import { Box, Button, TextField, Typography, Paper, IconButton, } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import DeleteIcon from '@mui/icons-material/Delete';
import { toast, ToastContainer } from "react-toastify";
import { HolidayService } from "../../API/HR Services/Holidays.service";
import ConfirmDialog from '../../Components/Common/ConfirmDialog';
import CommonPageLayout from "../HR/CommonPageLayout";
import { Grid } from "@mui/material";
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
      <CommonPageLayout title={"Holidays "}>
            <Box p={3}>
                {/* <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    mb={2}
                > */}
                    {/* <Typography variant="h4" fontWeight="bold">
                        {'Holidays '}
                    </Typography> */}
                    {/* <Button variant="outlined" onClick={() => setListDialogOpen(true)}>
              View All Assets
            </Button> */}
                {/* </Box> */}
                {/* <Paper elevation={3} sx={{ p: 3, mb: 3 }}> */}
                    <Grid container spacing={2} alignItems="center" mb={3}>

  {/* Holiday Name */}
  <Grid item xs={12} sm={4}>
    <Typography variant="body2" mb={1}>
      Holiday Name
    </Typography>
    <TextField
      fullWidth
      value={holidayName}
      onChange={(e) => setHolidayName(e.target.value)}
      size="small"
      sx={{ '& .MuiInputBase-root': { height: 40 } }}
    />
  </Grid>

  {/* Holiday Date */}
  <Grid item xs={12} sm={4}>
    <Typography variant="body2" mb={1}>
      Holiday Date
    </Typography>
    <TextField
      type="date"
      fullWidth
      value={holidayDate}
      onChange={(e) => setHolidayDate(e.target.value)}
      size="small"
      InputLabelProps={{ shrink: true }}
      sx={{ '& .MuiInputBase-root': { height: 40 } }}
    />
  </Grid>

  {/* Button */}
  <Grid item xs={12} sm={4}>
    <Typography mb={1} visibility="hidden">
      Action
    </Typography>
    <Button
      variant="contained"
      fullWidth
      sx={{ height: 40 }}
      onClick={handleAddHoliday}
    >
      Save
    </Button>
  </Grid>

</Grid>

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
                {/* </Paper> */}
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


    </CommonPageLayout>

    );
}

export default Holidaysmaster;
