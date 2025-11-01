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

const NotificationsPageEmp = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ Fetch notifications (ensure array handling)
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await notificationService.getNotifications(); // ✅ match your service method name

      console.log("✅ Full API response emp:", response);

      // Handle cases where response.data or response is the array
      const raw = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response?.data?.data)
        ? response.data.data
        : [];

      console.log("📦 Parsed notifications array:", raw);

      // Filter unread
      const unread = raw.filter((n) => n.status === "unread");
      setNotifications(unread);
    } catch (err) {
      console.error("❌ Error fetching notifications:", err);
      console.error("📄 Response:", err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // ✅ Mark as read / hide
  const handleMarkAsRead = async (id) => {
    try {
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    } catch (err) {
      console.error("❌ Error marking as read:", err);
    }
  };

  // ✅ Delete notification (frontend only)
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
        <Badge
          color="error"
          badgeContent={notifications.length}
          overlap="circular"
        >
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
              onClick={() => handleMarkAsRead(notification._id)}
              sx={{
                borderRadius: 2,
                boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                transition: "0.2s",
                cursor: "pointer",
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
                    variant="body1"
                    sx={{
                      color: "#333",
                      fontWeight: 500,
                    }}
                  >
                    {notification.message || "No message content."}
                  </Typography>

                  {notification.sender?.name && (
                    <Typography
                      variant="caption"
                      sx={{ display: "block", color: "gray", mt: 0.5 }}
                    >
                      From: {notification.sender.name}
                    </Typography>
                  )}

                  <Typography
                    variant="caption"
                    sx={{ display: "block", color: "gray", mt: 1 }}
                  >
                    {new Date(notification.createdAt).toLocaleString()}
                  </Typography>
                </Box>

                <IconButton
                  onClick={(e) => {
                    e.stopPropagation(); // Prevent triggering mark-as-read
                    handleDelete(notification._id);
                  }}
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

export default NotificationsPageEmp;
