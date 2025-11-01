import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Divider,
  IconButton,
  Stack,
  Badge,
  CircularProgress,
} from "@mui/material";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import DeleteIcon from "@mui/icons-material/Delete";
import { NotificationsService } from "../../API/HR Services/Notifications.Service";

const notificationService = new NotificationsService();

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);


  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await notificationService.getNotifications();

      console.log("📢 API Response:", response);

      
      setNotifications(response?.data || []);
    } catch (err) {
      console.error("❌ Error fetching notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // ✅ Delete handler (frontend only for now)
  const handleDelete = (id) => {
    setNotifications((prev) => prev.filter((n) => n._id !== id));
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

      {loading ? (
        <Box sx={{ textAlign: "center", mt: 10 }}>
          <CircularProgress color="primary" />
          <Typography sx={{ mt: 2, color: "gray" }}>
            Loading notifications...
          </Typography>
        </Box>
      ) : notifications.length === 0 ? (
        <Typography color="text.secondary" sx={{ mt: 5, textAlign: "center" }}>
          🎉 You’re all caught up! No new notifications.
        </Typography>
      ) : (
        <Stack spacing={2}>
          {notifications.map((notification) => (
            <Card
              key={notification._id}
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
                    {notification.title || "No Title"}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: "text.secondary", mt: 0.5 }}
                  >
                    {notification.message || "No message content."}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ display: "block", color: "gray", mt: 1 }}
                  >
                    {new Date(notification.createdAt).toLocaleString() || ""}
                  </Typography>
                </Box>

                <IconButton
                  onClick={() => handleDelete(notification._id)}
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
