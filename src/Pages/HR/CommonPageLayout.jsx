import { Bolt } from "@mui/icons-material";
import { Box, Typography, Paper } from "@mui/material";

const CommonPageLayout = ({ title, children }) => {
  return (
    <Box
      sx={{
        px: { xs: 2, sm: 3 },
        py: 2,
        maxWidth: "1200px",
        mx: "auto",
      }}
    >
      {/* TITLE */}
      <Typography
        variant="h4"
        fontWeight="bold"
        sx={{
          mb: 2,mt:-2,
          // fontSize: { xs: "22px", sm: "28px" }
        }}
      >
        {title}
      </Typography>

      {/* CARD */}
      <Paper
        elevation={2}
        sx={{
          p: { xs: 2, sm: 3 },
          borderRadius: 2
        }}
      >
        {children}
      </Paper>
    </Box>
  );
};

export default CommonPageLayout;