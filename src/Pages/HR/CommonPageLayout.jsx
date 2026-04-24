import { Bolt } from "@mui/icons-material";
import { Box, Typography, Paper } from "@mui/material";

const CommonPageLayout = ({ title, children, headerAction }) => {
  return (
    <Box
      sx={{
        px: { xs: 2, sm: 3 },
        py: 2,
        maxWidth: "1200px",
        mx: "auto",
      }}
    >
      {/* TITLE ROW */}
      <Box display="flex" alignItems="center" justifyContent="space-between" sx={{ mb: 2, mt: -2 }}>
        <Typography
          variant="h4"
          fontWeight="bold"
        >
          {title}
        </Typography>
        {headerAction && <Box>{headerAction}</Box>}
      </Box>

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