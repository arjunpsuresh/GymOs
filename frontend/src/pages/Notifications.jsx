import React, { useEffect, useState } from "react";
import {
    Box,
    Typography,
    Card,
    CardContent,
    CircularProgress,
    IconButton,
    Button,
    Chip,
    Divider,
} from "@mui/material";
import {
    Notifications as NotificationsIcon,
    CheckCircle as CheckCircleIcon,
    FiberManualRecord as UnreadIcon,
} from "@mui/icons-material";
import config from "../config";

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const role = localStorage.getItem("role");
    const token = localStorage.getItem("token");

    useEffect(() => {
        if (role !== "ADMIN") {
            fetchNotifications();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${config.API_URL}/notifications/`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setNotifications(data);
            }
        } catch (err) {
            console.error("Failed to fetch notifications", err);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id) => {
        try {
            const res = await fetch(`${config.API_URL}/notifications/${id}/read/`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                setNotifications((prev) =>
                    prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
                );
            }
        } catch (err) {
            console.error("Failed to mark as read", err);
        }
    };

    const styles = {
        container: {
            minHeight: "100vh",
            background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
            padding: "40px 20px",
        },
        header: {
            maxWidth: "800px",
            margin: "0 auto 30px",
            display: "flex",
            alignItems: "center",
            gap: 2,
        },
        card: {
            maxWidth: "800px",
            margin: "0 auto",
            borderRadius: "20px",
            boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
            overflow: "hidden",
            backgroundColor: "rgba(255, 255, 255, 0.9)",
            backdropFilter: "blur(10px)",
        },
        item: (isRead) => ({
            padding: "20px",
            borderLeft: isRead ? "5px solid transparent" : "5px solid #1976d2",
            backgroundColor: isRead ? "transparent" : "rgba(25, 118, 210, 0.02)",
            transition: "all 0.3s ease",
            "&:hover": {
                backgroundColor: "rgba(0,0,0,0.02)",
            },
        }),
    };

    if (role === "ADMIN") {
        return (
            <Box sx={{ ...styles.container, display: "flex", justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
                <NotificationsIcon sx={{ fontSize: 60, color: "#1976d2", mb: 2 }} />
                <Typography variant="h5" fontWeight="bold" color="#1a237e">
                    Access Restricted
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                    Administrators manage announcements through the Admin Dashboard.
                </Typography>
            </Box>
        );
    }

    if (loading) {
        return (
            <Box sx={{ ...styles.container, display: "flex", justifyContent: "center", alignItems: "center" }}>
                <CircularProgress color="primary" />
            </Box>
        );
    }

    return (
        <Box sx={styles.container}>
            <Box sx={styles.header}>
                <NotificationsIcon sx={{ fontSize: 40, color: "#1976d2" }} />
                <Box>
                    <Typography variant="h4" fontWeight="800" sx={{ color: "#1a237e" }}>
                        Inbox
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Stay updated with gym announcements and personal notices.
                    </Typography>
                </Box>
            </Box>

            <Card sx={styles.card}>
                <CardContent sx={{ p: 0 }}>
                    {notifications.length === 0 ? (
                        <Box sx={{ p: 5, textAlign: "center" }}>
                            <NotificationsIcon sx={{ fontSize: 60, color: "#ccc", mb: 2 }} />
                            <Typography variant="h6" color="text.secondary">
                                No notifications found
                            </Typography>
                        </Box>
                    ) : (
                        notifications.map((notif, index) => (
                            <React.Fragment key={notif.id}>
                                <Box
                                    sx={styles.item(notif.is_read)}
                                    display="flex"
                                    justifyContent="space-between"
                                    alignItems="flex-start"
                                >
                                    <Box sx={{ flexGrow: 1 }}>
                                        <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                                            {!notif.is_read && <UnreadIcon sx={{ fontSize: 12, color: "#1976d2" }} />}
                                            <Typography variant="subtitle1" fontWeight="700" color={notif.is_read ? "text.secondary" : "text.primary"}>
                                                {notif.title}
                                            </Typography>
                                            {notif.username === null && (
                                                <Chip label="Global" size="small" sx={{ height: 20, fontSize: "0.65rem", bgcolor: "#f3e5f5", color: "#7b1fa2", fontWeight: "bold" }} />
                                            )}
                                        </Box>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1, lineHeight: 1.6 }}>
                                            {notif.message}
                                        </Typography>
                                        <Typography variant="caption" color="text.disabled">
                                            {new Date(notif.created_at).toLocaleString()}
                                        </Typography>
                                    </Box>
                                    {!notif.is_read ? (
                                        <IconButton
                                            color="primary"
                                            onClick={() => markAsRead(notif.id)}
                                            title="Mark as read"
                                            sx={{ mt: -1 }}
                                        >
                                            <CheckCircleIcon />
                                        </IconButton>
                                    ) : (
                                        <Box sx={{ width: 40 }} />
                                    )}
                                </Box>
                                {index < notifications.length - 1 && <Divider />}
                            </React.Fragment>
                        ))
                    )}
                </CardContent>
            </Card>

            <Box sx={{ maxWidth: "800px", margin: "20px auto", textAlign: "center" }}>
                <Button
                    variant="text"
                    onClick={fetchNotifications}
                    sx={{ textTransform: 'none', color: '#1976d2', fontWeight: 'bold' }}
                >
                    Refresh Feed
                </Button>
            </Box>
        </Box>
    );
};

export default Notifications;
