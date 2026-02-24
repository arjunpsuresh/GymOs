import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Select,
  MenuItem,
  CircularProgress,
  Snackbar,
  Alert,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Button,
  TextField,
  IconButton,
  Tooltip,
  Divider,
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Class as ClassIcon,
  Assignment as AssignmentIcon,
  People as PeopleIcon,
  BarChart as BarChartIcon,
  Settings as SettingsIcon,
  Email as EmailIcon,
  Notifications as NotificationsIcon,
  AccessTime as AccessTimeIcon,
  Refresh as RefreshIcon,
  Error as ErrorIcon,
} from "@mui/icons-material";
import AdminAnalytics from "../components/AdminAnalytics";
import config from "../config";

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [programs, setPrograms] = useState([]);
  const [gymClasses, setGymClasses] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [openSpecializationDialog, setOpenSpecializationDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [tempSpecializations, setTempSpecializations] = useState({
    program: "",
    class: ""
  });
  const [announcements, setAnnouncements] = useState([]);
  const [announcementForm, setAnnouncementForm] = useState({
    title: "",
    message: "",
    user_id: "", // null for global
  });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [gymTimings, setGymTimings] = useState([]);
  const [openTimingDialog, setOpenTimingDialog] = useState(false);
  const [editingTiming, setEditingTiming] = useState(null);
  const [timingForm, setTimingForm] = useState({
    open_time: "",
    close_time: "",
    is_closed: false,
  });
  const [openProgramDialog, setOpenProgramDialog] = useState(false);
  const [editingProgram, setEditingProgram] = useState(null);
  const [programForm, setProgramForm] = useState({
    title: "", price: "", duration: "", level: "", description: "", details: ""
  });
  const [openClassDialog, setOpenClassDialog] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [classForm, setClassForm] = useState({
    name: "", class_type: "cardio", time: "", days: "", capacity: 20,
    price: 0, is_premium: false, start_date: "", end_date: "",
    start_time: "09:00:00", is_recurring: true
  });

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };

      // 🚀 Performance: Consolidated Admin Fetch (Phase 2)
      const res = await fetch(`${config.API_URL}/admin/dashboard/`, { headers });
      if (!res.ok) throw new Error("Consolidated fetch failed");

      const dashData = await res.json();

      setUsers(dashData.users || []);
      setEnrollments(dashData.enrollments || []);
      setPrograms(dashData.programs || []);
      setGymClasses(dashData.gym_classes || []);
      setInquiries(dashData.inquiries || []);
      setAnnouncements(dashData.announcements || []);
      setGymTimings(dashData.gym_timings || []);

    } catch (err) {
      console.error("Admin dashboard fetch error:", err);
      setSnackbar({ open: true, message: "Failed to load dashboard data", severity: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteInquiry = async (id) => {
    if (!window.confirm("Are you sure you want to delete this inquiry?")) return;
    try {
      const res = await fetch(`${config.API_URL}/contact/${id}/`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setInquiries(prev => prev.filter(inq => inq.id !== id));
        setSnackbar({ open: true, message: "Inquiry deleted", severity: "success" });
      }
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: "Failed to delete inquiry", severity: "error" });
    }
  };

  const fetchAnnouncements = async () => {
    try {
      const res = await fetch(`${config.API_URL}/notifications/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setAnnouncements(data);
      }
    } catch (err) {
      console.error("Failed to fetch announcements", err);
    }
  };

  const handleSendAnnouncement = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${config.API_URL}/notifications/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...announcementForm,
          user: announcementForm.user_id || null,
        }),
      });
      if (res.ok) {
        setSnackbar({ open: true, message: "Announcement sent successfully!", severity: "success" });
        setAnnouncementForm({ title: "", message: "", user_id: "" });
        fetchAnnouncements();
      } else {
        const data = await res.json();
        setSnackbar({ open: true, message: data.error || "Failed to send announcement", severity: "error" });
      }
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: "Server error while sending announcement", severity: "error" });
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${config.API_URL}/admin/users/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setUsers(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchEnrollments = async () => {
    try {
      const res = await fetch(`${config.API_URL}/admin/enrollments/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setEnrollments(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchInquiries = async () => {
    try {
      const res = await fetch(`${config.API_URL}/contact/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setInquiries(await res.json());
    } catch (err) { console.error(err); }
  };

  const markInquiryAsRead = async (id) => {
    try {
      const res = await fetch(`${config.API_URL}/contact/${id}/`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setInquiries(prev => prev.map(inq => inq.id === id ? { ...inq, is_read: true } : inq));
        setSnackbar({ open: true, message: "Inquiry marked as read", severity: "success" });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchPrograms = async () => {
    try {
      const res = await fetch(`${config.API_URL}/admin/programs/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setPrograms(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchGymClasses = async () => {
    try {
      const res = await fetch(`${config.API_URL}/admin/classes/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setGymClasses(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchGymTimings = async () => {
    try {
      const res = await fetch(`${config.API_URL}/gym-timings/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setGymTimings(data);
      } else {
        throw new Error("Failed to fetch timings");
      }
    } catch (err) {
      console.error("Failed to fetch timings", err);
      setSnackbar({ open: true, message: "Could not load gym timings.", severity: "error" });
    }
  };

  const handleTimingSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      is_closed: timingForm.is_closed,
      open_time: timingForm.is_closed ? null : timingForm.open_time,
      close_time: timingForm.is_closed ? null : timingForm.close_time,
    };

    try {
      const res = await fetch(`${config.API_URL}/admin/gym-timings/${editingTiming.id}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setSnackbar({ open: true, message: "Timing updated successfully", severity: "success" });
        setOpenTimingDialog(false);
        fetchGymTimings();
      } else {
        const errorData = await res.json();
        setSnackbar({ open: true, message: JSON.stringify(errorData), severity: "error" });
      }
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: "Server error", severity: "error" });
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    if (newRole === "STAFF") {
      const user = users.find(u => u.id === userId);
      setSelectedUser({ id: userId, role: newRole });
      // Pre-fill existing specializations if they exist
      setTempSpecializations({
        program: user?.specialization || "",
        class: user?.class_specialization || ""
      });
      setOpenSpecializationDialog(true);
      return;
    }

    // Direct update for USER or ADMIN
    await updateUserDetails(userId, newRole, null, null);
  };

  const confirmRoleChange = async () => {
    if (!tempSpecializations.program) {
      setSnackbar({
        open: true,
        message: "Program specialization is required",
        severity: "error",
      });
      return;
    }

    await updateUserDetails(
      selectedUser.id,
      selectedUser.role,
      tempSpecializations.program,
      tempSpecializations.class
    );
    setOpenSpecializationDialog(false);
    setTempSpecializations({ program: "", class: "" });
  };

  const updateUserDetails = async (userId, newRole, specialization, classSpecialization) => {
    try {
      const res = await fetch(
        `${config.API_URL}/admin/users/${userId}/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            role: newRole,
            specialization,
            class_specialization: classSpecialization
          }),
        }
      );

      const data = await res.json();

      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? {
            ...u,
            role: newRole,
            specialization: specialization,
            class_specialization: classSpecialization
          } : u))
        );
        setSnackbar({
          open: true,
          message: data.message,
          severity: "success",
        });
      } else {
        setSnackbar({ open: true, message: data.error, severity: "error" });
      }
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: "Failed to update role", severity: "error" });
    }
  };

  // Program Management Handlers
  const handleProgramSubmit = async (e) => {
    e.preventDefault();
    const isEdit = !!editingProgram;
    const url = isEdit
      ? `${config.API_URL}/admin/programs/${editingProgram.id}/`
      : `${config.API_URL}/admin/programs/`;

    try {
      const res = await fetch(url, {
        method: isEdit ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(programForm),
      });

      if (res.ok) {
        setSnackbar({
          open: true,
          message: `Program ${isEdit ? "updated" : "created"} successfully`,
          severity: "success",
        });
        setOpenProgramDialog(false);
        fetchPrograms();
      } else {
        const errorData = await res.json();
        setSnackbar({ open: true, message: JSON.stringify(errorData), severity: "error" });
      }
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: "Server error", severity: "error" });
    }
  };

  const handleDeleteProgram = async (id) => {
    if (!window.confirm("Are you sure you want to delete this program?")) return;
    try {
      const res = await fetch(`${config.API_URL}/admin/programs/${id}/`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setSnackbar({ open: true, message: "Program deleted", severity: "success" });
        fetchPrograms();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Class Management Handlers
  const handleClassSubmit = async (e) => {
    e.preventDefault();
    const isEdit = !!editingClass;
    const url = isEdit
      ? `${config.API_URL}/admin/classes/${editingClass.id}/`
      : `${config.API_URL}/admin/classes/`;

    try {
      const res = await fetch(url, {
        method: isEdit ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(classForm),
      });

      if (res.ok) {
        setSnackbar({
          open: true,
          message: `Class ${isEdit ? "updated" : "created"} successfully`,
          severity: "success",
        });
        setOpenClassDialog(false);
        fetchGymClasses();
      } else {
        const errorData = await res.json();
        setSnackbar({ open: true, message: JSON.stringify(errorData), severity: "error" });
      }
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: "Server error", severity: "error" });
    }
  };

  const handleDeleteClass = async (id) => {
    if (!window.confirm("Are you sure you want to delete this class?")) return;
    try {
      const res = await fetch(`${config.API_URL}/admin/classes/${id}/`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setSnackbar({ open: true, message: "Class deleted", severity: "success" });
        fetchGymClasses();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const staffUsers = (users || []).filter(u => u.role === "STAFF" || u.role === "ADMIN");
  const regularUsers = (users || []).filter(u => u.role === "USER");

  const getUserEnrollment = (userId) => {
    // Find active enrollment for this user if it exists
    return enrollments.find(e => e.user === userId && e.is_active);
  };

  return (
    <Box sx={{ p: 4, minHeight: "100vh", bgcolor: "#f4f6f8" }}>
      {/* Header */}
      <Paper
        elevation={0}
        sx={{
          p: 5,
          mb: 4,
          borderRadius: 4,
          background: "linear-gradient(135deg, #1a237e 0%, #1976d2 50%, #d32f2f 100%)",
          color: "white",
          boxShadow: "0 10px 30px rgba(211, 47, 47, 0.2)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Typography variant="h3" fontWeight="800" sx={{ letterSpacing: "-0.5px", mb: 1 }}>
            Admin Dashboard
          </Typography>
          <Button
            component={Link}
            to="/profile"
            variant="outlined"
            size="small"
            startIcon={<AccountCircleIcon />}
            sx={{
              color: 'white',
              borderColor: 'rgba(255,255,255,0.5)',
              '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)' },
              borderRadius: '20px',
              textTransform: 'none',
              px: 2
            }}
          >
            Manage Profile
          </Button>
        </Box>
        <Typography variant="h6" sx={{ mt: 1, opacity: 0.85, maxWidth: "600px", fontWeight: "400" }}>
          Comprehensive oversight of users, enrollments, and system-wide gym operations.
        </Typography>
      </Paper>

      {/* Navigation Tabs */}
      <Tabs
        value={activeTab}
        onChange={(e, v) => setActiveTab(v)}
        sx={{
          mb: 4,
          "& .MuiTab-root": {
            fontWeight: "bold",
            fontSize: "1rem",
            color: "#666",
            "&.Mui-selected": { color: "#1976d2" },
          },
          "& .MuiTabs-indicator": { backgroundColor: "#1976d2", height: 3 },
        }}
      >
        <Tab icon={<PeopleIcon />} iconPosition="start" label="Manage Users" />
        <Tab icon={<BarChartIcon />} iconPosition="start" label="Business Insights" />
        <Tab icon={<SettingsIcon />} iconPosition="start" label="Manage Offerings" />
        <Tab icon={<NotificationsIcon />} iconPosition="start" label="Announcements" />
        <Tab icon={<AccessTimeIcon />} iconPosition="start" label="Gym Timings" />
      </Tabs>

      {/* Main Content Area */}
      <Box sx={{ minHeight: "400px" }}>
        {loading && activeTab === 0 ? (
          <Box display="flex" justifyContent="center" mt={10} flexDirection="column" alignItems="center">
            <CircularProgress size={60} thickness={4} />
            <Typography sx={{ mt: 2, color: "text.secondary", fontWeight: "bold" }}>
              Loading user management...
            </Typography>
          </Box>
        ) : (
          <>
            {/* Tab 0: User Management (Staff and Regular Users Table) */}
            {activeTab === 0 && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {/* Staff Table */}
                <Box>
                  <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <AssignmentIcon color="primary" />
                    Staff & Administration
                  </Typography>
                  <TableContainer component={Paper} sx={{ borderRadius: 4, overflow: "hidden", boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
                    <Table>
                      <TableHead sx={{ bgcolor: "#F8F9FA" }}>
                        <TableRow>
                          <TableCell sx={{ fontWeight: "bold" }}>Profile</TableCell>
                          <TableCell sx={{ fontWeight: "bold" }}>Username</TableCell>
                          <TableCell sx={{ fontWeight: "bold" }}>Email</TableCell>
                          <TableCell sx={{ fontWeight: "bold" }}>Program Specialty</TableCell>
                          <TableCell sx={{ fontWeight: "bold" }}>Teaching Expertise</TableCell>
                          <TableCell sx={{ fontWeight: "bold" }}>Role</TableCell>
                          <TableCell sx={{ fontWeight: "bold" }} align="right">Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {staffUsers.map((user) => (
                          <TableRow key={user.id} hover>
                            <TableCell>
                              <Box
                                component="img"
                                src={user.profile_picture ? `${config.BASE_URL}${user.profile_picture}` : "https://via.placeholder.com/40"}
                                sx={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover", border: '1px solid #ddd' }}
                              />
                            </TableCell>
                            <TableCell variant="body1" sx={{ fontWeight: 'bold' }}>{user.username}</TableCell>
                            <TableCell sx={{ color: 'text.secondary' }}>{user.email}</TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ color: user.specialization ? 'primary.main' : 'text.disabled', fontWeight: 'medium' }}>
                                {user.specialization || "N/A"}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ color: user.class_specialization ? '#d32f2f' : 'text.disabled', fontWeight: 'medium' }}>
                                {(() => {
                                  if (!user.class_specialization) return "N/A";
                                  const gc = gymClasses.find(c => c.id.toString() === user.class_specialization.toString());
                                  if (gc) return `${gc.name} (${gc.time})`;
                                  // Fallback for types or IDs not found in current gymClasses list
                                  return (user.class_specialization.toString().length < 5) ? `ID: ${user.class_specialization}` : user.class_specialization;
                                })()}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="caption" sx={{ px: 1, py: 0.5, borderRadius: 1, bgcolor: user.role === "ADMIN" ? '#E3F2FD' : '#F3E5F5', color: user.role === "ADMIN" ? '#1976D2' : '#7B1FA2', fontWeight: 'bold' }}>
                                {user.role}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                                <Tooltip title="Update Role">
                                  <Select
                                    size="small"
                                    value={user.role}
                                    onChange={(e) => handleRoleChange(user.id, e.target.value)}
                                    sx={{ borderRadius: 2, minWidth: 100, height: 32 }}
                                  >
                                    <MenuItem value="USER">User</MenuItem>
                                    <MenuItem value="STAFF">Staff</MenuItem>
                                    <MenuItem value="ADMIN">Admin</MenuItem>
                                  </Select>
                                </Tooltip>
                                <Button size="small" variant="outlined" onClick={() => handleRoleChange(user.id, "STAFF")} sx={{ borderRadius: 2, textTransform: 'none', height: 32 }}>
                                  Edit Bio
                                </Button>
                              </Box>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>

                {/* Regular Users Table */}
                <Box>
                  <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <PeopleIcon color="secondary" />
                    Regular Members
                  </Typography>
                  <TableContainer component={Paper} sx={{ borderRadius: 4, overflow: "hidden", boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
                    <Table>
                      <TableHead sx={{ bgcolor: "#F8F9FA" }}>
                        <TableRow>
                          <TableCell sx={{ fontWeight: "bold" }}>Profile</TableCell>
                          <TableCell sx={{ fontWeight: "bold" }}>Username</TableCell>
                          <TableCell sx={{ fontWeight: "bold" }}>Email</TableCell>
                          <TableCell sx={{ fontWeight: "bold" }}>Active Enrollment</TableCell>
                          <TableCell sx={{ fontWeight: "bold" }}>Wallet Balance</TableCell>
                          <TableCell sx={{ fontWeight: "bold" }}>Status</TableCell>
                          <TableCell sx={{ fontWeight: "bold" }} align="right">Promotion</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {regularUsers.map((user) => {
                          const enrollment = getUserEnrollment(user.id);
                          return (
                            <TableRow key={user.id} hover>
                              <TableCell>
                                <Box
                                  component="img"
                                  src={user.profile_picture ? `${config.BASE_URL}${user.profile_picture}` : "https://via.placeholder.com/40"}
                                  sx={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover", border: '1px solid #ddd' }}
                                />
                              </TableCell>
                              <TableCell sx={{ fontWeight: 'bold' }}>{user.username}</TableCell>
                              <TableCell sx={{ color: 'text.secondary' }}>{user.email}</TableCell>
                              <TableCell>
                                {enrollment ? (
                                  <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                                    {enrollment.program_name}
                                  </Typography>
                                ) : (
                                  <Typography variant="body2" color="text.disabled">No Active Program</Typography>
                                )}
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2" sx={{ fontWeight: 'bold', color: user.wallet_balance > 0 ? 'success.main' : 'text.secondary' }}>
                                  ₹{user.wallet_balance || "0.00"}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                {enrollment ? (
                                  <Typography variant="caption" sx={{ px: 1, py: 0.5, borderRadius: 1, bgcolor: enrollment.is_active ? '#E8F5E9' : '#FFEBEE', color: enrollment.is_active ? '#2E7D32' : '#C62828', fontWeight: 'bold' }}>
                                    {enrollment.is_active ? "ACTIVE" : "EXPIRED"}
                                  </Typography>
                                ) : "—"}
                              </TableCell>
                              <TableCell align="right">
                                <Button
                                  size="small"
                                  variant="contained"
                                  onClick={() => handleRoleChange(user.id, "STAFF")}
                                  sx={{ borderRadius: 2, textTransform: 'none', bgcolor: '#455A64', '&:hover': { bgcolor: '#263238' } }}
                                >
                                  Promote to Staff
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              </Box>
            )}

            {/* Tab 1: Business Insights */}
            {activeTab === 1 && <AdminAnalytics />}

            {/* Tab 2: Manage Offerings */}
            {activeTab === 2 && (
              <Box>
                {/* Programs Management */}
                <Box sx={{ mb: 6 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                    <Box>
                      <Typography variant="h5" fontWeight="bold">Gym Programs</Typography>
                      <Typography variant="body2" color="text.secondary">Packages available for users to enroll in.</Typography>
                    </Box>
                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={() => { setEditingProgram(null); setProgramForm({ title: "", price: 1999, duration: "", level: "", description: "", details: "" }); setOpenProgramDialog(true); }}
                      sx={{ borderRadius: 2, bgcolor: '#1a237e', px: 3 }}
                    >
                      Add Program
                    </Button>
                  </Box>
                  <TableContainer component={Paper} sx={{ borderRadius: 4, overflow: 'hidden' }}>
                    <Table>
                      <TableHead sx={{ bgcolor: '#f8f9fa' }}>
                        <TableRow>
                          <TableCell sx={{ fontWeight: "bold" }}>Title</TableCell>
                          <TableCell sx={{ fontWeight: "bold" }}>Price</TableCell>
                          <TableCell sx={{ fontWeight: "bold" }}>Duration</TableCell>
                          <TableCell sx={{ fontWeight: "bold" }}>Level</TableCell>
                          <TableCell sx={{ fontWeight: "bold" }} align="right">Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {programs.map(p => (
                          <TableRow key={p.id} hover>
                            <TableCell sx={{ fontWeight: "bold" }}>{p.title}</TableCell>
                            <TableCell>₹{p.price}</TableCell>
                            <TableCell>{p.title === "30-Day Transformation Challenge" ? p.duration : "-"}</TableCell>
                            <TableCell>{p.level}</TableCell>
                            <TableCell align="right">
                              <IconButton color="primary" onClick={() => { setEditingProgram(p); setProgramForm(p); setOpenProgramDialog(true); }}><EditIcon /></IconButton>
                              <IconButton color="error" onClick={() => handleDeleteProgram(p.id)}><DeleteIcon /></IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>

                <Divider sx={{ my: 4 }} />

                {/* Classes Management */}
                <Box>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                    <Box>
                      <Typography variant="h5" fontWeight="bold">Gym Classes</Typography>
                      <Typography variant="body2" color="text.secondary">Individual sessions that members can book.</Typography>
                    </Box>
                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={() => { setEditingClass(null); setClassForm({ name: "", class_type: "cardio", time: "", days: "", capacity: 20, price: 0, is_premium: false }); setOpenClassDialog(true); }}
                      sx={{ borderRadius: 2, bgcolor: '#d32f2f', px: 3 }}
                    >
                      Add Class
                    </Button>
                  </Box>
                  <TableContainer component={Paper} sx={{ borderRadius: 4, overflow: 'hidden' }}>
                    <Table>
                      <TableHead sx={{ bgcolor: '#f8f9fa' }}>
                        <TableRow>
                          <TableCell sx={{ fontWeight: "bold" }}>Name</TableCell>
                          <TableCell sx={{ fontWeight: "bold" }}>Type</TableCell>
                          <TableCell sx={{ fontWeight: "bold" }}>Schedule</TableCell>
                          <TableCell sx={{ fontWeight: "bold" }}>Instructor</TableCell>
                          <TableCell sx={{ fontWeight: "bold" }}>Capacity</TableCell>
                          <TableCell sx={{ fontWeight: "bold" }} align="right">Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {gymClasses.map(c => (
                          <TableRow key={c.id} hover>
                            <TableCell sx={{ fontWeight: "bold" }}>
                              {c.name} {c.is_premium && <Typography component="span" variant="caption" sx={{ ml: 1, color: 'error.main', fontWeight: 'bold' }}>(Premium)</Typography>}
                            </TableCell>
                            <TableCell sx={{ textTransform: 'capitalize' }}>{c.class_type}</TableCell>
                            <TableCell>{c.time} | {c.days}</TableCell>
                            <TableCell>
                              {c.instructor_name === "No Instructor Available" ? (
                                <Box sx={{ color: 'error.main', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                  <ErrorIcon fontSize="small" /> {c.instructor_name}
                                </Box>
                              ) : (
                                <Typography sx={{ color: 'primary.main', fontWeight: 'medium' }}>{c.instructor_name}</Typography>
                              )}
                            </TableCell>
                            <TableCell>{c.enrolled} / {c.capacity}</TableCell>
                            <TableCell align="right">
                              <IconButton color="primary" onClick={() => {
                                setEditingClass(c);
                                setClassForm({
                                  ...c,
                                  start_date: c.start_date || "",
                                  end_date: c.end_date || "",
                                  start_time: c.start_time || "09:00:00",
                                  is_recurring: c.is_recurring !== undefined ? c.is_recurring : true
                                });
                                setOpenClassDialog(true);
                              }}><EditIcon /></IconButton>
                              <IconButton color="error" onClick={() => handleDeleteClass(c.id)}><DeleteIcon /></IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              </Box>
            )}

            {/* Tab 3: Announcements */}
            {activeTab === 3 && (
              <Box>
                <Grid container spacing={4}>
                  {/* Create Announcement Form */}
                  <Grid item xs={12} md={4}>
                    <Card sx={{ borderRadius: 4, bgcolor: '#fff', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                      <CardContent sx={{ p: 4 }}>
                        <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ mb: 3 }}>
                          Broadcast New Message
                        </Typography>
                        <form onSubmit={handleSendAnnouncement}>
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                            <TextField
                              label="Announcement Title"
                              fullWidth
                              required
                              value={announcementForm.title}
                              onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })}
                            />
                            <TextField
                              label="Message Body"
                              fullWidth
                              multiline
                              rows={4}
                              required
                              value={announcementForm.message}
                              onChange={(e) => setAnnouncementForm({ ...announcementForm, message: e.target.value })}
                            />
                            <FormControl fullWidth>
                              <InputLabel>Target User (Optional)</InputLabel>
                              <Select
                                label="Target User (Optional)"
                                value={announcementForm.user_id}
                                onChange={(e) => setAnnouncementForm({ ...announcementForm, user_id: e.target.value })}
                              >
                                <MenuItem value=""><em>Global Announcement (Everyone)</em></MenuItem>
                                {users.map(u => (
                                  <MenuItem key={u.id} value={u.id}>{u.username} ({u.role})</MenuItem>
                                ))}
                              </Select>
                            </FormControl>
                            <Button
                              type="submit"
                              variant="contained"
                              fullWidth
                              sx={{
                                py: 1.5,
                                borderRadius: 2,
                                fontWeight: 'bold',
                                background: 'linear-gradient(45deg, #1976d2 30%, #1a237e 90%)',
                                boxShadow: '0 3px 5px 2px rgba(25, 118, 210, .3)'
                              }}
                            >
                              Send Announcement
                            </Button>
                          </Box>
                        </form>
                      </CardContent>
                    </Card>
                  </Grid>

                  {/* Announcement List */}
                  <Grid item xs={12} md={8}>
                    <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <NotificationsIcon color="primary" /> Sent Announcements
                    </Typography>
                    <TableContainer component={Paper} sx={{ borderRadius: 4, overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                      <Table>
                        <TableHead sx={{ bgcolor: '#f8f9fa' }}>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 'bold' }}>Date</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>Title</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>Target</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {announcements.map((ann) => (
                            <TableRow key={ann.id} hover>
                              <TableCell>{new Date(ann.created_at).toLocaleDateString()}</TableCell>
                              <TableCell>
                                <Typography variant="body2" fontWeight="bold">{ann.title}</Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {ann.message}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Typography variant="caption" sx={{ px: 1, py: 0.5, borderRadius: 1, bgcolor: ann.username ? '#E3F2FD' : '#F3E5F5', color: ann.username ? '#1976D2' : '#7B1FA2', fontWeight: 'bold' }}>
                                  {ann.username || 'GLOBAL'}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                {ann.is_read ? (
                                  <Typography variant="caption" color="text.disabled">Read</Typography>
                                ) : (
                                  <Typography variant="caption" color="success.main" fontWeight="bold">Pending</Typography>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                          {announcements.length === 0 && (
                            <TableRow>
                              <TableCell colSpan={4} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                                No announcements sent yet.
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* Tab 4: Gym Timings */}
            {activeTab === 4 && (
              <Box>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                  <Box>
                    <Typography variant="h5" fontWeight="bold">Gym Operations Hours</Typography>
                    <Typography variant="body2" color="text.secondary">Manage the official open and close times for the gym.</Typography>
                  </Box>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<RefreshIcon />}
                    onClick={fetchGymTimings}
                    sx={{ borderRadius: 2, fontWeight: 'bold' }}
                  >
                    Refresh Timings
                  </Button>
                </Box>
                <TableContainer component={Paper} sx={{ borderRadius: 4, overflow: 'hidden' }}>
                  <Table>
                    <TableHead sx={{ bgcolor: '#f8f9fa' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: "bold" }}>Day</TableCell>
                        <TableCell sx={{ fontWeight: "bold" }}>Hours</TableCell>
                        <TableCell sx={{ fontWeight: "bold" }}>Status</TableCell>
                        <TableCell sx={{ fontWeight: "bold" }} align="right">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {gymTimings.map(t => (
                        <TableRow key={t.id} hover>
                          <TableCell sx={{ fontWeight: "bold" }}>{t.day}</TableCell>
                          <TableCell>
                            {t.is_closed ? "-" : `${t.open_time?.substring(0, 5)} - ${t.close_time?.substring(0, 5)}`}
                          </TableCell>
                          <TableCell>
                            <Typography variant="caption" sx={{ px: 1, py: 0.5, borderRadius: 1, bgcolor: t.is_closed ? '#FFEBEE' : '#E8F5E9', color: t.is_closed ? '#C62828' : '#2E7D32', fontWeight: 'bold' }}>
                              {t.is_closed ? "CLOSED" : "OPEN"}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<EditIcon />}
                              onClick={() => {
                                setEditingTiming(t);
                                setTimingForm({
                                  open_time: t.open_time || "06:00:00",
                                  close_time: t.close_time || "22:00:00",
                                  is_closed: t.is_closed
                                });
                                setOpenTimingDialog(true);
                              }}
                              sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 'bold' }}
                            >
                              Edit Timing
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      {gymTimings.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={4} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                            <Typography variant="body2">No gym timings found. Click "Refresh" if this is an error.</Typography>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            )}
          </>
        )}
      </Box>

      {/* Program Dialog */}
      <Dialog open={openProgramDialog} onClose={() => setOpenProgramDialog(false)} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: 4 } }}>
        <DialogTitle sx={{ fontWeight: "bold", borderBottom: '1px solid #eee' }}>{editingProgram ? "Edit Program" : "Add New Program"}</DialogTitle>
        <form onSubmit={handleProgramSubmit}>
          <DialogContent sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <TextField label="Title" fullWidth required value={programForm.title} onChange={e => setProgramForm({ ...programForm, title: e.target.value })} />
              <TextField label="Price (₹)" type="number" fullWidth required value={programForm.price} onChange={e => setProgramForm({ ...programForm, price: e.target.value })} />
              <TextField label="Duration (Optional)" placeholder="e.g. 3 Months" fullWidth value={programForm.duration} onChange={e => setProgramForm({ ...programForm, duration: e.target.value })} />
              <TextField label="Level" placeholder="e.g. Intermediate" fullWidth required value={programForm.level} onChange={e => setProgramForm({ ...programForm, level: e.target.value })} />
              <TextField label="Short Description" multiline rows={2} fullWidth required value={programForm.description} onChange={e => setProgramForm({ ...programForm, description: e.target.value })} />
              <TextField label="Full Details" multiline rows={4} fullWidth required value={programForm.details} onChange={e => setProgramForm({ ...programForm, details: e.target.value })} />
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3, bgcolor: '#fcfcfc' }}>
            <Button onClick={() => setOpenProgramDialog(false)} sx={{ fontWeight: 'bold' }}>Cancel</Button>
            <Button type="submit" variant="contained" sx={{ borderRadius: 2, fontWeight: 'bold', px: 4 }}>Save Program</Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Class Dialog */}
      <Dialog open={openClassDialog} onClose={() => setOpenClassDialog(false)} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: 4 } }}>
        <DialogTitle sx={{ fontWeight: "bold", borderBottom: '1px solid #eee' }}>{editingClass ? "Edit Class" : "Add New Class"}</DialogTitle>
        <form onSubmit={handleClassSubmit}>
          <DialogContent sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <TextField label="Class Name" fullWidth required value={classForm.name} onChange={e => setClassForm({ ...classForm, name: e.target.value })} />
              <FormControl fullWidth>
                <InputLabel>Class Type/Category</InputLabel>
                <Select
                  label="Class Type/Category"
                  value={classForm.class_type}
                  onChange={e => setClassForm({ ...classForm, class_type: e.target.value })}
                >
                  <MenuItem value="hiit">HIIT (Legacy)</MenuItem>
                  <MenuItem value="zumba">Zumba (Legacy)</MenuItem>
                  <MenuItem value="pilates">Pilates (Legacy)</MenuItem>
                  <MenuItem value="boxing">Boxing (Legacy)</MenuItem>
                  <Divider />
                  {programs.map(p => (
                    <MenuItem key={p.id} value={p.title.toLowerCase().replace(/\s+/g, '_')}>{p.title}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField label="Time" placeholder="e.g. 09:00 AM - 10:00 AM" fullWidth required value={classForm.time} onChange={e => setClassForm({ ...classForm, time: e.target.value })} />
              <TextField label="Days" placeholder="e.g. Mon, Wed, Fri" fullWidth required value={classForm.days} onChange={e => setClassForm({ ...classForm, days: e.target.value })} />
              <TextField label="Capacity" type="number" fullWidth required value={classForm.capacity} onChange={e => setClassForm({ ...classForm, capacity: e.target.value })} />
              <Box display="flex" alignItems="center" gap={2}>
                <TextField label="Price (₹)" type="number" sx={{ flexGrow: 1 }} required value={classForm.price} onChange={e => setClassForm({ ...classForm, price: e.target.value })} />
                <FormControl sx={{ minWidth: 120 }}>
                  <InputLabel>Premium?</InputLabel>
                  <Select value={classForm.is_premium} label="Premium?" onChange={e => setClassForm({ ...classForm, is_premium: e.target.value })}>
                    <MenuItem value={true}>Yes</MenuItem>
                    <MenuItem value={false}>No</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <Divider sx={{ my: 1 }}>Recurring Schedule</Divider>
              <Box display="flex" alignItems="center" gap={2}>
                <FormControl sx={{ minWidth: 120 }}>
                  <InputLabel>Recurring?</InputLabel>
                  <Select value={classForm.is_recurring} label="Recurring?" onChange={e => setClassForm({ ...classForm, is_recurring: e.target.value })}>
                    <MenuItem value={true}>Yes</MenuItem>
                    <MenuItem value={false}>No</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  label="Start Time"
                  type="time"
                  sx={{ flexGrow: 1 }}
                  InputLabelProps={{ shrink: true }}
                  value={classForm.start_time?.substring(0, 5)}
                  onChange={e => setClassForm({ ...classForm, start_time: e.target.value + ":00" })}
                />
              </Box>
              <Box display="flex" alignItems="center" gap={2}>
                <TextField
                  label="Start Date"
                  type="date"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  value={classForm.start_date || ""}
                  onChange={e => setClassForm({ ...classForm, start_date: e.target.value })}
                />
                <TextField
                  label="End Date"
                  type="date"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  value={classForm.end_date || ""}
                  onChange={e => setClassForm({ ...classForm, end_date: e.target.value })}
                />
              </Box>

              <FormControl fullWidth>
                <InputLabel>Assign Instructor (Staff Member)</InputLabel>
                <Select
                  label="Assign Instructor (Staff Member)"
                  value={classForm.instructor_user || ""}
                  onChange={e => setClassForm({ ...classForm, instructor_user: e.target.value })}
                >
                  <MenuItem value=""><em>None (Open Assignment)</em></MenuItem>
                  {users.filter(u => u.role === "STAFF").map(staff => {
                    const isAssignedElsewhere = gymClasses.find(gc => gc.instructor_user === staff.id && gc.id !== editingClass?.id);
                    return (
                      <MenuItem key={staff.id} value={staff.id}>
                        {staff.username} - {staff.specialization || "Generalist"}
                        {isAssignedElsewhere && ` (Assigned to: ${isAssignedElsewhere.name})`}
                      </MenuItem>
                    );
                  })}
                </Select>
                {editingClass && (
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, ml: 1 }}>
                    * Changing instructor here will update their profile specialization.
                  </Typography>
                )}
              </FormControl>
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3, bgcolor: '#fcfcfc' }}>
            <Button onClick={() => setOpenClassDialog(false)} sx={{ fontWeight: 'bold' }}>Cancel</Button>
            <Button type="submit" variant="contained" color="secondary" sx={{ borderRadius: 2, fontWeight: 'bold', px: 4 }}>Save Class</Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Specialization Dialog (For Role Conversion) */}
      <Dialog
        open={openSpecializationDialog}
        onClose={() => setOpenSpecializationDialog(false)}
        PaperProps={{ sx: { borderRadius: 4, p: 1, minWidth: 450 } }}
      >
        <DialogTitle sx={{ fontWeight: 'bold', color: 'primary.main' }}>
          Manage Staff Specialization
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" mb={3}>
            Define areas of expertise for <strong>{users.find(u => u.id === selectedUser?.id)?.username}</strong>.
            <br />
            <em style={{ fontSize: '0.8rem' }}>* Assigning a specific class here will automatically update the instructor's profile and ensure they are assigned to that session.</em>
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Program Specialization (Required)</InputLabel>
              <Select
                value={tempSpecializations.program}
                label="Program Specialization (Required)"
                onChange={(e) => setTempSpecializations(prev => ({ ...prev, program: e.target.value }))}
                sx={{ borderRadius: 2 }}
              >
                {programs.map(p => (
                  <MenuItem key={p.id} value={p.title}>{p.title}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Teaching expertise (Specific Class)</InputLabel>
              <Select
                value={tempSpecializations.class}
                label="Teaching expertise (Specific Class)"
                onChange={(e) => setTempSpecializations(prev => ({ ...prev, class: e.target.value }))}
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value=""><em>None</em></MenuItem>
                {gymClasses.map(c => (
                  <MenuItem key={c.id} value={c.id.toString()}>
                    {c.name} ({c.time}) - {c.days}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setOpenSpecializationDialog(false)} sx={{ fontWeight: 'bold' }}>Cancel</Button>
          <Button
            onClick={confirmRoleChange}
            variant="contained"
            sx={{ fontWeight: 'bold', borderRadius: 2, px: 3 }}
          >
            Save Specialization
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: "100%", borderRadius: 2, fontWeight: "bold" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Timing Dialog */}
      <Dialog open={openTimingDialog} onClose={() => setOpenTimingDialog(false)} fullWidth maxWidth="xs" PaperProps={{ sx: { borderRadius: 4 } }}>
        <DialogTitle sx={{ fontWeight: "bold", borderBottom: '1px solid #eee' }}>Edit Hours for {editingTiming?.day}</DialogTitle>
        <form onSubmit={handleTimingSubmit}>
          <DialogContent sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  label="Status"
                  value={timingForm.is_closed}
                  onChange={e => setTimingForm({ ...timingForm, is_closed: e.target.value })}
                >
                  <MenuItem value={false}>Open</MenuItem>
                  <MenuItem value={true}>Closed</MenuItem>
                </Select>
              </FormControl>

              {!timingForm.is_closed && (
                <>
                  <TextField
                    label="Open Time"
                    type="time"
                    fullWidth
                    required
                    InputLabelProps={{ shrink: true }}
                    value={timingForm.open_time?.substring(0, 5)}
                    onChange={e => setTimingForm({ ...timingForm, open_time: e.target.value })}
                  />
                  <TextField
                    label="Close Time"
                    type="time"
                    fullWidth
                    required
                    InputLabelProps={{ shrink: true }}
                    value={timingForm.close_time?.substring(0, 5)}
                    onChange={e => setTimingForm({ ...timingForm, close_time: e.target.value })}
                  />
                </>
              )}
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3, bgcolor: '#fcfcfc' }}>
            <Button onClick={() => setOpenTimingDialog(false)} sx={{ fontWeight: 'bold' }}>Cancel</Button>
            <Button type="submit" variant="contained" sx={{ borderRadius: 2, fontWeight: 'bold', px: 4 }}>Save Timing</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box >
  );
};

export default AdminDashboard;
