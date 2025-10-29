import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  TextField,
  MenuItem,
  Paper,
  Button,
  FormControlLabel,
} from "@mui/material";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { ConfigurationsService } from "../../API/HR Services/configurations";
 const service = new ConfigurationsService
function Configuration() {
  const basedOnOptions = ["Basic", "Gross"];

  // 🔹 State for table and OT fields
  const [configItems, setConfigItems] = useState([
    { name: "PF", value: "", addToCTC: false },
    { name: "ESIC", value: "", addToCTC: false },
    { name: "MLWF", value: "", addToCTC: false },
  ]);
  const [otApplicable, setOtApplicable] = useState(false);
  const [basedOn, setBasedOn] = useState("");

  // 🔹 Fetch config from backend
  const fetchconfigurations = async () => {
    try {
      const response = await service.getconfigurations();
      console.log("✅ Data fetched:", response);

      const data = response.data || response?.data?.data || {}; // handle nested structure safely

      // Update table data
      const updatedItems = [
        {
          name: "PF",
          value: data.pf ?? "",
          addToCTC: data.pfAddToCTC ?? false,
        },
        {
          name: "ESIC",
          value: data.esic ?? "",
          addToCTC: data.esicAddToCTC ?? false,
        },
        {
          name: "MLWF",
          value: data.mlwf ?? "",
          addToCTC: data.mlwfAddToCTC ?? false,
        },
      ];

      setConfigItems(updatedItems);
      setOtApplicable(data.ot ?? false);
      setBasedOn(data.otBasedOn ?? "");

    } catch (err) {
      console.error("❌ Error fetching configurations:", err);
      toast.error("Failed to fetch configurations");
    }
  };

  // 🔹 On mount → load defaults
  useEffect(() => {
    fetchconfigurations();
  }, []);

  // 🔹 Handle input changes
  const handleChange = (index, field, value) => {
    const updated = [...configItems];
    updated[index][field] = value;
    setConfigItems(updated);
  };

  // 🔹 Save / Submit data
  const handleSubmit = async () => {
    const user = JSON.parse(localStorage.getItem("user"));
    const company = user?.company || user?._id || "";

    const payload = {
      company,
      pf: Number(configItems.find((i) => i.name === "PF")?.value || 0),
      pfAddToCTC: configItems.find((i) => i.name === "PF")?.addToCTC || false,
      esic: Number(configItems.find((i) => i.name === "ESIC")?.value || 0),
      esicAddToCTC:
        configItems.find((i) => i.name === "ESIC")?.addToCTC || false,
      mlwf: Number(configItems.find((i) => i.name === "MLWF")?.value || 0),
      mlwfAddToCTC:
        configItems.find((i) => i.name === "MLWF")?.addToCTC || false,
      ot: otApplicable,
      otBasedOn: basedOn,
    };

    try {
      const response = await service.addconfigurations(payload);
      console.log("✅ Configuration saved successfully:", response);
      toast.success("Configuration saved successfully!");
      fetchconfigurations(); // refresh data after save
    } catch (error) {
      console.error("❌ Error saving configuration:", error);
      toast.error("Failed to save configuration.");
    }
  };

  // 🔹 UI
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 2, fontWeight: "bold" }}>
        Configuration Settings
      </Typography>

      {/* Table Section */}
   
     
            {configItems.map((item, index) => (
              <TableRow key={index}>
               <TableCell>
  <Typography
    variant="body1"
    sx={{
      fontWeight: 500,
      color: "#333",
      paddingY: 1,
    }}
  >
    {item.name}
  </Typography>
</TableCell>

               

              <TableCell align="center">
  <FormControlLabel
    control={
      <Checkbox
        checked={item.addToCTC}
        onChange={(e) =>
          handleChange(index, "addToCTC", e.target.checked)
        }
      />
    }
    label="Add to CTC"
  />
</TableCell>

              </TableRow>
            ))}
        

      {/* OT Section */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 3, mt: 3 }}>
        <FormControlLabel
          control={
            <Checkbox
              checked={otApplicable}
              onChange={(e) => setOtApplicable(e.target.checked)}
            />
          }
          label="OT Applicable"
        />

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography sx={{ fontWeight: 500 }}>Based On:</Typography>
          <TextField
            select
            size="small"
            value={basedOn}
            onChange={(e) => setBasedOn(e.target.value)}
            sx={{ width: 150 }}
            disabled={!otApplicable}
          >
            <MenuItem value="">Select</MenuItem>
            {basedOnOptions.map((option, i) => (
              <MenuItem key={i} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        <Button
          variant="contained"
          color="primary"
          sx={{ ml: "auto" }}
          onClick={handleSubmit}
        >
          Save
        </Button>
      </Box>

      <ToastContainer position="top-right" autoClose={3000} />
    </Box>
  );
}

export default Configuration;
