import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaFireAlt,
  FaDumbbell,
  FaSpa,
  FaWalking,
  FaRunning,
  FaBolt,
  FaUserTie,
  FaCheckCircle,
  FaCreditCard,
  FaUser,
  FaWeight,
  FaRulerVertical,
  FaHeartbeat,
  FaChartLine,
  FaHistory,
  FaCalendarAlt,
  FaClock,
  FaCheck,
  FaTimes,
  FaHourglassHalf
} from "react-icons/fa";
import { startStripePayment, startStripeTopup } from "../services/stripePayment";
import TransactionHistory from "../components/TransactionHistory";

import config from "../config";

const UserDashboard = () => {
  const navigate = useNavigate();
  const [activeEnrollment, setActiveEnrollment] = useState(null);
  const [hasAnyEnrollment, setHasAnyEnrollment] = useState(false);
  const [accessInfo, setAccessInfo] = useState(null);
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [bookedClasses, setBookedClasses] = useState([]);
  const [waitlist, setWaitlist] = useState([]);
  const [wallet, setWallet] = useState({ balance: 0 });
  const [transactions, setTransactions] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [checkInMessage, setCheckInMessage] = useState("");
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [isGracePeriod, setIsGracePeriod] = useState(false);
  const [showTopUp, setShowTopUp] = useState(false);
  const [showMetricsModal, setShowMetricsModal] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState("");
  const [allPrograms, setAllPrograms] = useState([]);
  const [metricsData, setMetricsData] = useState({ height: "", weight: "" });
  const [notifications, setNotifications] = useState({ unread_count: 0, latest: [] });

  // Session Modal State
  const [showSessionsModal, setShowSessionsModal] = useState(false);
  const [selectedBookingSessions, setSelectedBookingSessions] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [activeBookingName, setActiveBookingName] = useState("");

  const token = localStorage.getItem("token");

  const fetchDashboardData = async () => {
    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        "Accept": "application/json"
      };

      // 🚀 Consolidated Multi-Fetch (Phase 2 Optimization)
      const dashRes = await fetch(`${config.API_URL}/user/dashboard/`, { headers });
      if (!dashRes.ok) {
        const errBody = await dashRes.text();
        console.error("🚨 Dashboard API Error:", dashRes.status, dashRes.statusText, errBody);
        throw new Error(`Consolidated fetch failed: ${dashRes.status}`);
      }
      const dashData = await dashRes.json();

      // Mapping Consolidated Data
      console.log("🔍 Dashboard API Response:", JSON.stringify(dashData, null, 2));
      console.log("🎟️ Enrollments from API:", dashData.enrollments);

      const enrollments = dashData.enrollments || [];
      const bookings = dashData.upcoming_bookings || [];

      if (enrollments.length > 0) {
        setHasAnyEnrollment(true);
        setActiveEnrollment(enrollments[0]);
        console.log("✅ Enrollment found, setting activeEnrollment:", enrollments[0]);
      } else if (bookings.length > 0) {
        // 🛡️ Virtual Enrollment for Class-only members
        const virtualEnrollment = {
          id: `class-${bookings[0].id}`,
          program_name: bookings[0].class_name,
          staff_username: bookings[0].instructor_name,
          staff_profile_picture: null, // Optional: add if available in booking serializer
          is_active: true,
          end_date: bookings[0].class_end_date,
          is_present_today: false // Basic fallback
        };
        setHasAnyEnrollment(true);
        setActiveEnrollment(virtualEnrollment);
        console.log("🎟️ Class booking found, setting virtual enrollment:", virtualEnrollment);
      } else {
        setHasAnyEnrollment(false);
        setActiveEnrollment(null);
        console.log("❌ No enrollments or bookings found.");
      }

      setProfile(dashData.profile);
      if (dashData.profile) {
        setMetricsData({
          height: dashData.profile.height || "",
          weight: dashData.profile.weight || ""
        });
      }
      setWallet({ balance: dashData.wallet_balance });
      setBookedClasses(bookings);
      setNotifications(dashData.notifications);

      // Fetch specialized/dynamic data still separate
      const accessRes = await fetch(`${config.API_URL}/membership/access/`, { headers });
      if (accessRes.ok) setAccessInfo(await accessRes.json());

      const historyRes = await fetch(`${config.API_URL}/attendance/history/`, { headers });
      if (historyRes.ok) setAttendanceHistory(await historyRes.json());

      const waitlistRes = await fetch(`${config.API_URL}/waitlist/`, { headers });
      if (waitlistRes.ok) setWaitlist(await waitlistRes.json());

      const txRes = await fetch(`${config.API_URL}/transactions/`, { headers });
      if (txRes.ok) setTransactions(await txRes.json());

      const allProgramsRes = await fetch(`${config.API_URL}/programs/`, { headers });
      if (allProgramsRes.ok) setAllPrograms(await allProgramsRes.json());

    } catch (err) {
      console.error("Error fetching dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [token]);

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    if (!window.confirm("Are you sure you want to cancel this booking? This will remove you from all sessions of this class. If paid, the amount will be credited to your wallet.")) return;

    setActionLoading(true);
    try {
      const res = await fetch(`${config.API_URL}/classes/booking/${bookingId}/cancel/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        fetchDashboardData();
      } else {
        alert(data.error || "Failed to cancel booking");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred");
    } finally {
      setActionLoading(false);
    }
  };

  const handleLeaveWaitlist = async (classId) => {
    if (!window.confirm("Refuse spot on waitlist?")) return;
    setActionLoading(true);
    try {
      const res = await fetch(`${config.API_URL}/waitlist/${classId}/`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        alert("Removed from waitlist");
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckIn = async () => {
    setIsCheckingIn(true);
    setCheckInMessage("");
    try {
      const res = await fetch(`${config.API_URL}/checkin/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
      });
      const responseText = await res.text();
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        console.error("Check-in raw response:", responseText);
        setCheckInMessage("Server error: Received HTML instead of JSON. Check console.");
        return;
      }

      if (res.ok) {
        setCheckInMessage(data.message);
        if (data.streak !== undefined) {
          setAccessInfo(prev => ({ ...prev, streak: data.streak }));
        }
        if (data.is_grace_period) {
          setIsGracePeriod(true);
        }
        fetchDashboardData();
      } else {
        setCheckInMessage(data.error || "Check-in failed.");
      }
    } catch (err) {
      setCheckInMessage("Network error. Please try again.");
    } finally {
      setIsCheckingIn(false);
    }
  };

  const handlePayNow = async () => {
    if (!activeEnrollment) return;
    try {
      // Find current program price
      const prog = allPrograms.find(p => {
        const dbName = activeEnrollment.program_name.toLowerCase().trim();
        const localName = p.title.toLowerCase().trim();
        return dbName === localName ||
          dbName === localName.replace(" program", "") ||
          localName === dbName.replace(" program", "");
      });
      const amount = prog && prog.price ? parseFloat(prog.price) : 1999;

      await startStripePayment(activeEnrollment.program_name, amount, null, activeEnrollment.id);
    } catch (err) {
      alert("Failed to start payment: " + err.message);
    }
  };

  const handleTopUpRequest = async () => {
    if (!topUpAmount || isNaN(topUpAmount) || topUpAmount <= 0) {
      alert("Please enter a valid amount");
      return;
    }
    setActionLoading(true);
    try {
      await startStripeTopup(topUpAmount);
    } catch (err) {
      alert("Top-up failed: " + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateMetrics = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const res = await fetch(`${config.API_URL}/profile/`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(metricsData),
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        setShowMetricsModal(false);
        alert("Health metrics updated!");
        fetchDashboardData();
      } else {
        alert("Failed to update metrics");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred");
    } finally {
      setActionLoading(false);
    }
  };

  const handleFetchSessions = async (booking) => {
    setActiveBookingName(booking.class_name);
    setShowSessionsModal(true);
    setLoadingSessions(true);
    try {
      const response = await fetch(`${config.API_URL}/classes/booking/${booking.id}/sessions/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setSelectedBookingSessions(data);
      }
    } catch (error) {
      console.error("Error fetching sessions:", error);
    } finally {
      setLoadingSessions(false);
    }
  };

  const programs = [
    {
      title: "Basic Training Program",
      description: "Foundational exercises to get you started on your fitness journey.",
      path: "/programs/basic-training",
      icon: <FaDumbbell />,
      bg: "linear-gradient(135deg, #cfd8dc, #eceff1)",
      btn: "#37474f",
    },
    {
      title: "Weight Loss Program",
      description: "Burn fat, improve stamina, and build healthy habits.",
      path: "/programs/weight-loss",
      icon: <FaFireAlt />,
      bg: "linear-gradient(135deg, #ff9a9e, #fad0c4)",
      btn: "#e53935",
    },
    {
      title: "Muscle Gain Program",
      description: "Build lean muscle with structured strength training.",
      path: "/programs/muscle-gain",
      icon: <FaDumbbell />,
      bg: "linear-gradient(135deg, #a18cd1, #fbc2eb)",
      btn: "#6a1b9a",
    },
    {
      title: "Yoga & Wellness Program",
      description: "Improve flexibility, reduce stress, and balance mind & body.",
      path: "/programs/yoga-wellness",
      icon: <FaSpa />,
      bg: "linear-gradient(135deg, #84fab0, #8fd3f4)",
      btn: "#2e7d32",
    },
    {
      title: "Senior Fitness Program",
      description: "Low-impact exercises for mobility, balance, and strength.",
      path: "/programs/senior-fitness",
      icon: <FaWalking />,
      bg: "linear-gradient(135deg, #fdfbfb, #ebedee)",
      btn: "#455a64",
    },
    {
      title: "Athletic Training Program",
      description: "Performance-focused training for athletes and sports lovers.",
      path: "/programs/athletic-training",
      icon: <FaRunning />,
      bg: "linear-gradient(135deg, #89f7fe, #66a6ff)",
      btn: "#0d47a1",
    },
    {
      title: "30-Day Transformation Challenge",
      description: "Intense 30-day challenge to transform your body and mindset.",
      path: "/programs/transformation-30",
      icon: <FaBolt />,
      bg: "linear-gradient(135deg, #f6d365, #fda085)",
      btn: "#ef6c00",
    },
  ];

  const activeProgramDetails = activeEnrollment
    ? programs.find(p => {
      const dbName = activeEnrollment.program_name.toLowerCase().trim();
      const localName = p.title.toLowerCase().trim();
      return dbName === localName ||
        dbName === localName.replace(" program", "") ||
        localName === dbName.replace(" program", "");
    })
    : null;

  const daysRemaining = activeEnrollment && activeEnrollment.is_active && activeEnrollment.end_date
    ? Math.ceil((new Date(activeEnrollment.end_date) - new Date()) / (1000 * 60 * 60 * 24))
    : null;

  const showRenewalBanner = daysRemaining !== null && daysRemaining <= 5 && daysRemaining >= 0;

  return (
    <div style={styles.page}>
      <style>
        {`
          @keyframes slideDown {
            from { transform: translateY(-20px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
          }
        `}
      </style>
      {showRenewalBanner && (
        <div style={styles.renewalBanner}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <FaBolt style={{ color: '#ef6c00', fontSize: '20px' }} />
            <span style={{ fontSize: '14px', color: '#546e7a', fontWeight: '500' }}>
              Your <strong>{activeEnrollment.program_name}</strong> membership expires in <strong>{daysRemaining} {daysRemaining === 1 ? 'day' : 'days'}</strong>. Renew today to keep your fitness streak alive!
            </span>
          </div>
          <button
            onClick={() => navigate("/programs")}
            style={styles.renewalButton}
          >
            RENEW NOW
          </button>
        </div>
      )}
      {showTopUp && (
        <div style={{
          maxWidth: '800px',
          margin: '0 auto 20px auto',
          padding: '20px',
          backgroundColor: '#fff',
          borderRadius: '20px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
          border: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          gap: '20px',
          animation: 'slideDown 0.3s ease-out'
        }}>
          <div style={{ flex: 1 }}>
            <h3 style={{ margin: '0 0 5px 0', fontSize: '16px', color: '#1e293b' }}>Top-up Wallet</h3>
            <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>Add funds to your internal balance for seamless class booking.</p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type="number"
              value={topUpAmount}
              onChange={(e) => setTopUpAmount(e.target.value)}
              placeholder="Amount (₹)"
              style={{
                padding: '10px 15px',
                borderRadius: '12px',
                border: '1px solid #cbd5e1',
                width: '120px',
                fontSize: '14px',
                fontWeight: '600'
              }}
            />
            <button
              onClick={handleTopUpRequest}
              disabled={actionLoading}
              style={{
                padding: '10px 25px',
                backgroundColor: '#2e7d32',
                color: '#fff',
                border: 'none',
                borderRadius: '12px',
                fontSize: '14px',
                fontWeight: '700',
                cursor: 'pointer',
                opacity: actionLoading ? 0.7 : 1
              }}
            >
              {actionLoading ? 'Procuring...' : 'Add Funds'}
            </button>
            <button
              onClick={() => setShowTopUp(false)}
              style={{
                padding: '10px 15px',
                backgroundColor: '#f1f5f9',
                color: '#64748b',
                border: 'none',
                borderRadius: '12px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: '800px', margin: '0 auto 10px auto' }}>
        <h1 style={{ ...styles.heading, textAlign: 'left', margin: 0 }}>Your Fitness Dashboard</h1>
        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '8px 16px',
            backgroundColor: '#fff',
            color: '#2e7d32',
            border: '2px solid #2e7d32',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: '700',
            boxShadow: '0 2px 8px rgba(46, 125, 50, 0.1)'
          }}>
            <FaCreditCard /> Wallet: ₹{wallet.balance}
            <button
              onClick={() => setShowTopUp(!showTopUp)}
              style={{
                marginLeft: '8px',
                padding: '4px 10px',
                backgroundColor: '#2e7d32',
                color: '#fff',
                border: 'none',
                borderRadius: '12px',
                fontSize: '11px',
                fontWeight: '800',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              TOP UP
            </button>
          </div>
          <button
            onClick={() => navigate("/profile")}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              backgroundColor: '#fff',
              color: '#1976d2',
              border: '1px solid #1976d2',
              borderRadius: '20px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              overflow: 'hidden'
            }}
          >
            {profile?.profile_picture ? (
              <img
                src={profile.profile_picture.startsWith('http') ? profile.profile_picture : `${config.BASE_URL}${profile.profile_picture}`}
                alt="Profile"
                style={{ width: '20px', height: '20px', borderRadius: '50%', objectFit: 'cover' }}
              />
            ) : (
              <FaUser />
            )} Manage Profile
          </button>
          <button
            onClick={() => setShowMetricsModal(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              backgroundColor: '#fff',
              color: '#d32f2f',
              border: '1px solid #d32f2f',
              borderRadius: '20px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <FaBolt /> Health Metrics
          </button>
        </div>
      </div>

      {loading ? (
        <p style={{ textAlign: 'center' }}>Loading your content...</p>
      ) : (
        <>
          {/* 🩺 Premium Health Metrics Section */}
          <div style={{
            maxWidth: '1000px',
            margin: '0 auto 40px auto',
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            borderRadius: '24px',
            padding: '30px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.04)',
            border: '1px solid #e2e8f0',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Background Decorative Element */}
            <div style={{
              position: 'absolute',
              right: '-40px',
              top: '-40px',
              fontSize: '200px',
              color: '#f1f5f9',
              zIndex: 0,
              opacity: 0.5
            }}>
              <FaHeartbeat />
            </div>

            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '25px' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '12px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1.5px' }}>Health Profile</h3>
                  <h2 style={{ margin: '5px 0 0 0', fontSize: '24px', fontWeight: '900', color: '#0f172a' }}>Your Analytics</h2>
                </div>
                <button
                  onClick={() => setShowMetricsModal(true)}
                  style={{
                    backgroundColor: 'transparent',
                    color: '#1e293b',
                    border: '1px solid #e2e8f0',
                    padding: '8px 16px',
                    borderRadius: '12px',
                    fontSize: '13px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                  onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <FaBolt size={12} /> Sync Metrics
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '30px', alignItems: 'center' }}>
                {/* Big BMI Circle */}
                <div style={{
                  width: '140px',
                  height: '140px',
                  borderRadius: '50%',
                  background: 'white',
                  border: '8px solid #f1f5f9',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
                  borderColor: !profile?.bmi ? '#f1f5f9' : (profile.bmi < 18.5 ? '#fff3e0' : (profile.bmi < 25 ? '#e8f5e9' : '#ffebee')),
                }}>
                  <p style={{ margin: 0, fontSize: '10px', fontWeight: '800', color: '#94a3b8' }}>BMI</p>
                  <h1 style={{
                    margin: '2px 0',
                    fontSize: '32px',
                    fontWeight: '900',
                    color: !profile?.bmi ? '#1e293b' : (profile.bmi < 18.5 ? '#ed6c02' : (profile.bmi < 25 ? '#2e7d32' : '#d32f2f'))
                  }}>
                    {profile?.bmi || "--"}
                  </h1>
                </div>

                {/* Status Indicator & Info */}
                <div style={{ flex: 1, minWidth: '280px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '15px' }}>
                    <span style={{
                      fontSize: '11px',
                      fontWeight: '800',
                      padding: '4px 12px',
                      borderRadius: '20px',
                      letterSpacing: '0.5px',
                      backgroundColor: !profile?.bmi ? '#f1f5f9' : (profile.bmi < 18.5 ? '#fff3e0' : (profile.bmi < 25 ? '#e8f5e9' : '#ffebee')),
                      color: !profile?.bmi ? '#64748b' : (profile.bmi < 18.5 ? '#ed6c02' : (profile.bmi < 25 ? '#2e7d32' : '#d32f2f')),
                      border: `1px solid ${!profile?.bmi ? '#e2e8f0' : (profile.bmi < 18.5 ? '#ffe0b2' : (profile.bmi < 25 ? '#c8e6c9' : '#ffcdd2'))}`
                    }}>
                      {profile?.bmi ? (profile.bmi < 18.5 ? "UNDERWEIGHT" : (profile.bmi < 25 ? "HEALTHY" : "OVERWEIGHT")) : "DATA PENDING"}
                    </span>
                    <button
                      onClick={() => navigate("/progress")}
                      style={{
                        backgroundColor: '#eff6ff',
                        color: '#3b82f6',
                        border: 'none',
                        padding: '6px 14px',
                        borderRadius: '10px',
                        fontSize: '11px',
                        fontWeight: '800',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      VIEW DETAILED PROGRESS <FaChartLine />
                    </button>
                  </div>

                  {/* BMI Progress Bar Visual */}
                  <div style={{ width: '100%', marginBottom: '10px' }}>
                    <div style={{ height: '8px', width: '100%', backgroundColor: '#f1f5f9', borderRadius: '4px', position: 'relative', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: profile?.bmi ? `${Math.min((profile.bmi / 40) * 100, 100)}%` : '0%',
                        backgroundColor: !profile?.bmi ? '#cbd5e1' : (profile.bmi < 18.5 ? '#ed6c02' : (profile.bmi < 25 ? '#2e7d32' : '#d32f2f')),
                        borderRadius: '4px',
                        transition: 'width 1s ease-in-out'
                      }}></div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
                      <span style={{ fontSize: '10px', color: '#94a3b8', fontWeight: '600' }}>15.0</span>
                      <span style={{ fontSize: '10px', color: '#94a3b8', fontWeight: '600' }}>40.0+</span>
                    </div>
                  </div>
                  <p style={{ margin: 0, fontSize: '13px', color: '#64748b', lineHeight: '1.5', maxWidth: '300px' }}>
                    {profile?.bmi
                      ? (profile.bmi < 25 && profile.bmi >= 18.5
                        ? "Great job! Your BMI is in the healthy range. Maintain your routine to stay fit."
                        : "Consider consulting your trainer to adjust your program based on your healthy goals.")
                      : "Sync your height and weight to see your health status and tailored advice."}
                  </p>
                </div>

                {/* Secondary Stats Vertical List */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '15px',
                  paddingLeft: '30px',
                  borderLeft: '1px solid #e2e8f0'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FaRulerVertical />
                    </div>
                    <div>
                      <p style={{ margin: 0, fontSize: '10px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' }}>Height</p>
                      <h4 style={{ margin: 0, fontSize: '17px', fontWeight: '800', color: '#1e293b' }}>{profile?.height ? `${profile.height} cm` : "--"}</h4>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#f0fdf4', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FaWeight />
                    </div>
                    <div>
                      <p style={{ margin: 0, fontSize: '10px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' }}>Weight</p>
                      <h4 style={{ margin: 0, fontSize: '17px', fontWeight: '800', color: '#1e293b' }}>{profile?.weight ? `${profile.weight} kg` : "--"}</h4>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* 🏆 Current Program Hero Section */}
          {activeEnrollment && activeProgramDetails && (
            <div style={{
              ...styles.activeContainer,
              background: activeProgramDetails.bg,
              padding: '40px',
              textAlign: 'left',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '30px',
              alignItems: 'center',
              position: 'relative',
              overflow: 'hidden'
            }}>
              {/* Decorative Icon Background */}
              <div style={{
                position: 'absolute',
                right: '-20px',
                bottom: '-20px',
                fontSize: '150px',
                opacity: 0.1,
                transform: 'rotate(-15deg)',
                color: '#000'
              }}>
                {activeProgramDetails.icon}
              </div>

              <div style={{
                fontSize: '60px',
                color: activeProgramDetails.btn,
                backgroundColor: 'rgba(255,255,255,0.3)',
                padding: '20px',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backdropFilter: 'blur(5px)'
              }}>
                {activeProgramDetails.icon}
              </div>

              <div style={{ flex: '1 1 300px', zIndex: 1, position: 'relative' }}>
                <p style={{
                  fontSize: '14px',
                  fontWeight: '700',
                  color: activeProgramDetails.btn,
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                  marginBottom: '10px'
                }}>Your Personalized Journey</p>
                <h2 style={{
                  fontSize: '42px',
                  margin: '0 0 15px 0',
                  color: '#0f172a',
                  fontWeight: '900',
                  letterSpacing: '-1px',
                  lineHeight: '1.1'
                }}>{activeEnrollment.program_name}</h2>
                <div style={{
                  height: '4px',
                  width: '600px',
                  maxWidth: '100%',
                  backgroundColor: activeProgramDetails.btn,
                  borderRadius: '2px',
                  marginBottom: '20px'
                }}></div>
                <p style={{
                  fontSize: '17px',
                  color: '#475569',
                  lineHeight: '1.7',
                  maxWidth: '550px',
                  margin: 0,
                  fontWeight: '500'
                }}>{activeProgramDetails.description}</p>
              </div>

              <div style={{
                zIndex: 1,
                display: 'flex',
                gap: '20px',
                flexWrap: 'wrap',
                marginTop: '10px'
              }}>
                <button
                  onClick={() => navigate("/programs", { state: { selectProgram: activeEnrollment.program_name } })}
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.8)',
                    color: '#1e293b',
                    padding: '12px 28px',
                    borderRadius: '40px',
                    border: `1px solid #e2e8f0`,
                    fontWeight: '700',
                    fontSize: '14px',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    backdropFilter: 'blur(4px)'
                  }}
                >
                  Program Guide
                </button>
                <button
                  onClick={() => navigate("/program-content")}
                  style={{
                    backgroundColor: activeProgramDetails.btn,
                    color: 'white',
                    padding: '12px 30px',
                    borderRadius: '40px',
                    border: 'none',
                    fontWeight: '700',
                    fontSize: '14px',
                    cursor: 'pointer',
                    boxShadow: `0 10px 25px ${activeProgramDetails.btn}40`,
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                  Daily Training Plan
                </button>
                <button
                  onClick={() => navigate("/progress")}
                  style={{
                    backgroundColor: '#1e293b',
                    color: 'white',
                    padding: '12px 30px',
                    borderRadius: '40px',
                    border: 'none',
                    fontWeight: '700',
                    fontSize: '14px',
                    cursor: 'pointer',
                    boxShadow: `0 10px 25px rgba(0,0,0,0.1)`,
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                  Health Progress
                </button>
              </div>
            </div>
          )}

          {/* 🎟️ Member Access Center (Unified QR & Pass) */}
          {activeEnrollment && (
            <div style={{
              ...styles.activeContainer,
              marginTop: '0',
              padding: '40px',
              display: 'flex',
              flexDirection: 'column',
              gap: '30px'
            }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '30px', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ flex: '1 1 300px' }}>
                  <h2 style={{ ...styles.activeTitle, fontSize: '32px', marginBottom: '10px' }}>Member Access</h2>
                  <p style={{ color: '#64748b', fontSize: '16px', fontWeight: '500', margin: '0 0 25px 0' }}>
                    Scan your digital pass to check in and maintain your workout streak.
                  </p>

                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '15px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                      <span style={{
                        padding: '6px 16px',
                        borderRadius: '20px',
                        backgroundColor: !activeEnrollment.is_active ? '#fff3e0' : (accessInfo?.access ? '#e8f5e9' : '#ffebee'),
                        color: !activeEnrollment.is_active ? '#ef6c00' : (accessInfo?.access ? '#2e7d32' : '#c62828'),
                        fontWeight: '800',
                        fontSize: '13px',
                        letterSpacing: '0.5px',
                        border: `1px solid ${!activeEnrollment.is_active ? '#ffe0b2' : (accessInfo?.access ? '#c8e6c9' : '#ffcdd2')}`
                      }}>
                        {!activeEnrollment.is_active ? "PENDING PAYMENT" : (accessInfo?.access ? "ACTIVE MEMBERSHIP" : "MEMBERSHIP EXPIRED")}
                      </span>
                      {activeEnrollment.is_active && activeEnrollment.end_date && (
                        <p style={{ margin: 0, fontSize: '15px', color: '#475569', fontWeight: '600' }}>
                          Ends: <strong>{new Date(activeEnrollment.end_date).toLocaleDateString()}</strong>
                        </p>
                      )}
                    </div>

                    {!activeEnrollment.is_active && (
                      <button
                        onClick={handlePayNow}
                        style={{
                          width: 'fit-content',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          padding: '14px 28px',
                          backgroundColor: '#ef6c00',
                          color: 'white',
                          border: 'none',
                          borderRadius: '30px',
                          fontSize: '15px',
                          fontWeight: '800',
                          cursor: 'pointer',
                          boxShadow: '0 10px 25px rgba(239, 108, 0, 0.3)',
                          transition: 'transform 0.2s'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                        onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                      >
                        <FaCreditCard /> ACTIVATE NOW
                      </button>
                    )}
                  </div>
                </div>

                {/* Digital Pass Card */}
                <div id="digital-pass-card" style={{
                  width: '360px',
                  minHeight: '220px',
                  borderRadius: '32px',
                  background: accessInfo?.access ? 'linear-gradient(135deg, #0f172a, #1 e293b)' : '#64748b',
                  color: 'white',
                  padding: '30px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '20px',
                  boxShadow: '0 25px 60px rgba(0,0,0,0.25)',
                  position: 'relative',
                  overflow: 'hidden',
                  border: '1px solid rgba(255,255,255,0.1)'
                }}>
                  {/* Streak Badge */}
                  {accessInfo?.streak > 0 && (
                    <div style={{
                      position: 'absolute',
                      bottom: '25px',
                      right: '25px',
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      padding: '8px 16px',
                      borderRadius: '16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      backdropFilter: 'blur(12px)',
                      border: '1px solid rgba(255,255,255,0.1)'
                    }}>
                      <FaFireAlt style={{ color: '#fbbf24', fontSize: '18px' }} />
                      <span style={{ fontWeight: '900', fontSize: '16px', letterSpacing: '0.5px' }}>{accessInfo.streak} STREAK</span>
                    </div>
                  )}

                  <div style={{ zIndex: 1 }}>
                    <p style={{ margin: 0, fontSize: '12px', opacity: 0.5, letterSpacing: '2.5px', fontWeight: '800' }}>MEMBERSHIP PASS</p>
                    <h3 style={{ margin: '6px 0 0', fontSize: '24px', fontWeight: '900', letterSpacing: '-0.5px' }}>{activeEnrollment.program_name}</h3>
                  </div>

                  <div style={{ display: 'flex', gap: '25px', alignItems: 'center', zIndex: 1 }}>
                    {/* QR Code Section */}
                    <div style={{
                      backgroundColor: 'white',
                      padding: '10px',
                      borderRadius: '20px',
                      boxShadow: '0 10px 20px rgba(0,0,0,0.2)',
                      width: '120px',
                      height: '120px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      {accessInfo?.access_token ? (
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(accessInfo.access_token)}&bgcolor=ffffff&color=0f172a&margin=1`}
                          alt="Access QR"
                          style={{ width: '100px', height: '100px', display: 'block' }}
                        />
                      ) : (
                        <FaBolt style={{ opacity: 0.1, fontSize: '50px', color: '#0f172a' }} />
                      )}
                    </div>

                    <div style={{ flex: 1 }}>
                      {accessInfo?.access && activeEnrollment.is_present_today && (
                        <div style={{
                          padding: '12px 20px',
                          backgroundColor: '#059669',
                          color: 'white',
                          borderRadius: '16px',
                          fontSize: '14px',
                          fontWeight: '900',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '10px',
                          boxShadow: '0 8px 20px rgba(5, 150, 105, 0.3)'
                        }}>
                          <FaCheckCircle /> CHECKED IN TODAY
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Staff Info Card */}
              <div style={{
                ...styles.staffCard,
                backgroundColor: '#fff',
                border: '1px solid #e2e8f0',
                padding: '30px',
                borderRadius: '28px'
              }}>
                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '18px',
                  backgroundColor: '#f1f5f9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '28px',
                  color: '#1e293b',
                  overflow: 'hidden'
                }}>
                  {activeEnrollment.staff_profile_picture ? (
                    <img
                      src={activeEnrollment.staff_profile_picture.startsWith('http') ? activeEnrollment.staff_profile_picture : `${config.BASE_URL}${activeEnrollment.staff_profile_picture}`}
                      alt="Instructor"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <FaUserTie />
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={styles.staffLabel}>Primary Instructor</p>
                  <h3 style={{ ...styles.staffName, fontSize: '24px' }}>{activeEnrollment.staff_username}</h3>
                  <p style={{ ...styles.staffDesc, fontSize: '15px', color: '#64748b' }}>
                    Successfully assigned to your transformation journey. Check in for your latest diet and workout tweaks.
                  </p>
                </div>
                <button
                  onClick={() => navigate("/programs")}
                  style={{
                    padding: '10px 24px',
                    borderRadius: '14px',
                    border: '1px solid #e2e8f0',
                    color: '#1e293b',
                    backgroundColor: 'white',
                    fontSize: '14px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                  onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'white'}
                >
                  Details
                </button>
              </div>
            </div>
          )}

          {/* 📅 My Booked Classes */}
          {
            bookedClasses.length > 0 && (
              <div style={{ ...styles.activeContainer, marginTop: '0', marginBottom: '40px' }}>
                <h2 style={{ ...styles.activeTitle, fontSize: '20px', marginBottom: '15px' }}>My Active Classes</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '15px' }}>
                  {bookedClasses.map((booking) => (
                    <div key={booking.id} style={{
                      padding: '20px',
                      backgroundColor: '#fff',
                      borderRadius: '16px',
                      border: '1px solid #e2e8f0',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      position: 'relative',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.03)'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <h4 style={{ margin: 0, color: '#0f172a', fontSize: '16px', fontWeight: '800' }}>{booking.class_name}</h4>
                        <span style={{
                          fontSize: '10px',
                          fontWeight: '800',
                          color: booking.status === 'active' ? '#2e7d32' : (booking.status === 'attended' ? '#1976d2' : '#64748b'),
                          backgroundColor: booking.status === 'active' ? '#e8f5e9' : (booking.status === 'attended' ? '#e3f2fd' : '#f1f5f9'),
                          padding: '4px 8px',
                          borderRadius: '8px'
                        }}>
                          {booking.status === 'attended' ? 'PRESENT' : booking.status.toUpperCase()}
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <p style={{ margin: 0, fontSize: '13px', color: '#475569', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <FaBolt size={10} color="#1976d2" /> {booking.class_days} @ {booking.class_time}
                        </p>
                        <p style={{ margin: 0, fontSize: '13px', color: '#64748b', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          👤 Instructor: {booking.instructor_name}
                        </p>
                        <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8' }}>
                          Validity: {new Date(booking.class_start_date).toLocaleDateString()} - {new Date(booking.class_end_date).toLocaleDateString()}
                        </p>
                      </div>

                      {booking.status === 'active' && (
                        <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed #e2e8f0', display: 'flex', gap: '10px' }}>
                          <button
                            onClick={() => handleFetchSessions(booking)}
                            style={{
                              backgroundColor: '#f1f5f9',
                              color: '#475569',
                              border: 'none',
                              padding: '6px 12px',
                              borderRadius: '6px',
                              fontSize: '11px',
                              fontWeight: '700',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '5px'
                            }}
                          >
                            <FaCalendarAlt size={12} /> View Sessions
                          </button>
                          <button
                            onClick={() => handleCancelBooking(booking.id)}
                            style={{
                              backgroundColor: 'transparent',
                              color: '#ef4444',
                              border: 'none',
                              padding: '6px 0',
                              fontSize: '11px',
                              fontWeight: '700',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '5px'
                            }}
                          >
                            Cancel Booking
                          </button>
                        </div>
                      )}
                      {booking.status === 'attended' && (
                        <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed #e2e8f0' }}>
                          <button
                            onClick={() => handleFetchSessions(booking)}
                            style={{
                              backgroundColor: '#e3f2fd',
                              color: '#1976d2',
                              border: 'none',
                              padding: '6px 12px',
                              borderRadius: '6px',
                              fontSize: '11px',
                              fontWeight: '700',
                              cursor: 'pointer',
                              width: '100%',
                              display: 'flex',
                              justifyContent: 'center',
                              alignItems: 'center',
                              gap: '5px'
                            }}
                          >
                            <FaCalendarAlt size={12} /> View Session History
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )
          }

          {/* 📅 Attendance History Section */}
          {
            attendanceHistory.length > 0 && (
              <div style={{ ...styles.activeContainer, marginTop: 0 }}>
                <h2 style={{ ...styles.activeTitle, fontSize: '20px', marginBottom: '15px' }}>Your Recent Visits</h2>
                {isGracePeriod && (
                  <div style={{
                    padding: '10px 16px',
                    backgroundColor: '#fff8e1',
                    border: '1px solid #ffe082',
                    borderRadius: '10px',
                    marginBottom: '12px',
                    fontSize: '13px',
                    color: '#7c4a00',
                    fontWeight: '600'
                  }}>
                    ⚠️ You are in a grace period — your membership has expired. Please renew to maintain full access.
                  </div>
                )}
                <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '10px' }}>
                  {attendanceHistory.slice(0, 10).map((visit) => (
                    <div key={visit.id} style={{
                      minWidth: '120px',
                      padding: '10px',
                      backgroundColor: '#f8f9fa',
                      borderRadius: '10px',
                      border: '1px solid #eee',
                      textAlign: 'center'
                    }}>
                      <FaCheckCircle style={{ color: '#4caf50', marginBottom: '5px' }} />
                      <p style={{ margin: 0, fontSize: '12px', fontWeight: 'bold' }}>
                        {new Date(visit.check_in_time).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
                      </p>
                      <p style={{ margin: 0, fontSize: '10px', color: '#888' }}>
                        {new Date(visit.check_in_time).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      {visit.gym_class_name && (
                        <p style={{
                          margin: '4px 0 0 0',
                          fontSize: '9px',
                          fontWeight: '700',
                          color: visit.gym_class_name === 'General Gym' ? '#64748b' : '#1976d2',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px'
                        }}>
                          {visit.gym_class_name}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )
          }

          {!hasAnyEnrollment && (
            <>
              <p style={styles.subheading}>
                {accessInfo?.message?.includes("Expired") ? "Your membership has expired. Pick a new program!" : "Pick a program that matches your goal"}
              </p>
              <div style={styles.grid}>
                {programs.map((program, index) => (
                  <div
                    key={index}
                    style={{ ...styles.card, background: program.bg }}
                  >
                    <div style={styles.icon}>{program.icon}</div>
                    <h3 style={styles.cardTitle}>{program.title}</h3>
                    <p style={styles.cardDesc}>{program.description}</p>
                    <button
                      style={{ ...styles.button, backgroundColor: program.btn }}
                      onClick={() => navigate(program.path)}
                    >
                      Enroll
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* 🧾 Transaction History Section */}
          <TransactionHistory transactions={transactions} />
        </>
      )}

      {/* 🩺 Health Metrics Modal */}
      {
        showMetricsModal && (
          <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(5px)'
          }}>
            <div style={{
              backgroundColor: '#fff',
              padding: '40px',
              borderRadius: '24px',
              width: '100%',
              maxWidth: '400px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.2)',
              animation: 'slideDown 0.3s ease-out'
            }}>
              <h2 style={{ margin: '0 0 10px 0', fontSize: '24px', fontWeight: '800' }}>Update Health Stats</h2>
              <p style={{ margin: '0 0 25px 0', color: '#64748b', fontSize: '14px' }}>Keep your metrics accurate for better training results.</p>

              <form onSubmit={handleUpdateMetrics} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '700', color: '#475569' }}>HEIGHT (CM)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={metricsData.height}
                    onChange={(e) => setMetricsData({ ...metricsData, height: e.target.value })}
                    placeholder="e.g. 175"
                    style={styles.modalInput}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '700', color: '#475569' }}>WEIGHT (KG)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={metricsData.weight}
                    onChange={(e) => setMetricsData({ ...metricsData, weight: e.target.value })}
                    placeholder="e.g. 70"
                    style={styles.modalInput}
                  />
                </div>

                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    style={{
                      flex: 1,
                      padding: '12px',
                      backgroundColor: '#1e293b',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '12px',
                      fontSize: '14px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    {actionLoading ? 'Updating...' : 'Save Metrics'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMetricsModal(false)}
                    style={{
                      padding: '12px 20px',
                      backgroundColor: '#f1f5f9',
                      color: '#64748b',
                      border: 'none',
                      borderRadius: '12px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )
      }
      {/* Sessions Modal */}
      {showSessionsModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1100,
          backdropFilter: 'blur(5px)'
        }}>
          <div style={{
            backgroundColor: 'white',
            width: '90%',
            maxWidth: '500px',
            borderRadius: '24px',
            padding: '30px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
            maxHeight: '80vh',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '800', color: '#1e293b' }}>
                {activeBookingName} - Sessions
              </h3>
              <button
                onClick={() => setShowSessionsModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '24px', color: '#64748b' }}
              >
                &times;
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', paddingRight: '10px' }}>
              {loadingSessions ? (
                <div style={{ padding: '40px', textAlign: 'center' }}>Loading sessions...</div>
              ) : selectedBookingSessions.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  {selectedBookingSessions.map((session) => (
                    <div key={session.id} style={{
                      padding: '15px',
                      borderRadius: '16px',
                      backgroundColor: '#f8fafc',
                      border: '1px solid #f1f5f9',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: '700', color: '#334155', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <FaCalendarAlt size={12} color="#64748b" /> {new Date(session.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <FaClock size={12} color="#94a3b8" /> {session.start_time.slice(0, 5)} - {session.end_time?.slice(0, 5) || '--:--'}
                        </div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        {session.is_cancelled ? (
                          <span style={{ fontSize: '10px', fontWeight: '800', backgroundColor: '#fee2e2', color: '#ef4444', padding: '4px 8px', borderRadius: '6px' }}>
                            CANCELLED
                          </span>
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            {session.attendance_status === 'present' || session.attendance_status === 'attended' ? (
                              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: '800', color: '#10b981' }}>
                                <FaCheck size={10} /> PRESENT
                              </span>
                            ) : session.attendance_status === 'absent' ? (
                              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: '800', color: '#ef4444' }}>
                                <FaTimes size={10} /> ABSENT
                              </span>
                            ) : (
                              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: '800', color: '#94a3b8' }}>
                                <FaHourglassHalf size={10} /> PENDING
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>No sessions found for this class.</div>
              )}
            </div>

            <button
              onClick={() => setShowSessionsModal(false)}
              style={{
                marginTop: '25px',
                backgroundColor: '#1e293b',
                color: 'white',
                border: 'none',
                padding: '14px',
                borderRadius: '14px',
                fontWeight: '700',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div >
  );
};


const styles = {
  page: {
    minHeight: "100vh",
    padding: "50px 30px",
    backgroundColor: "#f4f6f8",
  },
  heading: {
    textAlign: "center",
    fontSize: "34px",
    marginBottom: "8px",
    color: "#222",
  },
  subheading: {
    textAlign: "center",
    marginBottom: "40px",
    color: "#666",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "30px",
    maxWidth: "1200px",
    margin: "0 auto",
  },
  card: {
    borderRadius: "18px",
    padding: "30px 25px",
    textAlign: "center",
    boxShadow: "0 12px 25px rgba(0,0,0,0.12)",
    transition: "transform 0.25s ease",
  },
  icon: {
    fontSize: "44px",
    marginBottom: "15px",
    color: "#333",
  },
  cardTitle: {
    fontSize: "22px",
    marginBottom: "10px",
    color: "#222",
  },
  cardDesc: {
    fontSize: "14px",
    marginBottom: "22px",
    color: "#444",
  },
  button: {
    padding: "10px 26px",
    border: "none",
    borderRadius: "20px",
    color: "#fff",
    fontWeight: "600",
    cursor: "pointer",
  },
  activeContainer: {
    maxWidth: "900px",
    margin: "0 auto 40px",
    padding: "35px",
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    backdropFilter: "blur(10px)",
    borderRadius: "24px",
    boxShadow: "0 10px 40px rgba(0,0,0,0.06)",
    border: "1px solid rgba(255, 255, 255, 0.3)",
  },
  activeTitle: {
    fontSize: "26px",
    fontWeight: "800",
    margin: 0,
    color: "#1a237e",
    letterSpacing: "-0.5px",
  },
  staffCard: {
    display: "flex",
    alignItems: "center",
    gap: "24px",
    padding: "25px",
    backgroundColor: "#fff",
    border: "1px solid #edf2f7",
    borderRadius: "20px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
    transition: "transform 0.3s ease",
  },
  staffLabel: {
    fontSize: "11px",
    textTransform: "uppercase",
    letterSpacing: "1.5px",
    fontWeight: "700",
    color: "#94a3b8",
    margin: "0 0 4px",
  },
  staffName: {
    fontSize: "22px",
    fontWeight: "800",
    margin: 0,
    color: "#1e293b",
  },
  staffDesc: {
    fontSize: "14px",
    margin: "6px 0 0",
    color: "#64748b",
    lineHeight: "1.6",
  },
  renewalBanner: {
    maxWidth: "900px",
    margin: "0 auto 30px auto",
    padding: "18px 30px",
    backgroundColor: "#fffbeb",
    border: "1px solid #fde68a",
    borderRadius: "20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    boxShadow: "0 8px 20px rgba(251, 192, 45, 0.1)",
  }
};

export default UserDashboard;
