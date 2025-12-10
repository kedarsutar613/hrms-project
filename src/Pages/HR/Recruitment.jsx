import React, { useState } from "react";
import {
  Box,
  Typography,
  Button,
  Paper,
  Grid,
  TextField,
  Checkbox,
  FormControlLabel,
  IconButton,
} from "@mui/material";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import DeleteIcon from "@mui/icons-material/Delete";
import { toast } from "react-toastify";
import { RecruitmentService } from "../../API/HR Services/Interview.service";
import { Bolt } from "@mui/icons-material";

const recruitmentService = new RecruitmentService();

function Recruitment() {
  // ✅ BASIC JOB FIELDS
  const [roleName, setRoleName] = useState("");
  const [salaryRange, setSalaryRange] = useState("");
  const [closeDate, setCloseDate] = useState("");

  // ✅ MULTI ROUND STATE
  const [rounds, setRounds] = useState([
    { roundName: "", order: 1, isFinal: false },
  ]);

  // ✅ ADD NEW ROUND
  const addRound = () => {
    setRounds([
      ...rounds,
      {
        roundName: "",
        order: rounds.length + 1,
        isFinal: false,
      },
    ]);
  };

  // ✅ REMOVE ROUND
  const removeRound = (index) => {
    const updated = rounds.filter((_, i) => i !== index);
    setRounds(
      updated.map((r, i) => ({
        ...r,
        order: i + 1,
      }))
    );
  };

  // ✅ HANDLE ROUND CHANGE
  const handleRoundChange = (index, key, value) => {
    const updated = [...rounds];
    updated[index][key] = value;
    setRounds(updated);
  };

  // ✅ SUBMIT JOB
  const handleSubmit = async () => {
    if (!roleName || !salaryRange || !closeDate || rounds.length === 0) {
      toast.error("Please fill all required fields");
      return;
    }

    const payload = {
      roleName,
      salaryRange,
      closeDate,
      rounds,
    };

    try {
      await recruitmentService.addJob(payload);
      toast.success("Job created successfully!");

      // ✅ RESET FORM
      setRoleName("");
      setSalaryRange("");
      setCloseDate("");
      setRounds([{ roundName: "", order: 1, isFinal: false }]);
    } catch (error) {
      console.error(error);
      toast.error("Failed to create job");
    }
  };

  return (
    <Box sx={{ p: 3,maxWidth: 1400, mx: "auto",  mt: -1, mr: -4, ml: -4 }}>
      <Typography variant="h4" sx={{ mb: 2, fontWeight: "bold",mt: -3 }}>
        Recruitment - Add Job
      </Typography>

      <Paper elevation={3} sx={{ p: 3 }}>
        <Grid container spacing={3}>
          {/* ✅ ROLE NAME */}
          <Grid item xs={12} sm={4}>
            <label>Role Name</label>
            <TextField
              fullWidth
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
               sx={{
                  width: '230px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                  mt: 4,ml: -11
                }}
            />
          </Grid>

          {/* ✅ SALARY RANGE */}
          <Grid item xs={12} sm={4}>
            <label>Salary Range</label>
            <TextField
              fullWidth
              value={salaryRange}
              onChange={(e) => setSalaryRange(e.target.value)}
              sx={{
                  width: '230px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                   mt: 4,ml: -13
                }}
            />
          </Grid>

          {/* ✅ CLOSE DATE */}
          <Grid item xs={12} sm={4}>
            <label>Close Date</label>
            <TextField
              fullWidth
              type="date"
              value={closeDate}
              onChange={(e) => setCloseDate(e.target.value)}
               sx={{
                  width: '230px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                   mt: 4,ml: -11
                }}
            />
          </Grid>

          {/* ✅ ROUNDS SECTION */}
          <Grid item xs={12}>
            <Typography variant="h6" sx={{ mt: 10,ml: -95 }}>
              Interview Rounds
            </Typography>
          </Grid>
{rounds.map((round, index) => (
  <Grid
    container
    spacing={2}
    key={index}
    alignItems="center"
    sx={{ mb: 1 }}
  >
    {/* ✅ ROUND NAME */}
    <Grid item xs={12} sm={5}>
      <TextField
        fullWidth
        label={`Round ${round.order} Name`}
        value={round.roundName}
        onChange={(e) =>
          handleRoundChange(index, "roundName", e.target.value)
        }
        sx={{
          "& .MuiInputBase-root": { height: "40px" },
          "& .MuiOutlinedInput-input": { padding: "8px" },
          mt: -3, 
        }}
      />
    </Grid>

    {/* ✅ FINAL CHECKBOX */}
    <Grid item xs={12} sm={3} display="flex" alignItems="center">
      <FormControlLabel
        control={
          <Checkbox
            checked={round.isFinal}
            onChange={(e) =>
              handleRoundChange(index, "isFinal", e.target.checked)
            }
          />
        }
        label="Final Round"
        sx={{ mt: -3 }}
      />
    </Grid>

    {/* ✅ DELETE ROUND */}
    <Grid item xs={12} sm={2}>
      {rounds.length > 1 && (
        <IconButton
          color="error"
          onClick={() => removeRound(index)}
        >
          <DeleteIcon />
        </IconButton>
      )}
    </Grid>
  </Grid>
))}

{/* ✅ ADD ROUND BUTTON */}
<Grid item xs={12}>
  <Button
    variant="outlined"
    startIcon={<AddCircleIcon />}
    onClick={addRound}
    sx={{ mt: -2 }}
  >
    Add Round
  </Button>
</Grid>


          {/* ✅ SUBMIT BUTTON */}
          <Grid item xs={12}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleSubmit}
              sx={{ml: 40 }}
            >
              Create Job
            </Button>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
}

export default Recruitment;
