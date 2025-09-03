import React from "react";
import ReactDOM from "react-dom/client";
import AppRoutes from "../src/App/Router";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { theme } from "../src/App/theme";  

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppRoutes />
    </ThemeProvider>
  </React.StrictMode>
);
