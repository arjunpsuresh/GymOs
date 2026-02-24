import { Box, Typography, Button, CircularProgress, Paper } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import config from "../config";

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const verifyAndFetch = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const sessionId = urlParams.get("session_id");

      if (sessionId) {
        try {
          const verifyRes = await fetch(`${config.API_URL}/stripe/verify/`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ session_id: sessionId }),
          });

          if (verifyRes.ok) {
            const verifyData = await verifyRes.json();
            // FIX (High): Use purchase details returned directly by the verify endpoint
            // instead of a speculative second fetch that could race or show wrong data.
            if (verifyData.purchase && verifyData.purchase.name) {
              setEnrollment({
                program_name: verifyData.purchase.name,
                staff_username: verifyData.purchase.staff_username || "Your Instructor",
                type: verifyData.purchase.type || "program",
              });
            }
          }
        } catch (err) {
          console.error("Verification error:", err);
        }
      }

      setLoading(false);
    };

    verifyAndFetch();
  }, [token]);


  return (
    <Box sx={{ textAlign: "center", p: 6, minHeight: "80vh", display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <Typography variant="h3" fontWeight="bold" color="success.main" gutterBottom>
        Payment Successful 🎉
      </Typography>

      <Typography variant="h5" sx={{ mt: 2, mb: 4 }}>
        {enrollment?.type === 'wallet' ? 'Your wallet has been topped up!' : 'You are now enrolled!'}
      </Typography>

      {loading ? (
        <CircularProgress />
      ) : enrollment ? (
        <Paper elevation={3} sx={{ p: 4, borderRadius: 3, maxWidth: 400, width: '100%', bgcolor: '#f9f9f9' }}>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            {enrollment.type === 'wallet' ? 'Top-up Details' : 'Enrollment Details'}
          </Typography>
          <Box sx={{ textAlign: 'left', mt: 2 }}>
            {enrollment.type === 'wallet' ? (
              <Typography variant="body1"><strong>Item:</strong> {enrollment.program_name}</Typography>
            ) : (
              <>
                <Typography variant="body1"><strong>Program:</strong> {enrollment.program_name}</Typography>
                <Typography variant="body1" sx={{ mt: 1 }}><strong>Assigned Staff:</strong> {enrollment.staff_username}</Typography>
              </>
            )}
          </Box>
        </Paper>
      ) : (
        <Typography color="text.secondary">
          Could not retrieve enrollment details. Please check your dashboard.
        </Typography>
      )}

      <Button
        variant="contained"
        size="large"
        sx={{ mt: 6, borderRadius: 2, px: 4 }}
        onClick={() => navigate("/user")}
      >
        Go to My Dashboard
      </Button>
    </Box>
  );
};


export default PaymentSuccess;
