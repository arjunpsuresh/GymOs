import { Box, Typography, Button, Paper } from "@mui/material";
import { useNavigate } from "react-router-dom";

const Transformation30 = () => {
  const navigate = useNavigate();

  const handleEnroll = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
    } else {
      navigate("/enroll/30-Day Transformation Challenge");
    }
  };

  return (
    <Box sx={{ p: 4, minHeight: "100vh", bgcolor: "#f4f6f8" }}>
      <Paper sx={{ p: 4, borderRadius: 3 }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          30-Day Transformation Challenge
        </Typography>

        <Typography color="text.secondary" mb={3}>
          A high-intensity program for rapid physical and mental transformation.
        </Typography>

        <Typography variant="h6">Duration</Typography>
        <Typography mb={3}>30 Days</Typography>

        <Typography variant="h6">Includes:</Typography>
        <ul>
          <li>Daily intense workouts</li>
          <li>Strict training schedule</li>
          <li>Mindset & discipline focus</li>
        </ul>

        <Button
          variant="contained"
          size="large"
          color="error"
          onClick={handleEnroll}
        >
          Enroll Now
        </Button>
      </Paper>
    </Box>
  );
};

export default Transformation30;
