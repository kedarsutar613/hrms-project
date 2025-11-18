import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    primary: {
      main: "#0a3672",
    },
    secondary: {
      main: "#9c27b0",
    },
    background: {
      default: "#f4f6f8",
    },
  },

  // ✅ Apply Montserrat everywhere
  typography: {
    fontFamily: "Montserrat, sans-serif",
  },

  // ✅ Inject Google Font globally
  components: {
    MuiCssBaseline: {
      styleOverrides: `
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&display=swap');
      `,
    },
  },
});
