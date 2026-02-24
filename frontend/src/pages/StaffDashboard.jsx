import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
  Chip,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  ToggleButton,
  ToggleButtonGroup,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Autocomplete,
  createFilterOptions,
  Snackbar,
  Tabs,
  Tab,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import { Html5QrcodeScanner } from "html5-qrcode";
import QrCodeScannerIcon from "@mui/icons-material/QrCodeScanner";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import PeopleIcon from "@mui/icons-material/People";
import EventIcon from "@mui/icons-material/Event";
import AssignmentIcon from "@mui/icons-material/Assignment";
import SaveIcon from "@mui/icons-material/Save";
import ContentPasteIcon from "@mui/icons-material/ContentPaste";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import CampaignIcon from "@mui/icons-material/Campaign";
import RestaurantIcon from "@mui/icons-material/Restaurant";

const filter = createFilterOptions();

const FOOD_DATABASE = [
  // Proteins
  { label: "Whole Eggs", category: "Proteins" },
  { label: "Egg Whites", category: "Proteins" },
  { label: "Chicken Breast", category: "Proteins" },
  { label: "Lean Beef", category: "Proteins" },
  { label: "Salmon", category: "Proteins" },
  { label: "Tuna (Canned)", category: "Proteins" },
  { label: "Turkey Breast", category: "Proteins" },
  { label: "Tofu", category: "Proteins" },
  { label: "Paneer", category: "Proteins" },
  { label: "Whey Protein", category: "Proteins" },
  { label: "Greek Yogurt", category: "Proteins" },
  { label: "Soya Chunks", category: "Proteins" },

  // Carbs
  { label: "Oats", category: "Carbs" },
  { label: "White Rice", category: "Carbs" },
  { label: "Brown Rice", category: "Carbs" },
  { label: "Quinoa", category: "Carbs" },
  { label: "Sweet Potato", category: "Carbs" },
  { label: "Potato", category: "Carbs" },
  { label: "Whole Wheat Bread", category: "Carbs" },
  { label: "Banana", category: "Fruits" },
  { label: "Apple", category: "Fruits" },
  { label: "Blueberries", category: "Fruits" },
  { label: "Mixed Berries", category: "Fruits" },

  // Fats
  { label: "Avocado", category: "Fats" },
  { label: "Almonds", category: "Fats" },
  { label: "Walnuts", category: "Fats" },
  { label: "Peanut Butter", category: "Fats" },
  { label: "Olive Oil", category: "Fats" },
  { label: "Chia Seeds", category: "Fats" },
  { label: "Flax Seeds", category: "Fats" },

  // Vegetables
  { label: "Broccoli", category: "Vegetables" },
  { label: "Spinach", category: "Vegetables" },
  { label: "Asparagus", category: "Vegetables" },
  { label: "Carrots", category: "Vegetables" },
  { label: "Cucumber", category: "Vegetables" },
  { label: "Bell Peppers", category: "Vegetables" },
  { label: "Mixed Greens", category: "Vegetables" },
];
import config from "../config";

