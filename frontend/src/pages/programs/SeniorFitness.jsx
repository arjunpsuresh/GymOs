import { Box, Typography, Button, Paper } from "@mui/material";
import { useNavigate } from "react-router-dom";

const SeniorFitness = () => {
  const navigate = useNavigate();

  const handleEnroll = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
    } else {
      navigate("/enroll/Senior Fitness Program");
    }
  };

  return (
    <Box sx={{ p: 4, minHeight: "100vh", bgcolor: "#f4f6f8" }}>
      <Paper sx={{ p: 4, borderRadius: 3 }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Senior Fitness Program
        </Typography>

        <Typography color="text.secondary" mb={3}>
          Safe, low-impact exercises to improve balance, mobility, and strength.
        </Typography>

        <Typography variant="h6">Includes:</Typography>
        <ul>
          <li>Joint-friendly workouts</li>
          <li>Balance & posture training</li>
          <li>Mobility and flexibility exercises</li>
        </ul>

        <Button variant="contained" size="large" onClick={handleEnroll}>
          Enroll Now
        </Button>
      </Paper>
    </Box>
  );
};

export default SeniorFitness;
