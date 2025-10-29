import React, { useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Divider,
  IconButton,
  Stack,
  Badge,
} from "@mui/material";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import DeleteIcon from "@mui/icons-material/Delete";

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "New Employee Added",
      message: "John Doe has been added to the HR database.",
      time: "10:30 AM • Today",
    },
    {
      id: 2,
      title: "Leave Approved",
      message: "Leave request for Priya Sharma has been approved.",
      time: "Yesterday • 3:15 PM",
    },
    {
      id: 3,
      title: "System Update",
      message: "HR system maintenance scheduled for tonight at 11 PM.",
      time: "2 days ago",
    },
  ]);

  const handleDelete = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <Box
      sx={{
        p: 4,
        backgroundColor: "#f9f9f9",
        minHeight: "100vh",
      }}
    >
      <Typography
        variant="h5"
        sx={{
          fontWeight: "bold",
          mb: 3,
          color: "#1976d2",
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <Badge color="error" variant="dot">
          <NotificationsActiveIcon fontSize="medium" />
        </Badge>
        Notifications
      </Typography>

      {notifications.length === 0 ? (
        <Typography color="text.secondary" sx={{ mt: 5, textAlign: "center" }}>
          🎉 You’re all caught up! No new notifications.
        </Typography>
      ) : (
        <Stack spacing={2}>
          {notifications.map((notification) => (
            <Card
              key={notification.id}
              sx={{
                borderRadius: 2,
                boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                transition: "0.2s",
                "&:hover": {
                  boxShadow: "0 4px 16px rgba(0,0,0,0.1)",
                },
              }}
            >
              <CardContent
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                }}
              >
                <Box>
                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 600, color: "#333" }}
                  >
                    {notification.title}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: "text.secondary", mt: 0.5 }}
                  >
                    {notification.message}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ display: "block", color: "gray", mt: 1 }}
                  >
                    {notification.time}
                  </Typography>
                </Box>

                <IconButton
                  onClick={() => handleDelete(notification.id)}
                  size="small"
                  color="error"
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </CardContent>
              <Divider />
            </Card>
          ))}
        </Stack>
      )}
    </Box>
  );
};

export default NotificationsPage;