const StaffDashboard = () => {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [allSessions, setAllSessions] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState(0); // 0: Overview, 1: Attendance Report
  const token = localStorage.getItem("token");

  // Attendance Report State
  const [attendanceReport, setAttendanceReport] = useState([]);
  const [attendanceSearch, setAttendanceSearch] = useState("");
  const [isAttendanceLoading, setIsAttendanceLoading] = useState(false);
  const [selectedStudentForHistory, setSelectedStudentForHistory] = useState(null);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  // Individual Personal Plan State
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [personalDay, setPersonalDay] = useState(1);
  const [personalDiet, setPersonalDiet] = useState("");
  const [isSavingPersonal, setIsSavingPersonal] = useState(false);
  const [personalSaveSuccess, setPersonalSaveSuccess] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Structured Diet State
  const [dietPlan, setDietPlan] = useState({
    Breakfast: [{ food: null, quantity: "" }],
    Lunch: [{ food: null, quantity: "" }],
    "Evening Snack": [{ food: null, quantity: "" }],
    Dinner: [{ food: null, quantity: "" }],
  });
  const [newMealName, setNewMealName] = useState("");

  // QR Scanner State
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scanResult, setScanResult] = useState({ message: "", type: "" });
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [selectedClassForAttendance, setSelectedClassForAttendance] = useState(null);
  const [classBookings, setClassBookings] = useState([]);
  const [isBookingsLoading, setIsBookingsLoading] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  // New Session-based Attendance State
  const [selectedSession, setSelectedSession] = useState("");
  const [sessionAttendance, setSessionAttendance] = useState([]);
  const [isSessionLoading, setIsSessionLoading] = useState(false);
  const [isAttendanceSaving, setIsAttendanceSaving] = useState(false);

  // Session Management & Broadcast State
  const [isEditSessionModalOpen, setIsEditSessionModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [isBroadcastModalOpen, setIsBroadcastModalOpen] = useState(false);
  const [broadcastTarget, setBroadcastTarget] = useState(null); // { type: 'session' | 'class', id: string, name: string }
  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [isSessionSaving, setIsSessionSaving] = useState(false);

  const [stats, setStats] = useState({ active_students: 0, today_sessions: 0, waitlist_count: 0 });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Auto-select first session of the specialized class
  useEffect(() => {
    if (profile?.class_specialization && allSessions.length > 0 && !selectedSession) {
      const specialization = profile.class_specialization.toLowerCase();
      const defaultSession = allSessions.find(
        (s) => s.gym_class_type?.toLowerCase() === specialization ||
          s.gym_class_name?.toLowerCase().includes(specialization)
      );
      if (defaultSession) {
        setSelectedSession(defaultSession.id);
        fetchSessionAttendance(defaultSession.id);

        // Also set class context for initial load
        if (classes.length > 0) {
          const cls = classes.find(c => c.id === defaultSession.gym_class);
          if (cls) setSelectedClassForAttendance(cls);
        }
      }
    }
  }, [profile, allSessions, selectedSession, classes]);

  useEffect(() => {
    if (activeTab === 1) {
      fetchAttendanceReport();
    }
  }, [activeTab]);

  const fetchAttendanceReport = async () => {
    setIsAttendanceLoading(true);
    try {
      const res = await fetch(`${config.API_URL}/staff/attendance-report/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setAttendanceReport(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setIsAttendanceLoading(false);
    }
  };

  const fetchDashboardData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };

      // 🚀 Consolidated Multi-Fetch (Phase 2 Optimization)
      const dashRes = await fetch(`${config.API_URL}/staff/dashboard/`, { headers });
      if (!dashRes.ok) throw new Error("Consolidated fetch failed");
      const dashData = await dashRes.json();

      setStats(dashData.stats);
      setAllSessions(dashData.today_sessions);
      setAttendanceReport(dashData.recent_attendance);

      // Fetch dependencies
      const profileRes = await fetch(`${config.API_URL}/profile/`, { headers });
      if (profileRes.ok) setProfile(await profileRes.json());

      const studentRes = await fetch(`${config.API_URL}/staff/students/`, { headers });
      if (studentRes.ok) setStudents(await studentRes.json());

      const classRes = await fetch(`${config.API_URL}/staff/classes/`, { headers });
      if (classRes.ok) setClasses(await classRes.json());

    } catch (err) {
      console.error(err);
      setError("Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  const fetchClassBookings = async (classId) => {
    setIsBookingsLoading(true);
    try {
      const res = await fetch(`${config.API_URL}/staff/classes/${classId}/bookings/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setClassBookings(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setIsBookingsLoading(false);
    }
  };

  const fetchSessionAttendance = async (sessionId) => {
    setIsSessionLoading(true);
    try {
      const res = await fetch(`${config.API_URL}/sessions/${sessionId}/attendance/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setSessionAttendance(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setIsSessionLoading(false);
    }
  };

  const handleUpdateSessionAttendance = (userId, status) => {
    setSessionAttendance(prev => prev.map(a => a.user === userId ? { ...a, status } : a));
  };

  const handleEditSession = (session) => {
    setEditingSession({ ...session });
    setIsEditSessionModalOpen(true);
  };

  const handleSaveSession = async () => {
    if (!editingSession) return;
    setIsSessionSaving(true);
    try {
      const res = await fetch(`${config.API_URL}/sessions/${editingSession.id}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          date: editingSession.date,
          start_time: editingSession.start_time,
          end_time: editingSession.end_time,
          is_cancelled: editingSession.is_cancelled
        }),
      });
      if (res.ok) {
        setScanResult({ message: "Session updated successfully!", type: "success" });
        setSnackbarOpen(true);
        setIsEditSessionModalOpen(false);
        fetchDashboardData();
      } else {
        throw new Error("Failed to update session");
      }
    } catch (err) {
      console.error(err);
      setScanResult({ message: "Failed to update session", type: "error" });
      setSnackbarOpen(true);
    } finally {
      setIsSessionSaving(false);
    }
  };

  const handleOpenBroadcast = (type, item) => {
    setBroadcastTarget({
      type,
      id: item.id, // Current item ID (Class ID or Session ID)
      name: type === 'class' ? item.name : item.gym_class_name
    });
    setBroadcastTitle(`Update for ${type === 'class' ? item.name : item.gym_class_name}`);
    setBroadcastMessage("");
    setIsBroadcastModalOpen(true);
  };

  const handleSendBroadcast = async () => {
    if (!broadcastTarget || !broadcastTitle || !broadcastMessage) return;
    setIsBroadcasting(true);
    try {
      const body = {
        title: broadcastTitle,
        message: broadcastMessage,
        [broadcastTarget.type === 'class' ? 'class_id' : 'session_id']: broadcastTarget.id
      };

      const res = await fetch(`${config.API_URL}/notifications/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        setScanResult({ message: `Broadcast sent to ${broadcastTarget.type === 'class' ? 'all enrolled students' : 'session participants'}!`, type: "success" });
        setSnackbarOpen(true);
        setIsBroadcastModalOpen(false);
      } else {
        throw new Error("Failed to send broadcast");
      }
    } catch (err) {
      console.error(err);
      setScanResult({ message: "Failed to send broadcast", type: "error" });
      setSnackbarOpen(true);
    } finally {
      setIsBroadcasting(false);
    }
  };

  const handleSaveSessionAttendance = async () => {
    if (!selectedSession) return;
    setIsAttendanceSaving(true);
    try {
      const res = await fetch(`${config.API_URL}/sessions/${selectedSession}/attendance/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          attendances: sessionAttendance.map(a => ({ user_id: a.user, status: a.status }))
        }),
      });
      if (res.ok) {
        setSnackbarOpen(true);
        setScanResult({ message: "Attendance saved successfully!", type: "success" });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAttendanceSaving(false);
    }
  };

  const handleUpdateBookingStatus = async (bookingId, status) => {
    try {
      const res = await fetch(`${config.API_URL}/staff/bookings/${bookingId}/status/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const updatedBooking = await res.json();
        setClassBookings(prev => prev.map(b => b.id === bookingId ? updatedBooking : b));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchPersonalPlan = async (studentId, day) => {
    try {
      const res = await fetch(`${config.API_URL}/personal-plans/?student_id=${studentId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        const dayContent = data.find(c => c.day_number === day);
        const rawDiet = dayContent?.diet_details || "";
        setPersonalDiet(rawDiet);
        try {
          if (rawDiet.startsWith("{") && rawDiet.endsWith("}")) {
            setDietPlan(JSON.parse(rawDiet));
          } else {
            setDietPlan({
              Breakfast: [{ food: null, quantity: "" }],
              Lunch: [{ food: null, quantity: "" }],
              "Evening Snack": [{ food: null, quantity: "" }],
              Dinner: [{ food: null, quantity: "" }],
            });
          }
        } catch (e) {
          console.error("Failed to parse diet plan", e);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSavePersonalPlan = async () => {
    if (!selectedStudent) return;
    setIsSavingPersonal(true);
    setPersonalSaveSuccess(false);
    try {
      // Prioritize structured diet plan if it has entries
      const hasEntries = Object.values(dietPlan).some(meal => meal.some(item => item.food));
      const dietToSave = hasEntries ? JSON.stringify(dietPlan) : personalDiet;

      const res = await fetch(`${config.API_URL}/personal-plans/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          user: selectedStudent.user,
          day_number: personalDay,
          workout_details: "N/A", // Workout plans removed per user request
          diet_details: dietToSave,
        }),
      });
      if (res.ok) {
        setPersonalSaveSuccess(true);
        setTimeout(() => setPersonalSaveSuccess(false), 3000);
      } else {
        setError("Failed to save personal plan.");
      }
    } catch (err) {
      setError("Error connecting to server.");
    } finally {
      setIsSavingPersonal(false);
    }
  };

  const openPersonalPlanEditor = (student) => {
    setSelectedStudent(student);
    setPersonalDay(1);
    setIsDialogOpen(true);
    fetchPersonalPlan(student.user, 1);
  };

  const addDietItem = (mealType) => {
    setDietPlan({
      ...dietPlan,
      [mealType]: [...dietPlan[mealType], { food: null, quantity: "" }]
    });
  };

  const removeDietItem = (mealType, index) => {
    const newItems = [...dietPlan[mealType]];
    newItems.splice(index, 1);
    setDietPlan({ ...dietPlan, [mealType]: newItems });
  };

  const updateDietItem = (mealType, index, field, value) => {
    const newItems = [...dietPlan[mealType]];
    newItems[index][field] = value;
    setDietPlan({ ...dietPlan, [mealType]: newItems });
  };

  const addNewMealSection = () => {
    if (!newMealName.trim()) return;
    if (dietPlan[newMealName.trim()]) {
      alert("This meal section already exists.");
      return;
    }
    setDietPlan({
      ...dietPlan,
      [newMealName.trim()]: [{ food: null, quantity: "" }]
    });
    setNewMealName("");
  };

  const removeMealSection = (mealType) => {
    const newDiet = { ...dietPlan };
    delete newDiet[mealType];
    setDietPlan(newDiet);
  };


  const handleScanSuccess = async (decodedText, scanner) => {
    // Stop scanning once success
    scanner.clear();
    setIsScannerOpen(false);

    try {
      const res = await fetch(`${config.API_URL}/staff/checkin/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ token: decodedText }),
      });

      const data = await res.json();
      if (res.ok) {
        setScanResult({
          message: data.message,
          type: "success",
          username: data.username,
          program: data.program,
          is_class: data.is_class,
          profile_picture: data.profile_picture
        });
        fetchDashboardData(); // Refresh stats
        fetchAttendanceReport(); // Refresh logs
      } else {
        setScanResult({ message: data.error || "Check-in failed", type: "error" });
      }
    } catch (err) {
      setScanResult({ message: "Network error during check-in", type: "error" });
    } finally {
      setSnackbarOpen(true);
    }
  };

  useEffect(() => {
    let scanner = null;
    let timeoutId = null;

    if (isScannerOpen) {
      // Use a small delay to ensure Dialog transition is complete and DOM is ready
      timeoutId = setTimeout(() => {
        try {
          const readerElement = document.getElementById("reader");
          if (!readerElement) {
            console.error("Scanner container 'reader' not found in DOM");
            return;
          }

          scanner = new Html5QrcodeScanner("reader", {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0,
          });

          scanner.render(
            (decodedText) => handleScanSuccess(decodedText, scanner),
            (err) => {
              // This callback is called for every frame where no QR is found.
              // We don't want to spam the log, but we can catch fatal errors if needed.
              if (err && err.includes("NotFoundException")) return;
              // console.debug("QR Scan searching...", err);
            }
          );
        } catch (err) {
          console.error("Failed to initialize QR scanner:", err);
          setScanResult({
            message: "Camera initialization failed. Please check permissions.",
            type: "error"
          });
          setSnackbarOpen(true);
        }
      }, 500);
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (scanner) {
        scanner.clear().catch(err => console.error("Failed to clear scanner", err));
      }
    };
  }, [isScannerOpen]);

  return (
    <Box sx={{ p: 4, minHeight: "100vh", bgcolor: "#f4f6f8" }}>
      {/* Header */}
      <Paper
        elevation={0}
        sx={{
          p: 5,
          mb: 4,
          borderRadius: 4,
          background: "linear-gradient(135deg, #1a237e 0%, #1976d2 50%, #42a5f5 100%)",
          color: "white",
          boxShadow: "0 10px 30px rgba(25, 118, 210, 0.2)",
          position: "relative",
          overflow: "hidden",
          "&::after": {
            content: '""',
            position: "absolute",
            top: -50,
            right: -50,
            width: 200,
            height: 200,
            borderRadius: "50%",
            background: "rgba(255, 255, 255, 0.1)",
          }
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Typography variant="h3" fontWeight="800" sx={{ letterSpacing: "-0.5px", mb: 1 }}>
            Staff Dashboard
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
        {profile && (
          <Box display="flex" gap={1.5} mt={2} mb={2}>
            <Chip
              label={`Program: ${profile.specialization || "None"}`}
              sx={{
                bgcolor: "rgba(255,255,255,0.15)",
                color: "white",
                fontWeight: "600",
                backdropFilter: "blur(4px)",
                border: "1px solid rgba(255,255,255,0.3)"
              }}
            />
            <Chip
              label={`Class: ${classes.find(c => c.id.toString() === profile.class_specialization?.toString())?.name ||
                profile.class_specialization ||
                "None"
                }`}
              sx={{
                bgcolor: "rgba(255,255,255,0.15)",
                color: "white",
                fontWeight: "600",
                backdropFilter: "blur(4px)",
                border: "1px solid rgba(255,255,255,0.3)"
              }}
            />
          </Box>
        )}
        <Typography variant="h6" sx={{ mt: 1, opacity: 0.85, maxWidth: "600px", fontWeight: "400" }}>
          Seamlessly manage your assigned students, track attendance, and curate personalized health plans.
        </Typography>

        <Box sx={{ mt: 3 }}>
          <Button
            variant="contained"
            color="success"
            size="large"
            startIcon={<QrCodeScannerIcon />}
            onClick={() => setIsScannerOpen(true)}
            sx={{
              px: 4,
              py: 1.5,
              borderRadius: 3,
              fontWeight: '800',
              bgcolor: 'white',
              color: '#1a237e',
              border: '2px solid rgba(255,255,255,0.3)',
              "&:hover": {
                bgcolor: 'rgba(255,255,255,0.9)',
                transform: 'scale(1.02)'
              }
            }}
          >
            SCAN MEMBER QR
          </Button>
        </Box>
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
        <Tab icon={<PeopleIcon />} iconPosition="start" label="Dashboard Overview" />
        <Tab icon={<AssignmentIcon />} iconPosition="start" label="Attendance Report" />
        <Tab icon={<EventIcon />} iconPosition="start" label="Manage Special Classes" />
      </Tabs>

      {activeTab === 0 ? (
        <>
          {/* Stats Cards */}
          <Grid container spacing={3} mb={6}>
            <Grid item xs={12} md={6}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 4,
                  transition: "all 0.3s ease",
                  border: "1px solid #e0e6ed",
                  "&:hover": {
                    transform: "translateY(-5px)",
                    boxShadow: "0 12px 20px rgba(0,0,0,0.08)",
                    borderColor: "#1976d2"
                  }
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Box sx={{ p: 1.5, bgcolor: "#e3f2fd", borderRadius: 3 }}>
                      <PeopleIcon color="primary" sx={{ fontSize: 32 }} />
                    </Box>
                    <Box>
                      <Typography variant="subtitle2" color="text.secondary" fontWeight="600">
                        MY STUDENTS
                      </Typography>
                      <Typography variant="h4" color="primary" fontWeight="800">
                        {students.length}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 4,
                  transition: "all 0.3s ease",
                  border: "1px solid #e0e6ed",
                  "&:hover": {
                    transform: "translateY(-5px)",
                    boxShadow: "0 12px 20px rgba(0,0,0,0.08)",
                    borderColor: "#2e7d32"
                  }
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Box sx={{ p: 1.5, bgcolor: "#e8f5e9", borderRadius: 3 }}>
                      <EventIcon color="success" sx={{ fontSize: 32 }} />
                    </Box>
                    <Box>
                      <Typography variant="subtitle2" color="text.secondary" fontWeight="600">
                        PRESENT TODAY
                      </Typography>
                      <Typography variant="h4" color="success.main" fontWeight="800">
                        {students.filter(s => s.is_present_today).length}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

          </Grid>


          {/* Students List Section */}
          <Typography variant="h5" fontWeight="800" mb={3} sx={{ letterSpacing: "-0.5px" }}>
            Assigned Students
          </Typography>

          {
            loading ? (
              <Box display="flex" justifyContent="center" py={8}>
                <CircularProgress thickness={5} size={60} />
              </Box>
            ) : error ? (
              <Alert severity="error" sx={{ borderRadius: 3 }}>{error}</Alert>
            ) : students.length === 0 ? (
              <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 4, border: "1px dashed #ced4da", bgcolor: "transparent" }}>
                <Typography color="text.secondary" variant="h6">No students assigned to you yet.</Typography>
              </Paper>
            ) : (
              <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 4, border: "1px solid #e0e6ed", overflow: "hidden" }}>
                <Table>
                  <TableHead sx={{ bgcolor: "#f8f9fa", borderBottom: "2px solid #eee" }}>
                    <TableRow>
                      <TableCell><Typography variant="subtitle2" fontWeight="700">STUDENT NAME</Typography></TableCell>
                      <TableCell><Typography variant="subtitle2" fontWeight="700">AGE</Typography></TableCell>
                      <TableCell><Typography variant="subtitle2" fontWeight="700">GENDER</Typography></TableCell>
                      <TableCell><Typography variant="subtitle2" fontWeight="700">USERNAME</Typography></TableCell>
                      <TableCell><Typography variant="subtitle2" fontWeight="700">PROGRAM</Typography></TableCell>
                      <TableCell><Typography variant="subtitle2" fontWeight="700">BMI</Typography></TableCell>
                      <TableCell><Typography variant="subtitle2" fontWeight="700">STATUS</Typography></TableCell>
                      <TableCell><Typography variant="subtitle2" fontWeight="700">HEALTH CONDITION</Typography></TableCell>
                      <TableCell align="center"><Typography variant="subtitle2" fontWeight="700">ACTION</Typography></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {students.map((student) => (
                      <TableRow key={student.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                        <TableCell>{student.name}</TableCell>
                        <TableCell>{student.age}</TableCell>
                        <TableCell>{student.gender}</TableCell>
                        <TableCell>
                          <Chip label={student.username || "N/A"} size="small" variant="outlined" />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                            {student.program_name}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {student.bmi ? (
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 'bold' }}>{student.bmi}</Typography>
                              <Typography variant="caption" sx={{
                                color: student.bmi < 18.5 ? '#ed6c02' : (student.bmi < 25 ? '#2e7d32' : '#d32f2f'),
                                fontWeight: '700',
                                fontSize: '10px'
                              }}>
                                {student.bmi < 18.5 ? "UNDERWEIGHT" : (student.bmi < 25 ? "NORMAL" : "OVERWEIGHT")}
                              </Typography>
                            </Box>
                          ) : (
                            <Typography variant="body2" color="text.secondary">--</Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={student.is_present_today ? "PRESENT TODAY" : "AWAY"}
                            color={student.is_present_today ? "success" : "default"}
                            size="small"
                            sx={{ fontWeight: 'bold' }}
                          />
                        </TableCell>
                        <TableCell>
                          {student.health_condition ? (
                            <Chip
                              label={student.health_condition}
                              color="error"
                              variant="outlined"
                              size="small"
                              sx={{ fontWeight: '500', maxWidth: '200px' }}
                            />
                          ) : (
                            <Typography variant="body2" color="text.secondary">None</Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outlined"
                            size="small"
                            onClick={() => openPersonalPlanEditor(student)}
                          >
                            Assign Plan
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )
          }

        </>
      ) : activeTab === 1 ? (
        <Box>
          {/* Attendance Analytics/Summary */}
          <Grid container spacing={3} mb={4}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3, borderRadius: 4, bgcolor: '#E3F2FD', border: '1px solid #BBDEFB' }}>
                <Typography variant="subtitle2" color="primary" fontWeight="bold">TOTAL LOGS</Typography>
                <Typography variant="h4" fontWeight="800">{attendanceReport.length}</Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3, borderRadius: 4, bgcolor: '#E8F5E9', border: '1px solid #C8E6C9' }}>
                <Typography variant="subtitle2" color="success.main" fontWeight="bold">PRESENT TODAY</Typography>
                <Typography variant="h4" fontWeight="800">
                  {attendanceReport.filter(a => new Date(a.check_in_time).toDateString() === new Date().toDateString()).length}
                </Typography>
              </Paper>
            </Grid>
          </Grid>

          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Box>
              <Typography variant="h5" fontWeight="bold">Student Attendance History</Typography>
            </Box>
            <TextField
              size="small"
              placeholder="Search student by name or username..."
              value={attendanceSearch}
              onChange={(e) => setAttendanceSearch(e.target.value)}
              sx={{ minWidth: 300, bgcolor: 'white', borderRadius: 2 }}
              InputProps={{
                startAdornment: <PeopleIcon sx={{ color: 'text.secondary', mr: 1 }} />,
              }}
            />
          </Box>

          <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 4, border: "1px solid #e0e6ed", overflow: "hidden" }}>
            <Table>
              <TableHead sx={{ bgcolor: "#f8f9fa" }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>STUDENT NAME</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>USERNAME</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>PROGRAM</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }} align="right">ACTION</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center" py={10}>
                      <CircularProgress size={40} sx={{ my: 4 }} />
                    </TableCell>
                  </TableRow>
                ) : students.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center" py={10}>
                      <Typography color="text.secondary">No students assigned to you yet.</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  students
                    .filter(s =>
                      s.name.toLowerCase().includes(attendanceSearch.toLowerCase()) ||
                      (s.username && s.username.toLowerCase().includes(attendanceSearch.toLowerCase()))
                    )
                    .map((student) => (
                      <TableRow key={student.id} hover>
                        <TableCell sx={{ fontWeight: '600' }}>{student.name}</TableCell>
                        <TableCell>
                          <Chip label={student.username || "N/A"} size="small" variant="outlined" />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="primary" sx={{ fontWeight: 'bold' }}>
                            {student.program_name}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Button
                            variant="contained"
                            size="small"
                            startIcon={<AssignmentIcon />}
                            onClick={() => {
                              setSelectedStudentForHistory(student);
                              setIsHistoryModalOpen(true);
                            }}
                            sx={{ borderRadius: 2, fontWeight: '700' }}
                          >
                            View History
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      ) : (
        <Box>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
            <Typography variant="h5" fontWeight="800" sx={{ letterSpacing: "-0.5px" }}>
              Quick Session Attendance
            </Typography>
            {profile?.class_specialization && (
              <Chip
                label={`Specialization: ${classes.find(c => c.id.toString() === profile.class_specialization?.toString())?.name ||
                  profile.class_specialization
                  }`}
                color="primary"
                variant="outlined"
                sx={{ fontWeight: 'bold', borderRadius: 2 }}
              />
            )}
          </Box>
          <Typography variant="body2" color="text.secondary" mb={3}>
            Select a session to mark attendance for enrolled students.
          </Typography>
          <Paper elevation={0} sx={{ p: 4, borderRadius: 4, mb: 6, border: "1px solid #e0e6ed" }}>
            <Grid container spacing={4}>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Select Session (Class - Day - Date)</InputLabel>
                  <Select
                    value={selectedSession}
                    label="Select Session (Class - Day - Date)"
                    onChange={(e) => {
                      const sessionId = e.target.value;
                      setSelectedSession(sessionId);
                      fetchSessionAttendance(sessionId);

                      // Also set selectedClassForAttendance for context if needed
                      const session = allSessions.find(s => s.id === sessionId);
                      if (session) {
                        const cls = classes.find(c => c.id === session.gym_class);
                        if (cls) setSelectedClassForAttendance(cls);
                      }
                    }}
                    renderValue={(selected) => {
                      const session = allSessions.find(s => s.id === selected);
                      if (!session) return "Select Session";
                      return `${session.gym_class_name} - ${new Date(session.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}`;
                    }}
                    sx={{
                      height: 72,
                      fontSize: '1.2rem',
                      fontWeight: 'bold',
                      '& .MuiSelect-select': { py: 2.5 }
                    }}
                  >
                    {allSessions.length === 0 ? (
                      <MenuItem disabled value="">No sessions available</MenuItem>
                    ) : (
                      allSessions.map((s) => (
                        <MenuItem key={s.id} value={s.id}>
                          <Box display="flex" flexDirection="column" width="100%">
                            <Box display="flex" justifyContent="space-between" alignItems="center">
                              <Typography fontWeight="bold" sx={{ color: 'primary.main' }}>{s.gym_class_name}</Typography>
                              <Chip label={s.gym_class_type?.toUpperCase()} size="small" variant="outlined" sx={{ fontSize: '0.65rem', fontWeight: '800', height: 20 }} />
                            </Box>
                            <Box display="flex" justifyContent="space-between" alignItems="center" mt={0.5}>
                              <Typography variant="caption" sx={{ fontWeight: '700', color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <EventIcon sx={{ fontSize: 14 }} /> {s.gym_class_days} | {s.gym_class_time}
                              </Typography>
                              <Typography variant="body2" sx={{ fontWeight: '600', bgcolor: '#f0f4f8', px: 1, borderRadius: 1 }}>
                                {new Date(s.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} @ {s.start_time?.substring(0, 5)}
                              </Typography>
                            </Box>
                          </Box>
                        </MenuItem>
                      ))
                    )}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Student</TableCell>
                        <TableCell align="right">Attendance</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {sessionAttendance.map((row) => (
                        <TableRow key={row.user}>
                          <TableCell>{row.username}</TableCell>
                          <TableCell align="right">
                            <ToggleButtonGroup
                              size="small"
                              value={row.status}
                              exclusive
                              onChange={(e, val) => val && handleUpdateSessionAttendance(row.user, val)}
                            >
                              <ToggleButton value="present" sx={{ color: 'success.main', '&.Mui-selected': { bgcolor: 'success.light', color: 'success.dark' } }}>
                                Present
                              </ToggleButton>
                              <ToggleButton value="absent" sx={{ color: 'error.main', '&.Mui-selected': { bgcolor: 'error.light', color: 'error.dark' } }}>
                                Absent
                              </ToggleButton>
                            </ToggleButtonGroup>
                          </TableCell>
                        </TableRow>
                      ))}
                      {sessionAttendance.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={2} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                            {selectedSession ? "No students booked for this class." : "Select a class and session to view students."}
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Grid>

              <Grid item xs={12} display="flex" justifyContent="flex-end">
                <Button
                  variant="contained"
                  startIcon={isAttendanceSaving ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                  disabled={!selectedSession || isAttendanceSaving || sessionAttendance.length === 0}
                  onClick={handleSaveSessionAttendance}
                  sx={{ borderRadius: 2, px: 4 }}
                >
                  Save Attendance
                </Button>
              </Grid>
            </Grid>
          </Paper>

          <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
              <Box display="flex" alignItems="center" gap={2}>
                <Typography variant="h5" fontWeight="800">Session Schedule & Attendance</Typography>
                {profile?.class_specialization && (
                  <Button
                    variant="contained"
                    color="secondary"
                    size="small"
                    startIcon={<CampaignIcon />}
                    onClick={() => {
                      const cls = classes.find(c => c.id.toString() === profile.class_specialization?.toString());
                      if (cls) handleOpenBroadcast('class', cls);
                    }}
                    sx={{ borderRadius: 2, fontWeight: 'bold' }}
                  >
                    Broadcast to Class
                  </Button>
                )}
              </Box>
              <Button
                variant="outlined"
                startIcon={<EventIcon />}
                onClick={fetchDashboardData}
                size="small"
              >
                Refresh Schedule
              </Button>
            </Box>

            <Paper sx={{ borderRadius: 4, overflow: 'hidden', border: "1px solid #e0e6ed" }}>
              <TableContainer>
                <Table>
                  <TableHead sx={{ bgcolor: "#F8F9FA" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 'bold' }}>DATE</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>TIME</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>CLASS NAME</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>TYPE</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }} align="center">ACTION</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {allSessions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                          <Typography color="text.secondary">No sessions scheduled for your classes.</Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      allSessions.map((session) => (
                        <TableRow key={session.id} hover>
                          <TableCell sx={{ fontWeight: '600' }}>
                            {new Date(session.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                          </TableCell>
                          <TableCell>{session.start_time?.substring(0, 5)}</TableCell>
                          <TableCell sx={{ fontWeight: '700', color: 'primary.main' }}>
                            {session.gym_class_name}
                            <Box display="flex" gap={1} mt={0.5}>
                              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: '800' }}>
                                {session.gym_class_days}
                              </Typography>
                              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                | Inst: {session.instructor_name}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip label={session.gym_class_type?.toUpperCase()} size="small" variant="outlined" color="primary" sx={{ fontWeight: 'bold', fontSize: '10px' }} />
                          </TableCell>
                          <TableCell align="center">
                            <Box display="flex" justifyContent="center" gap={1}>
                              <Button
                                variant="contained"
                                size="small"
                                sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 'bold' }}
                                onClick={() => {
                                  setSelectedSession(session.id);
                                  fetchSessionAttendance(session.id);

                                  // Set class context for modal title
                                  const cls = classes.find(c => c.id === session.gym_class);
                                  if (cls) setSelectedClassForAttendance(cls);

                                  setIsBookingModalOpen(true);
                                }}
                              >
                                Attendance
                              </Button>
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => handleEditSession(session)}
                                title="Edit Schedule"
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                              <IconButton
                                size="small"
                                color="secondary"
                                onClick={() => handleOpenBroadcast('session', session)}
                                title="Announce to this Session"
                              >
                                <CampaignIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Box>
        </Box>
      )}

      {/* Booking Management Modal */}
      <Dialog
        open={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 4 } }}
      >
        <DialogTitle sx={{ fontWeight: '800', borderBottom: '1px solid #eee' }}>
          Attendance: {selectedClassForAttendance?.name}
        </DialogTitle>
        <DialogContent sx={{ minHeight: '400px', py: 3 }}>
          {isSessionLoading ? (
            <Box display="flex" justifyContent="center" py={10}>
              <CircularProgress size={50} />
            </Box>
          ) : sessionAttendance.length === 0 ? (
            <Box textAlign="center" py={10}>
              <Typography color="text.secondary">No students have booked this session yet.</Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>STUDENT</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }} align="center">STATUS</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }} align="center">ACTION</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sessionAttendance.map((attendance) => (
                    <TableRow key={attendance.id}>
                      <TableCell sx={{ fontWeight: '600' }}>{attendance.username}</TableCell>
                      <TableCell align="center">
                        <Chip
                          label={attendance.status.toUpperCase()}
                          size="small"
                          sx={{
                            fontWeight: '700',
                            bgcolor: attendance.status === 'attended' ? '#E8F5E9' : (attendance.status === 'absent' ? '#FFEBEE' : '#F5F5F5'),
                            color: attendance.status === 'attended' ? '#2e7d32' : (attendance.status === 'absent' ? '#d32f2f' : '#666')
                          }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <ToggleButtonGroup
                          value={attendance.status}
                          exclusive
                          onChange={(e, newStatus) => {
                            if (newStatus !== null) handleUpdateSessionAttendance(attendance.user, newStatus);
                          }}
                          size="small"
                        >
                          <ToggleButton value="attended" sx={{ color: 'success.main', '&.Mui-selected': { bgcolor: '#E8F5E9' } }}>
                            Present
                          </ToggleButton>
                          <ToggleButton value="absent" sx={{ color: 'error.main', '&.Mui-selected': { bgcolor: '#FFEBEE' } }}>
                            Absent
                          </ToggleButton>
                          <ToggleButton value="active">
                            Reset
                          </ToggleButton>
                        </ToggleButtonGroup>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, borderTop: '1px solid #eee' }}>
          <Button onClick={() => setIsBookingModalOpen(false)} variant="outlined">Cancel</Button>
          <Button
            onClick={handleSaveSessionAttendance}
            variant="contained"
            startIcon={<SaveIcon />}
            disabled={isAttendanceSaving}
            sx={{ borderRadius: 2, px: 3 }}
          >
            {isAttendanceSaving ? "Saving..." : "Save attendance"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Individual Personal Plan Dialog */}
      <Dialog
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        maxWidth="xl"
        fullWidth
        PaperProps={{
          sx: { minWidth: { xs: "900px", md: "1400px" } }
        }}
      >
        <DialogTitle sx={{ bgcolor: "#F5F5F5", borderBottom: "1px solid #DDD", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box>
            <span>Individual Plan: <strong>{selectedStudent?.name}</strong></span>
            {selectedStudent?.health_condition && (
              <Chip
                label={`Health: ${selectedStudent.health_condition}`}
                color="error"
                size="small"
                sx={{ ml: 2, fontWeight: 'bold' }}
              />
            )}
          </Box>
          <Chip label="v2.0 UI" size="small" color="secondary" sx={{ ml: 2 }} />
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <Box display="flex" alignItems="center" mb={3}>
            <Typography variant="body1" mr={2} fontWeight="bold">Select Day:</Typography>
            <ToggleButtonGroup
              color="primary"
              value={personalDay}
              exclusive
              onChange={(e, val) => {
                if (val) {
                  setPersonalDay(val);
                  fetchPersonalPlan(selectedStudent.user, val);
                }
              }}
              size="small"
            >
              {[1, 2, 3, 4, 5, 6, 7].map(day => (
                <ToggleButton key={day} value={day} sx={{ px: 3 }}>Day {day}</ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>

          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" display="flex" alignItems="center" gap={1} mb={2}>
              <RestaurantIcon color="success" fontSize="small" /> Structured Diet Plan
            </Typography>

            {Object.keys(dietPlan).map((mealType) => (
              <Box key={mealType} sx={{ mb: 3, p: 2, bgcolor: "#f9f9f9", borderRadius: 2, border: "1px solid #eee" }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Typography variant="subtitle1" fontWeight="bold" color="primary">
                    {mealType}
                  </Typography>
                  {/* Allow removing sections except core defaults if desired, or just all except if they have data */}
                  <IconButton size="small" color="error" onClick={() => removeMealSection(mealType)}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>

                {dietPlan[mealType].map((item, index) => (
                  <Box key={index} sx={{ display: "flex", gap: 2, alignItems: "flex-start", mb: 2 }}>
                    <Box sx={{ flexGrow: 1, minWidth: "600px" }}>
                      <Autocomplete
                        fullWidth
                        value={item.food}
                        onChange={(event, newValue) => {
                          if (typeof newValue === 'string') {
                            updateDietItem(mealType, index, 'food', newValue);
                          } else if (newValue && newValue.inputValue) {
                            updateDietItem(mealType, index, 'food', newValue.inputValue);
                          } else {
                            updateDietItem(mealType, index, 'food', newValue?.label || null);
                          }
                        }}
                        filterOptions={(options, params) => {
                          const filtered = filter(options, params);
                          const { inputValue } = params;
                          const isExisting = options.some((option) => inputValue === option.label);
                          if (inputValue !== '' && !isExisting) {
                            filtered.push({
                              inputValue,
                              label: `Add "${inputValue}"`,
                            });
                          }
                          return filtered;
                        }}
                        selectOnFocus
                        clearOnBlur
                        handleHomeEndKeys
                        options={FOOD_DATABASE}
                        getOptionLabel={(option) => {
                          if (typeof option === 'string') return option;
                          if (option.inputValue) return option.inputValue;
                          return option.label;
                        }}
                        renderOption={(props, option) => (
                          <li {...props} style={{ fontSize: '16px', padding: '10px' }}>
                            {option.label}
                          </li>
                        )}
                        freeSolo
                        ListboxProps={{
                          style: {
                            minWidth: '500px',
                          }
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Search or Add Food Item"
                            inputProps={{
                              ...params.inputProps,
                              style: { fontSize: '18px', padding: '12px' }
                            }}
                          />
                        )}
                      />
                    </Box>
                    <Box sx={{ width: "180px" }}>
                      <TextField
                        fullWidth
                        label="Quantity"
                        placeholder="e.g. 100g"
                        value={item.quantity}
                        onChange={(e) => updateDietItem(mealType, index, 'quantity', e.target.value)}
                        inputProps={{ style: { fontSize: '18px', padding: '12px' } }}
                      />
                    </Box>
                    <IconButton
                      color="error"
                      onClick={() => removeDietItem(mealType, index)}
                      disabled={dietPlan[mealType].length === 1 && !item.food}
                      sx={{ mt: 1.5 }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                ))}

                <Button
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() => addDietItem(mealType)}
                  sx={{ mt: 1 }}
                >
                  Add Item
                </Button>
              </Box>
            ))}

            <Box sx={{ mb: 4, mt: 2, p: 2, border: "1px dashed #ccc", borderRadius: 2, display: "flex", gap: 2, alignItems: "center" }}>
              <TextField
                size="small"
                label="Extra Meal Name"
                placeholder="e.g. Pre-Workout"
                value={newMealName}
                onChange={(e) => setNewMealName(e.target.value)}
                sx={{ flexGrow: 1 }}
              />
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={addNewMealSection}
                disabled={!newMealName.trim()}
              >
                Add Meal Section
              </Button>
            </Box>

            <Divider sx={{ my: 3 }} />
            <Typography variant="caption" color="text.secondary">
              Additional Manual Notes (Optional)
            </Typography>
            <TextField
              fullWidth
              size="small"
              multiline
              rows={2}
              placeholder="Any other nutrition advice or restrictions..."
              value={personalDiet.startsWith("{") ? "" : personalDiet}
              onChange={(e) => setPersonalDiet(e.target.value)}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, bgcolor: "#F5F5F5", borderTop: "1px solid #DDD" }}>
          {personalSaveSuccess && (
            <Typography color="success.main" fontWeight="bold" mr={2}>
              Success!
            </Typography>
          )}
          <Button onClick={() => setIsDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSavePersonalPlan}
            disabled={isSavingPersonal}
            startIcon={isSavingPersonal ? <CircularProgress size={20} /> : <SaveIcon />}
          >
            {isSavingPersonal ? "Saving..." : "Save Plan"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* QR Scanner Modal */}
      <Dialog
        open={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 4, overflow: 'hidden' }
        }}
      >
        <DialogTitle sx={{ textAlign: 'center', p: 3, bgcolor: '#f8f9fa' }}>
          <Typography variant="h5" fontWeight="800">Scan Entry QR</Typography>
          <Typography variant="body2" color="text.secondary">Position the member's QR code within the frame</Typography>
        </DialogTitle>
        <DialogContent sx={{ p: 4 }}>
          <Box id="reader" sx={{ width: '100%', borderRadius: 2, overflow: 'hidden', border: '1px solid #ddd' }}></Box>
          <Typography variant="caption" display="block" textAlign="center" mt={2} color="text.secondary">
            Note: Ensure camera permissions are granted in your browser.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, justifyContent: 'center' }}>
          <Button onClick={() => setIsScannerOpen(false)} variant="outlined" sx={{ px: 4, borderRadius: 2 }}>Close Scanner</Button>
        </DialogActions>
      </Dialog>

      {/* Result Snackbar */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={scanResult.type}
          variant="filled"
          icon={scanResult.type === "success" ? <CheckCircleIcon /> : <ErrorIcon />}
          sx={{ width: "100%", borderRadius: 2, fontWeight: '700' }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography variant="body1" sx={{ fontWeight: '700' }}>{scanResult.message}</Typography>
            {scanResult.type === "success" && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1, p: 1, bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 2 }}>
                <Box
                  component="img"
                  src={scanResult.profile_picture ? `http://127.0.0.1:8000${scanResult.profile_picture}` : "https://via.placeholder.com/60"}
                  sx={{ width: 60, height: 60, borderRadius: '50%', objectFit: 'cover', border: '2px solid white' }}
                  onError={(e) => { e.target.src = "https://via.placeholder.com/60"; }}
                />
                <Box>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>{scanResult.username}</Typography>
                    {scanResult.is_class && (
                      <Chip
                        label="CLASS CHECK-IN"
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: '10px',
                          bgcolor: 'white',
                          color: '#2e7d32',
                          fontWeight: '900',
                          border: '1px solid #2e7d32'
                        }}
                      />
                    )}
                  </Box>
                  <Typography variant="caption" sx={{ opacity: 0.9 }}>{scanResult.program}</Typography>
                </Box>
              </Box>
            )}
          </Box>
        </Alert>
      </Snackbar>

      {/* Edit Session Modal */}
      <Dialog
        open={isEditSessionModalOpen}
        onClose={() => setIsEditSessionModalOpen(false)}
        PaperProps={{ sx: { borderRadius: 4, width: '400px' } }}
      >
        <DialogTitle sx={{ fontWeight: '800' }}>Edit Session Schedule</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={3} mt={1}>
            <TextField
              type="date"
              label="Date"
              InputLabelProps={{ shrink: true }}
              value={editingSession?.date || ""}
              onChange={(e) => setEditingSession({ ...editingSession, date: e.target.value })}
              fullWidth
            />
            <TextField
              type="time"
              label="Start Time"
              InputLabelProps={{ shrink: true }}
              value={editingSession?.start_time?.substring(0, 5) || ""}
              onChange={(e) => setEditingSession({ ...editingSession, start_time: e.target.value })}
              fullWidth
            />
            <TextField
              type="time"
              label="End Time"
              InputLabelProps={{ shrink: true }}
              value={editingSession?.end_time?.substring(0, 5) || ""}
              onChange={(e) => setEditingSession({ ...editingSession, end_time: e.target.value })}
              fullWidth
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={editingSession?.is_cancelled || false}
                  onChange={(e) => setEditingSession({ ...editingSession, is_cancelled: e.target.checked })}
                />
              }
              label="Mark as Cancelled"
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setIsEditSessionModalOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSaveSession}
            disabled={isSessionSaving}
            startIcon={isSessionSaving ? <CircularProgress size={20} /> : <SaveIcon />}
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* Broadcast Modal */}
      <Dialog
        open={isBroadcastModalOpen}
        onClose={() => setIsBroadcastModalOpen(false)}
        PaperProps={{ sx: { borderRadius: 4, width: '500px' } }}
      >
        <DialogTitle sx={{ fontWeight: '800' }}>
          Broadcast Message to {broadcastTarget?.name}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" mb={3}>
            This message will be sent to all active students in this {broadcastTarget?.type}.
          </Typography>
          <Box display="flex" flexDirection="column" gap={2}>
            <TextField
              label="Subject / Title"
              value={broadcastTitle}
              onChange={(e) => setBroadcastTitle(e.target.value)}
              fullWidth
              placeholder="e.g. Schedule Change or Equipment Reminder"
            />
            <TextField
              label="Message Content"
              value={broadcastMessage}
              onChange={(e) => setBroadcastMessage(e.target.value)}
              fullWidth
              multiline
              rows={4}
              placeholder="Type your announcement here..."
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setIsBroadcastModalOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="secondary"
            onClick={handleSendBroadcast}
            disabled={isBroadcasting || !broadcastTitle || !broadcastMessage}
            startIcon={isBroadcasting ? <CircularProgress size={20} /> : <CampaignIcon />}
          >
            Send Broadcast
          </Button>
        </DialogActions>
      </Dialog>

      {/* Attendance History Modal */}
      <Dialog
        open={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        maxWidth="sm"
        fullWidth
        sx={{ "& .MuiDialog-paper": { borderRadius: 4 } }}
      >
        <DialogTitle sx={{ bgcolor: "#f8f9fa", p: 3 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography variant="h6" fontWeight="800">Attendance History</Typography>
              <Typography variant="caption" color="text.secondary" fontWeight="bold">
                Student: {selectedStudentForHistory?.name} ({selectedStudentForHistory?.username})
              </Typography>
            </Box>
            <IconButton onClick={() => setIsHistoryModalOpen(false)}>
              <DeleteIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ p: 0 }}>
          {isAttendanceLoading ? (
            <Box display="flex" justifyContent="center" py={6}>
              <CircularProgress />
            </Box>
          ) : (
            <TableContainer>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold', bgcolor: '#fff' }}>USERNAME</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', bgcolor: '#fff' }}>DATE</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', bgcolor: '#fff' }}>TIME</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(() => {
                    const logs = attendanceReport.filter(log => log.username === selectedStudentForHistory?.username);
                    if (logs.length === 0) {
                      return (
                        <TableRow>
                          <TableCell colSpan={3} align="center" sx={{ py: 6 }}>
                            <Typography color="text.secondary">No check-in history found for this student.</Typography>
                          </TableCell>
                        </TableRow>
                      );
                    }
                    return logs.map((log) => {
                      const dt = new Date(log.check_in_time);
                      return (
                        <TableRow key={log.id} hover>
                          <TableCell>
                            <Chip label={log.username} size="small" variant="outlined" />
                          </TableCell>
                          <TableCell sx={{ fontWeight: '500' }}>
                            {dt.toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={dt.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                              size="small"
                              variant="outlined"
                              sx={{ fontWeight: 'bold' }}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    });
                  })()}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, bgcolor: "#f8f9fa" }}>
          <Button onClick={() => setIsHistoryModalOpen(false)} variant="contained" sx={{ borderRadius: 2 }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default StaffDashboard;

