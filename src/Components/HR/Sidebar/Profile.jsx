import React from "react";
import { Box, Typography, Paper, Avatar, Grid } from "@mui/material";

export default function Profile() {
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user) {
    return <Typography>No user data found</Typography>;
  }

  return (
    <Box sx={{ p: 4 }}>
      <Paper sx={{ p: 4, borderRadius: 3 }}>
        <Grid container spacing={3}>
          
          {/* LEFT SIDE AVATAR */}
          <Grid item xs={12} md={3}>
            <Box textAlign="center">
              <Avatar
                sx={{
                  width: 100,
                  height: 100,
                  mx: "auto",
                  bgcolor: "#1976d2",
                  fontSize: 40,
                }}
              >
                {user.name?.charAt(0).toUpperCase()}
              </Avatar>

              <Typography mt={2} fontWeight={600}>
                {user.name}
              </Typography>

              <Typography color="text.secondary">
                {user.role}
              </Typography>
            </Box>
          </Grid>

          {/* RIGHT SIDE DETAILS */}
          <Grid item xs={12} md={9}>
            <Typography variant="h6" mb={2}>
              Profile Details
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography>Email</Typography>
                <Typography fontWeight={600}>{user.email}</Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography>User Code</Typography>
                <Typography fontWeight={600}>{user.userCode}</Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography>Company</Typography>
                <Typography fontWeight={600}>
                  {user.company?.name}
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography>User ID</Typography>
                <Typography fontWeight={600}>
                  {user._id}
                </Typography>
              </Grid>
            </Grid>
          </Grid>

        </Grid>
      </Paper>
    </Box>
  );
}