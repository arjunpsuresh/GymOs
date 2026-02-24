import { Box, TextField, Typography, Button, Paper, MenuItem } from "@mui/material";
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { startStripePayment } from "../services/stripePayment";
import config from "../config";

const EnrollProgram = () => {
  const { programName } = useParams();

  const [formData, setFormData] = useState({
    name: "",
    dob: "",
    gender: "",
    healthCondition: "",
  });

  const [wallet, setWallet] = useState({ balance: 0 });
  const [programPrice, setProgramPrice] = useState(1999); // Fallback
  const [payViaWallet, setPayViaWallet] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hasExistingEnrollment, setHasExistingEnrollment] = useState(false);
  const token = localStorage.getItem("token");

  // Check for existing enrollments, wallet balance, and fetch program price on mount
  useEffect(() => {
    const fetchData = async () => {
      if (!token) return;

      try {
        const headers = {
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json"
        };

        // Fetch Programs to find the current one's price
        const programsRes = await fetch(`${config.API_URL}/programs/`, { headers });
        if (programsRes.ok) {
          const programsData = await programsRes.json();
          const currentProgram = programsData.find(p => p.title.toLowerCase() === programName.toLowerCase());
          if (currentProgram && currentProgram.price) {
            setProgramPrice(parseFloat(currentProgram.price));
          }
        }

        // Check Enrollment
        const res = await fetch(`${config.API_URL}/enroll/`, { headers });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.some(e => e.is_active)) {
            setHasExistingEnrollment(true);
          }
        }

        // Fetch Wallet
        const walletRes = await fetch(`${config.API_URL}/wallet/`, { headers });
        if (walletRes.ok) {
          const walletData = await walletRes.json();
          setWallet(walletData);
        }
      } catch (err) {
        console.error("Failed to fetch data", err);
      }
    };

    fetchData();
  }, [token, programName]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.dob || !formData.gender) {
      alert("Please fill all required fields");
      return;
    }

    if (!token) {
      alert("Please login first");
      return;
    }

    setLoading(true);

    // 1️⃣ Save enrollment to backend
    try {
      const res = await fetch(`${config.API_URL}/enroll/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json"
        },
        body: JSON.stringify({
          program_name: programName,
          name: formData.name,
          dob: formData.dob,
          gender: formData.gender,
          health_condition: formData.healthCondition,
          pay_via_wallet: payViaWallet,
        }),
      });

      const responseText = await res.text();
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        alert("Server error. Please try again later.");
        setLoading(false);
        return;
      }

      if (!res.ok) {
        alert(data.error || "Failed to enroll");
        setLoading(false);
        return;
      }

      if (payViaWallet) {
        alert("Enrollment successful! Paid via wallet.");
        navigate("/user");
      } else {
        // 2️⃣ Start Stripe payment (this will REDIRECT)
        await startStripePayment(programName, programPrice, null, data.id);
      }

    } catch (err) {
      alert("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (hasExistingEnrollment) {
    return (
      <Box sx={{ p: 4, minHeight: "100vh", bgcolor: "#f4f6f8", display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Paper sx={{ maxWidth: 500, p: 4, borderRadius: 3, textAlign: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
          <Typography variant="h5" fontWeight="900" color="error" gutterBottom sx={{ fontFamily: 'Outfit' }}>
            Active Subscription Found
          </Typography>
          <Typography variant="body1" color="text.secondary">
            You are already enrolled in an active program. You can manage your enrollment or explore classes from your dashboard.
          </Typography>
          <Button variant="contained" sx={{ mt: 3, borderRadius: 2, px: 4 }} onClick={() => navigate("/user")}>
            Go to Dashboard
          </Button>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 4, minHeight: "100vh", bgcolor: "#f4f6f8" }}>
      <Paper sx={{ maxWidth: 500, mx: "auto", p: 4, borderRadius: 4, boxShadow: '0 10px 40px rgba(0,0,0,0.05)' }}>
        <Typography variant="h4" fontWeight="900" gutterBottom sx={{ fontFamily: 'Outfit', letterSpacing: '-0.5px' }}>
          Enrollment Form
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={4}>
          Joined {programName}. Please fill in your details to continue.
        </Typography>

        <TextField label="Full Name" name="name" fullWidth margin="normal" onChange={handleChange} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
        <TextField
          label="Date of Birth"
          name="dob"
          type="date"
          fullWidth
          margin="normal"
          InputLabelProps={{ shrink: true }}
          onChange={handleChange}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
        />

        <TextField select label="Gender" name="gender" fullWidth margin="normal" onChange={handleChange} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}>
          <MenuItem value="Male">Male</MenuItem>
          <MenuItem value="Female">Female</MenuItem>
          <MenuItem value="Other">Other</MenuItem>
        </TextField>

        <TextField
          label="Any Health Conditions?"
          name="healthCondition"
          fullWidth
          margin="normal"
          multiline
          rows={3}
          onChange={handleChange}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
        />

        <Box sx={{ mt: 4, p: 2, bgcolor: '#f8f9fa', borderRadius: 3, border: '1px solid #eee' }}>
          <Typography variant="subtitle2" fontWeight="bold" gutterBottom>Payment Summary</Typography>
          <Box display="flex" justifyContent="space-between" mb={1}>
            <Typography variant="body2">Program Fee:</Typography>
            <Typography variant="body2" fontWeight="bold">₹{programPrice}</Typography>
          </Box>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="body2">Wallet Balance:</Typography>
            <Typography variant="body2" color={wallet.balance >= programPrice ? 'success.main' : 'error.main'} fontWeight="bold">
              ₹{wallet.balance}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {wallet.balance >= programPrice ? (
            <Button
              variant="contained"
              color="success"
              size="large"
              fullWidth
              disabled={loading}
              onClick={() => { setPayViaWallet(true); handleSubmit(); }}
              sx={{ borderRadius: 3, py: 1.5, fontWeight: 'bold', textTransform: 'none', fontSize: '16px' }}
            >
              {loading ? "Processing..." : "Pay via Wallet (Instant)"}
            </Button>
          ) : (
            <Typography variant="caption" color="text.secondary" align="center" sx={{ display: 'block' }}>
              Insufficient balance for wallet payment. Top up in your dashboard for instant checkout.
            </Typography>
          )}

          <Button
            variant="outlined"
            size="large"
            fullWidth
            onClick={() => { setPayViaWallet(false); handleSubmit(); }}
            disabled={loading}
            sx={{ borderRadius: 3, py: 1.5, fontWeight: 'bold', textTransform: 'none', border: '2px solid' }}
          >
            {loading ? "Redirecting..." : "Pay with Credit/Debit Card"}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default EnrollProgram;
