import { Box, Typography, Button, Paper } from "@mui/material";
import { useNavigate } from "react-router-dom";

const WeightLoss = () => {
  const navigate = useNavigate();

  const handleEnroll = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
    } else {
      navigate("/enroll/Weight Loss Program");
    }
  };

  return (
    <Box sx={{ p: 4, minHeight: "100vh", bgcolor: "#f4f6f8" }}>
      <Paper sx={{ p: 4, borderRadius: 3 }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Weight Loss Program
        </Typography>

        <Typography color="text.secondary" mb={3}>
          A structured cardio-focused program designed to burn fat, improve stamina,
          and boost metabolism.
        </Typography>

        <Typography variant="h6">Includes:</Typography>
        <ul>
          <li>Daily cardio workouts</li>
          <li>HIIT & steady-state training</li>
          <li>Basic nutrition guidance</li>
        </ul>

        <Button variant="contained" size="large" onClick={handleEnroll}>
          Enroll Now
        </Button>
      </Paper>
    </Box>
  );
};

export default WeightLoss;
