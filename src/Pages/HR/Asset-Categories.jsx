import React, { useEffect, useState } from "react";
import { TextField, Button, Box, IconButton, Paper, Typography } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import DeleteIcon from "@mui/icons-material/Delete";
import { toast, ToastContainer } from "react-toastify";
import { AssetService } from "../../API/HR Services/Asset.Service";

const assetsService = new AssetService();

export default function AssetCategories() {
    const [category, setCategory] = useState("");
    const [rows, setRows] = useState([]);

    const fetchCategories = async () => {
        try {
            const resp = await assetsService.getAssetsCategories();
            console.log("Categories →", resp);
            setRows(Array.isArray(resp?.data) ? resp.data : []);
        } catch (err) {
            console.error("Error in get:", err);
            toast.error("Failed to load categories");
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    // Add Category
    const handleAdd = async () => {
        if (!category.trim()) return toast.error("Category is required");

        try {
            const payload = { category };
            await assetsService.addAssetsCategory(payload);
            toast.success("Category added successfully!");
            setCategory("");
            fetchCategories();
        } catch (err) {
            console.error("Add error:", err);
            toast.error("Failed to add category");
        }
    };

    // Delete Category
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure want to delete?")) return;

        try {
            await assetsService.deleteAssetsCategory(id);
            toast.success("Category deleted");
            fetchCategories();
        } catch (err) {
            console.error("Delete error:", err);
            toast.error("Failed to delete");
        }
    };

    // DataGrid Columns
    const columns = [
        { field: "category", headerName: "Category", flex: 1 },
        {
            field: "actions",
            headerName: "Action",
            width: 100,
            sortable: false,
            renderCell: (params) => (
                <IconButton color="error" onClick={() => handleDelete(params.row._id)}>
                    <DeleteIcon />
                </IconButton>
            ),
        },
    ];

    return (
        <Box sx={{ p: 3, maxWidth: 1200, mx: "auto", mt: -4, mr: -4, ml: -4 }}>

            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h4" fontWeight="bold">{"Asset Categories"}</Typography>
                {/* <Button variant="outlined" onClick={() => setListDialogOpen(true)}>
          View All Assets
        </Button> */}
            </Box>


            <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
                {/* Add Category Form */}
                <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
                    <Typography variant="body2" sx={{ mb: 1 }}>

                        Category Name
                    </Typography>
                    <TextField

                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        sx={{
                            width: '150px',
                            '& .MuiInputBase-root': { height: '40px' },
                            '& .MuiOutlinedInput-input': { padding: '8px' },
                        }}
                    />
                    <Button variant="contained" onClick={handleAdd}>
                        Add
                    </Button>
                </Box>

                {/* DataGrid Table */}
                <DataGrid
                    rows={Array.isArray(rows) ? rows.map((r, i) => ({ ...r, id: r._id || i })) : []}
                    columns={columns}
                    autoHeight
                    pageSize={5}
                />
            </Paper>
            <ToastContainer position="top-right" autoClose={3000} />
        </Box>
    );
}
