import { Box, Typography, Button, Paper } from "@mui/material";
import { useNavigate } from "react-router-dom";

const YogaWellness = () => {
  const navigate = useNavigate();

  const handleEnroll = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
    } else {
      navigate("/enroll/Yoga & Wellness Program");
    }
  };

  return (
    <Box sx={{ p: 4, minHeight: "100vh", bgcolor: "#f4f6f8" }}>
      <Paper sx={{ p: 4, borderRadius: 3 }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Yoga & Wellness Program
        </Typography>

        <Typography color="text.secondary" mb={3}>
          Improve flexibility, posture, breathing, and mental well-being.
        </Typography>

        <Typography variant="h6">Includes:</Typography>
        <ul>
          <li>Guided yoga sessions</li>
          <li>Breathing & mindfulness</li>
          <li>Recovery-focused routines</li>
        </ul>

        <Button variant="contained" size="large" onClick={handleEnroll}>
          Enroll Now
        </Button>
      </Paper>
    </Box>
  );
};

export default YogaWellness;
