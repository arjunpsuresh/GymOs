import { Box, Typography, Button, Paper } from "@mui/material";
import { useNavigate } from "react-router-dom";

const AthleticTraining = () => {
  const navigate = useNavigate();

  const handleEnroll = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
    } else {
      navigate("/enroll/Athletic Training Program");
    }
  };

  return (
    <Box sx={{ p: 4, minHeight: "100vh", bgcolor: "#f4f6f8" }}>
      <Paper sx={{ p: 4, borderRadius: 3 }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Athletic Training Program
        </Typography>

        <Typography color="text.secondary" mb={3}>
          Performance-based training to enhance speed, agility, strength, and power.
        </Typography>

        <Typography variant="h6">Includes:</Typography>
        <ul>
          <li>Agility & sprint drills</li>
          <li>Explosive strength training</li>
          <li>Sport-specific conditioning</li>
        </ul>

        <Button
          variant="contained"
          size="large"
          onClick={handleEnroll}
        >
          Enroll Now
        </Button>
      </Paper>
    </Box>
  );
};

export default AthleticTraining;
