import React from "react";
import {
  Grid,
  Paper,
  Typography,
  Box,
} from "@mui/material";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

// 🔹 Dummy Data
const lineData = [
  { name: "Jan", Arts: 20, Commerce: 60 },
  { name: "Feb", Arts: 40, Commerce: 50 },
  { name: "Mar", Arts: 30, Commerce: 65 },
  { name: "Apr", Arts: 60, Commerce: 55 },
  { name: "May", Arts: 45, Commerce: 70 },
  { name: "Jun", Arts: 50, Commerce: 40 },
];

const pieData = [
  { name: "New", value: 674, color: "#4e79ff" },
  { name: "Return", value: 182, color: "#2ecc71" },
];

// 🔹 Gradient Top Cards
const cardStyles = [
  { bg: "linear-gradient(90deg, #4481eb, #04befe)", title: "Orders Received", value: "486", subtitle: "Completed Orders: 351" },
  { bg: "linear-gradient(90deg, #11998e, #38ef7d)", title: "Total Sales", value: "1641", subtitle: "This Month: 213" },
  { bg: "linear-gradient(90deg, #f7971e, #ffd200)", title: "Revenue", value: "$42,562", subtitle: "This Month: $5,032" },
  { bg: "linear-gradient(90deg, #ff416c, #ff4b2b)", title: "Total Profit", value: "$9,562", subtitle: "This Month: $542" },
];

export default function EmployeeDashboard() {
  return (
    <Box sx={{ p: 3, background: "#f5f6fa", minHeight: "100vh" }}>
      
      {/* ── Top 4 Cards ─────────────────────────── */}
      <Grid container spacing={2}>
        {cardStyles.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Paper
              sx={{
                p: 2,
                borderRadius: 2,
                color: "white",
                background: card.bg,
                boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
              }}
            >
              <Typography variant="subtitle1">{card.title}</Typography>
              <Typography variant="h4" fontWeight="bold">
                {card.value}
              </Typography>
              <Typography variant="body2">{card.subtitle}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* ── Charts Row ─────────────────────────── */}
 <Grid container spacing={2} sx={{ mt: 2 }}>
  {/* Line Chart - Unique Visitor */}
  <Grid item xs={12} md={8} sx={{ display: 'flex', justifyContent: 'center' }}>
    <Paper elevation={2} sx={{ p: 2, borderRadius: 2, height: 350 }}>
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
        Unique Visitor
      </Typography>
      <ResponsiveContainer width={550} height="90%">
        <LineChart data={lineData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="Arts"
            stroke="#4e79ff"
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 6 }}
          />
          <Line
            type="monotone"
            dataKey="Commerce"
            stroke="#2ecc71"
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Paper>
  </Grid>

  {/* Pie Chart - Customers */}
  <Grid item xs={12} md={4} sx={{ display: 'flex', justifyContent: 'center' }}>
    <Paper
      elevation={2}
      sx={{
        p: 2,
        borderRadius: 2,
        height: 350,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <Typography
        variant="h6"
        sx={{ fontWeight: 700, mb: 1, textAlign: 'center' }}
      >
        Customers
      </Typography>

      <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <ResponsiveContainer width={500} height={250}>
          <PieChart>
            <Pie
              data={pieData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={3}
              label
            >
              {pieData.map((s, i) => (
                <Cell key={i} fill={s.color} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </Box>

      <Box sx={{ mt: 2, textAlign: 'center' }}>
        <Typography
          variant="body2"
          sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}
        >
          <Box sx={{ width: 12, height: 12, backgroundColor: '#4e79ff', mr: 1, borderRadius: '50%' }} />
          674 New Customers
        </Typography>
        <Typography
          variant="body2"
          sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          
          
        </Typography>
      </Box>
    </Paper>
  </Grid>
</Grid>

    </Box>
  );
}