import { useState, useEffect } from "react";
import config from "../config";
import {
  FaPhoneAlt,
  FaEnvelope,
  FaClock,
  FaPaperPlane,
  FaUser,
  FaPhone,
  FaComments
} from "react-icons/fa";

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [gymTimings, setGymTimings] = useState([]);
  const [loadingTimings, setLoadingTimings] = useState(true);

  useEffect(() => {
    const fetchTimings = async () => {
      try {
        const response = await fetch(`${config.API_URL}/gym-timings/`);
        if (response.ok) {
          const data = await response.json();
          setGymTimings(data);
        }
      } catch (error) {
        console.error("Error fetching timings:", error);
      } finally {
        setLoadingTimings(false);
      }
    };
    fetchTimings();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      alert("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`${config.API_URL}/contact/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert("Inquiry sent successfully!");
        setFormData({ name: "", email: "", phone: "", message: "" });
      } else {
        const errorData = await response.json();
        alert(errorData.message || "Failed to send inquiry. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting contact form:", error);
      alert("Something went wrong. Please check your connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      {/* 🚀 Modern Hero Section */}
      <section style={styles.header}>
        <div style={styles.headerOverlay}></div>
        <div style={styles.headerContent}>
          <h1 style={styles.title}>Get In Touch</h1>
          <p style={styles.subtitle}>Have questions? We're here to help you on your fitness journey.</p>
        </div>
      </section>

      <section style={styles.content}>
        {/* ℹ️ Info Section (Streamlined) */}
        <div style={styles.infoSection}>
          <h2 style={styles.sectionTitle}>Gym Hours</h2>
          <div style={styles.infoCards}>
            <div style={styles.infoCard}>
              <div style={styles.iconWrapper}><FaClock /></div>
              <div style={{ width: '100%' }}>
                <h3 style={styles.infoTitle}>Operating Schedule</h3>
                {loadingTimings ? (
                  <p style={styles.infoText}>Fetching schedule...</p>
                ) : gymTimings.length > 0 ? (
                  <div style={styles.timingGrid}>
                    {gymTimings.map((t) => (
                      <div key={t.id} style={styles.timingRow}>
                        <span style={styles.dayText}>{t.day}</span>
                        <span style={styles.timeText}>
                          {t.is_closed ? "Closed" : `${t.open_time?.substring(0, 5)} - ${t.close_time?.substring(0, 5)}`}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={styles.timingGrid}>
                    <div style={styles.timingRow}><span style={styles.dayText}>Mon - Fri</span><span style={styles.timeText}>6AM - 10PM</span></div>
                    <div style={styles.timingRow}><span style={styles.dayText}>Sat - Sun</span><span style={styles.timeText}>8AM - 8PM</span></div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 📮 Form Section */}
        <div style={styles.formSection}>
          <div style={styles.formCard}>
            <h2 style={{ ...styles.sectionTitle, marginBottom: '10px' }}>Direct Message</h2>
            <p style={{ color: '#64748b', marginBottom: '30px', fontSize: '15px' }}>
              Fill out the form below and our team will get back to you within 24 hours.
            </p>

            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.formGroup}>
                <label style={styles.label}><FaUser style={{ marginRight: '8px' }} /> Full Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Your Name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.dualGroup}>
                <div style={styles.formGroup}>
                  <label style={styles.label}><FaEnvelope style={{ marginRight: '8px' }} /> Email Address</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="email@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    style={styles.input}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}><FaPhone style={{ marginRight: '8px' }} /> Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="+1 (234) 567-890"
                    value={formData.phone}
                    onChange={handleChange}
                    style={styles.input}
                  />
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}><FaComments style={{ marginRight: '8px' }} /> Your Message</label>
                <textarea
                  name="message"
                  placeholder="Tell us how we can help..."
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows="4"
                  style={styles.textarea}
                />
              </div>

              <button type="submit" style={styles.submitBtn} disabled={isSubmitting}>
                {isSubmitting ? (
                  "Sending..."
                ) : (
                  <>
                    <FaPaperPlane style={{ marginRight: '10px' }} /> Send Message
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#f8fafc",
    fontFamily: "'Inter', sans-serif",
  },
  header: {
    position: 'relative',
    background: "url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80\u0026w=2070\u0026auto=format\u0026fit=crop') center/cover",
    height: "450px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    textAlign: "center",
    overflow: 'hidden',
  },
  headerOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    background: 'linear-gradient(to bottom, rgba(15, 23, 42, 0.8), rgba(15, 23, 42, 0.95))',
    zIndex: 1,
  },
  headerContent: {
    position: 'relative',
    zIndex: 2,
    maxWidth: '800px',
    padding: '0 20px',
  },
  title: {
    fontSize: "64px",
    fontWeight: "900",
    marginBottom: "20px",
    letterSpacing: "-2px",
    textTransform: 'uppercase',
  },
  subtitle: {
    fontSize: "22px",
    opacity: 0.9,
    fontWeight: "500",
    maxWidth: '600px',
    margin: '0 auto',
  },
  content: {
    display: "grid",
    gridTemplateColumns: "1fr 1.2fr",
    gap: "50px",
    padding: "80px 40px",
    maxWidth: "1300px",
    margin: "-100px auto 0",
    position: 'relative',
    zIndex: 10,
  },
  infoSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '30px',
  },
  sectionTitle: {
    fontSize: "36px",
    fontWeight: "900",
    color: "#0f172a",
    letterSpacing: "-1px",
  },
  infoCards: {
    display: "flex",
    flexDirection: "column",
    gap: "24px"
  },
  infoCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
    padding: "30px",
    background: "rgba(255, 255, 255, 0.8)",
    backdropFilter: 'blur(12px)',
    borderRadius: "24px",
    border: '1px solid rgba(255,255,255,0.5)',
    boxShadow: "0 20px 40px rgba(0,0,0,0.04)",
    transition: 'transform 0.3s ease',
  },
  iconWrapper: {
    width: '64px',
    height: '64px',
    borderRadius: '18px',
    background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '24px',
    color: '#fff',
    boxShadow: '0 10px 20px rgba(37, 99, 235, 0.2)',
  },
  infoTitle: {
    fontSize: "20px",
    fontWeight: "800",
    marginBottom: "8px",
    color: "#1e293b"
  },
  infoLink: {
    margin: "2px 0",
    color: "#475569",
    fontSize: "16px",
    fontWeight: '600',
  },
  infoText: {
    color: "#64748b",
    fontSize: "15px",
  },
  timingGrid: {
    marginTop: '15px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    borderTop: '1px dashed #e2e8f0',
    paddingTop: '15px',
  },
  timingRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '14px',
  },
  dayText: {
    fontWeight: '700',
    color: '#1e293b',
  },
  timeText: {
    color: '#64748b',
    fontWeight: '500',
  },
  formSection: {},
  formCard: {
    background: "#fff",
    padding: "50px",
    borderRadius: "32px",
    boxShadow: "0 30px 60px rgba(0,0,0,0.08)",
    border: '1px solid #f1f5f9',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  dualGroup: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '24px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: "13px",
    fontWeight: "800",
    color: "#475569",
    textTransform: 'uppercase',
    letterSpacing: '1px',
    display: 'flex',
    alignItems: 'center',
  },
  input: {
    width: "100%",
    padding: "16px 20px",
    backgroundColor: '#f8fafc',
    border: "1px solid #e2e8f0",
    borderRadius: "16px",
    fontSize: "15px",
    transition: "all 0.3s",
    outline: 'none',
  },
  textarea: {
    width: "100%",
    padding: "16px 20px",
    backgroundColor: '#f8fafc',
    border: "1px solid #e2e8f0",
    borderRadius: "16px",
    fontSize: "15px",
    transition: "all 0.3s",
    outline: 'none',
    resize: "none",
  },
  submitBtn: {
    width: "100%",
    padding: "18px",
    background: "linear-gradient(135deg, #0f172a, #1e293b)",
    color: "#fff",
    border: "none",
    borderRadius: "18px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "800",
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    boxShadow: '0 15px 30px rgba(15, 23, 42, 0.2)',
  },
};

export default Contact;
