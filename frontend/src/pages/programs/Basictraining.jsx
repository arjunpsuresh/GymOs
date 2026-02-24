import {
  Box,
  Typography,
  Paper,
  Button,
  Divider
} from "@mui/material";
import { useNavigate } from "react-router-dom";

const BasicTraining = () => {
  const navigate = useNavigate();

  const handleEnroll = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
    } else {
      navigate("/enroll/Basic Training Program");
    }
  };

  return (
    <Box sx={{ p: 4, minHeight: "100vh", bgcolor: "#f4f6f8" }}>
      <Paper sx={{ p: 4, maxWidth: 700, mx: "auto", borderRadius: 3 }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Basic Training Program
        </Typography>

        <Typography color="text.secondary" mb={2}>
          Ideal for beginners starting their fitness journey.
        </Typography>

        <Divider sx={{ my: 2 }} />

        <Typography variant="h6">Program Details</Typography>
        <Typography mt={1}>
          ✔ Full body workouts<br />
          ✔ Basic strength & mobility<br />
          ✔ Trainer guidance<br />
          ✔ Safe & beginner-friendly
        </Typography>


        <Typography variant="h6" mt={2}>Fee</Typography>
        <Typography color="success.main" fontWeight="bold">
          ₹999 / month
        </Typography>

        <Button
          variant="contained"
          size="large"
          fullWidth
          sx={{ mt: 4, borderRadius: 2 }}
          onClick={handleEnroll}
        >
          Enroll Now
        </Button>
      </Paper>
    </Box>
  );
};

export default BasicTraining;
