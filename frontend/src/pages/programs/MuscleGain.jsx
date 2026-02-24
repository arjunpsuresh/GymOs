import { Box, Typography, Button, Paper } from "@mui/material";
import { useNavigate } from "react-router-dom";

import ProgramReviews from "../../components/ProgramReviews";

const MuscleGain = () => {
  const navigate = useNavigate();

  const handleEnroll = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
    } else {
      navigate("/enroll/Muscle Gain Program");
    }
  };

  return (
    <Box sx={{ p: 4, minHeight: "100vh", bgcolor: "#f4f6f8" }}>
      <Paper sx={{ p: 4, borderRadius: 3 }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Muscle Gain Program
        </Typography>

        <Typography color="text.secondary" mb={3}>
          Designed to increase muscle size and strength through progressive overload.
        </Typography>

        <Typography variant="h6">Includes:</Typography>
        <ul>
          <li>Strength & hypertrophy workouts</li>
          <li>Split training routines</li>
          <li>Recovery & rest guidance</li>
        </ul>

        <Button variant="contained" size="large" onClick={handleEnroll} sx={{ bgcolor: "#ff6b35", "&:hover": { bgcolor: "#e55a2b" } }}>
          Enroll Now
        </Button>

        {/* Review Section */}
        <ProgramReviews programId={1} programTitle="Muscle Gain Program" />
      </Paper>
    </Box>
  );
};

export default MuscleGain;
