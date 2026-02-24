import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Box, Rating, Typography } from "@mui/material";
import ProgramReviews from "../components/ProgramReviews";
import config from "../config";

function Programs() {
  const [programs, setPrograms] = useState([]);
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hasActiveEnrollment, setHasActiveEnrollment] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchPrograms();
    if (token) {
      checkEnrollmentStatus();
    }
  }, []);

  useEffect(() => {
    if (programs.length > 0 && location.state?.selectProgram) {
      const prog = programs.find(p => p.title === location.state.selectProgram);
      if (prog) {
        setSelectedProgram(prog.id);
        // Optional: clear state so it doesn't re-select on every render/re-visit
        window.history.replaceState({}, document.title);
      }
    }
  }, [programs, location.state]);

  const checkEnrollmentStatus = async () => {
    try {
      const res = await fetch(`${config.API_URL}/enroll/`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const active = Array.isArray(data) && data.some(e => e.is_active);
        setHasActiveEnrollment(active);
      }
    } catch (err) {
      console.error("Enrollment check failed", err);
    }
  };

  const fetchPrograms = async () => {
    try {
      const res = await fetch(`${config.API_URL}/programs/`);
      if (!res.ok) throw new Error("Failed to fetch programs");
      const data = await res.json();
      setPrograms(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load programs. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ ...styles.container, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <h2>Loading programs...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ ...styles.container, textAlign: 'center', padding: '100px' }}>
        <h2 style={{ color: 'red' }}>{error}</h2>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Mesh Gradient Overlay */}
      <div style={styles.meshBg}></div>

      <section style={styles.header}>
        <div style={styles.badge}>Elite Curriculum</div>
        <h1 style={styles.title}>
          Performance <br />
          <span style={styles.accent}>Programs</span>
        </h1>
        <p style={styles.subtitle}>
          Scientifically engineered training protocols designed to unlock <br />
          unprecedented human potential.
        </p>
      </section>

      <section style={styles.programsGrid}>
        {programs.map((program) => (
          <div
            key={program.id}
            style={{
              ...styles.programCard,
              ...(selectedProgram === program.id && styles.programCardActive)
            }}
            onClick={() => setSelectedProgram(selectedProgram === program.id ? null : program.id)}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <h3 style={styles.programTitle}>{program.title}</h3>
              {program.average_rating > 0 && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Rating value={program.average_rating} readOnly size="small" precision={0.5} sx={{ color: '#ff6b35' }} />
                </Box>
              )}
            </Box>

            <div style={styles.meta}>
              {program.title === "30-Day Transformation Challenge" && (
                <span style={styles.duration}>⏱️ {program.duration}</span>
              )}
              <span style={styles.level}>📊 {program.level}</span>
            </div>

            <p style={styles.description}>{program.description}</p>

            <div style={styles.cardFooter}>
              <span style={{
                ...styles.expandLink,
                color: selectedProgram === program.id ? '#ff6b35' : 'rgba(255,255,255,0.4)'
              }}>
                {selectedProgram === program.id ? "View Less" : "Explore Details"}
                <span style={{ ...styles.arrow, transform: selectedProgram === program.id ? 'rotate(-90deg)' : 'none' }}>→</span>
              </span>
            </div>

            {selectedProgram === program.id && (
              <div style={styles.expandedContent} onClick={(e) => e.stopPropagation()}>
                <p style={styles.details}>{program.details}</p>
                <button
                  style={{
                    ...styles.enrollBtn,
                    ...(hasActiveEnrollment && styles.enrollBtnDisabled)
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (hasActiveEnrollment) {
                      alert("You already have an active program. Please manage it from your dashboard.");
                      return;
                    }
                    if (!token) {
                      navigate("/login");
                    } else {
                      navigate(`/enroll/${program.title}`);
                    }
                  }}
                  disabled={hasActiveEnrollment}
                >
                  {hasActiveEnrollment ? "Already Enrolled" : "Enroll Now"}
                </button>

                <div style={{ marginTop: '30px' }}>
                  <ProgramReviews
                    programId={program.id}
                    programTitle={program.title}
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "#0a0a0a",
    position: "relative",
    color: "#fff",
    overflow: "hidden",
  },
  meshBg: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: `
      radial-gradient(at 0% 0%, hsla(253,16%,7%,1) 0, transparent 50%), 
      radial-gradient(at 100% 0%, hsla(339,49%,30%,1) 0, transparent 50%), 
      radial-gradient(at 50% 100%, hsla(225,39%,30%,1) 0, transparent 50%)
    `,
    filter: "blur(80px)",
    opacity: 0.5,
    zIndex: 0,
  },
  header: {
    padding: "120px 20px 80px",
    textAlign: "center",
    position: "relative",
    zIndex: 1,
  },
  badge: {
    display: "inline-block",
    padding: "6px 12px",
    background: "rgba(255, 107, 53, 0.1)",
    border: "1px solid rgba(255, 107, 53, 0.2)",
    borderRadius: "100px",
    color: "#ff6b35",
    fontSize: "12px",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "2px",
    marginBottom: "20px",
  },
  title: {
    fontFamily: "'Outfit', sans-serif",
    fontSize: "clamp(40px, 8vw, 72px)",
    fontWeight: "900",
    lineHeight: "1",
    marginBottom: "30px",
    letterSpacing: "-2px",
  },
  accent: {
    color: "transparent",
    background: "linear-gradient(90deg, #ff6b35, #ff9e7d)",
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
  },
  subtitle: {
    fontSize: "18px",
    color: "rgba(255, 255, 255, 0.5)",
    maxWidth: "600px",
    margin: "0 auto",
    lineHeight: "1.6",
  },
  programsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
    gap: "30px",
    padding: "0 40px 100px",
    maxWidth: "1400px",
    margin: "0 auto",
    position: "relative",
    zIndex: 1,
  },
  programCard: {
    padding: "40px",
    background: "rgba(255, 255, 255, 0.03)",
    backdropFilter: "blur(20px)",
    borderRadius: "32px",
    border: "1px solid rgba(255, 255, 255, 0.05)",
    cursor: "pointer",
    transition: "all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
    display: "flex",
    flexDirection: "column",
  },
  programCardActive: {
    borderColor: "rgba(255, 107, 53, 0.3)",
    background: "rgba(255, 255, 255, 0.05)",
    transform: "translateY(-5px)",
    boxShadow: "0 20px 40px rgba(0,0,0,0.4)",
  },
  programTitle: {
    fontFamily: "'Outfit', sans-serif",
    fontSize: "28px",
    fontWeight: "800",
    color: "#fff",
    letterSpacing: "-0.5px",
  },
  meta: {
    display: "flex",
    gap: "12px",
    marginBottom: "20px",
  },
  duration: {
    background: "rgba(255, 255, 255, 0.05)",
    padding: "6px 14px",
    borderRadius: "100px",
    fontSize: "13px",
    color: "rgba(255, 255, 255, 0.7)",
    fontWeight: "600",
  },
  level: {
    background: "rgba(255, 107, 53, 0.1)",
    padding: "6px 14px",
    borderRadius: "100px",
    fontSize: "13px",
    color: "#ff6b35",
    fontWeight: "600",
  },
  description: {
    fontSize: "16px",
    color: "rgba(255, 255, 255, 0.5)",
    lineHeight: "1.7",
    margin: 0,
  },
  cardFooter: {
    marginTop: "25px",
  },
  expandLink: {
    fontSize: "14px",
    fontWeight: "700",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    transition: "all 0.3s ease",
  },
  arrow: {
    fontSize: "16px",
    transition: "transform 0.3s ease",
  },
  expandedContent: {
    marginTop: "30px",
    paddingTop: "30px",
    borderTop: "1px solid rgba(255, 255, 255, 0.1)",
  },
  details: {
    fontSize: "16px",
    color: "rgba(255, 255, 255, 0.7)",
    lineHeight: "1.8",
    marginBottom: "30px",
  },
  enrollBtn: {
    width: "100%",
    padding: "18px",
    background: "#ff6b35",
    color: "#fff",
    border: "none",
    borderRadius: "16px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "800",
    transition: "all 0.3s ease",
    boxShadow: "0 10px 20px rgba(255, 107, 53, 0.2)",
  },
  enrollBtnDisabled: {
    opacity: 0.5,
    cursor: "not-allowed",
    background: "rgba(255,255,255,0.1)",
    boxShadow: "none",
  }
};

export default Programs;
