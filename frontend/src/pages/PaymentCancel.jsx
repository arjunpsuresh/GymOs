import { Box, Typography, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

const PaymentCancel = () => {
  const navigate = useNavigate();

  return (
    <Box sx={{ textAlign: "center", p: 6 }}>
      <Typography variant="h4" fontWeight="bold" color="error.main">
        Payment Cancelled ❌
      </Typography>

      <Typography sx={{ mt: 2 }}>
        Your payment was not completed.
      </Typography>

      <Button
        variant="contained"
        sx={{ mt: 4 }}
        onClick={() => navigate("/user")}
      >
        Back to Dashboard
      </Button>
    </Box>
  );
};

export default PaymentCancel;
