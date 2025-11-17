import React from "react";
import {
  Box,
  Paper,
  Typography,
  Grid,
  Avatar,
  Divider,
  Chip,
  IconButton,
} from "@mui/material";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";

const processColumns = [
  { title: "Delivered", candidates: ["Paula Pieters", "Bruno Braun", "Samuel Sandermann", "Art Feynmann"] },
  { title: "Contacted", candidates: ["Kasimir Krause"] },
  { title: "Interviews", candidates: ["Leslie Laurens"] },
  { title: "Negotiations", candidates: [] },
  { title: "Signed", candidates: [] },
  { title: "Started", candidates: ["Kasimir Malevich"] },
 
];

export default function VacancyProcess() {
  return (
    <Box
      sx={{
        p: 3,
        backgroundColor: "#f8f9fa",
        minHeight: "100vh",
        display: "flex",
        gap: 2,
      }}
    >
    
      <Box flex={3}>
        <Typography variant="h5" fontWeight={600} mb={1}>
          UX Designer
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={2}>
          Berlin, Germany
        </Typography>

        {/* Stats Row */}
        <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
          {[
            { label: "Views", value: 120, color: "#d7b5b5ff" },
            { label: "Active", value: 67, color: "#a8e063" },
            { label: "Candidates", value: 10, color: "#ccc" },
            { label: "Interviewed", value: 10, color: "#ccc" },
          ].map((stat, i) => (
            <Paper
              key={i}
              sx={{
                p: 2,
                flex: 1,
                textAlign: "center",
                backgroundColor: stat.color === "#111" ? "#111" : "#fff",
                color: stat.color === "#111" ? "#fff" : "#111",
                border: stat.color === "#a8e063" ? "2px solid #a8e063" : "1px solid #e0e0e0",
                borderRadius: 2,
              }}
            >
              <Typography variant="h6" fontWeight="bold">
                {stat.value}
              </Typography>
              <Typography variant="body2">{stat.label}</Typography>
            </Paper>
          ))}
        </Box>

        {/* Column Layout */}
        <Box
          sx={{
            display: "flex",
            overflowX: "auto",
            gap: 2,
            pb: 1,
          }}
        >
          {processColumns.map((column, index) => (
            <Paper
              key={index}
              sx={{
                minWidth: 180,
                background: "#fff",
                borderRadius: 2,
                p: 2,
                border: "1px solid #eee",
              }}
            >
              <Typography
                variant="subtitle2"
                fontWeight={600}
                mb={1}
                sx={{ color: "#333" }}
              >
                {column.title}
              </Typography>
              <Divider />
              <Box sx={{ mt: 1, display: "flex", flexDirection: "column", gap: 1 }}>
                {column.candidates.length > 0 ? (
                  column.candidates.map((name, i) => (
                    <Paper
                      key={i}
                      sx={{
                        p: 1.5,
                        border: "1px solid #e0e0e0",
                        borderRadius: 1.5,
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        cursor: "pointer",
                        "&:hover": { backgroundColor: "#f1f5f9" },
                      }}
                    >
                      <Avatar sx={{ bgcolor: "#04befe", width: 30, height: 30 }}>
                        {name.charAt(0)}
                      </Avatar>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {name}
                      </Typography>
                    </Paper>
                  ))
                ) : (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ fontStyle: "italic", textAlign: "center", mt: 1 }}
                  >
                    No data
                  </Typography>
                )}
              </Box>
            </Paper>
          ))}
        </Box>
      </Box>

  
    </Box>
  );
}
