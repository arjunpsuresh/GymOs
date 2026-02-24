import { useState, useEffect } from "react";
import config from "../config";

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
      <section style={styles.header}>
        <h1 style={styles.title}>Contact Us</h1>
        <p style={styles.subtitle}>Get in touch with our team</p>
      </section>

      <section style={styles.content}>
        <div style={styles.infoSection}>
          <h2 style={styles.sectionTitle}>Get In Touch</h2>
          <div style={styles.infoCards}>
            <div style={styles.infoCard}>
              <h3 style={styles.infoTitle}>📍 Address</h3>
              <p style={styles.infoText}>123 Fitness Street</p>
              <p style={styles.infoText}>Gym City, GC 12345</p>
            </div>
            <div style={styles.infoCard}>
              <h3 style={styles.infoTitle}>📞 Phone</h3>
              <p style={styles.infoText}>(555) 123-4567</p>
              <p style={styles.infoText}>(555) 123-4568</p>
            </div>
            <div style={styles.infoCard}>
              <h3 style={styles.infoTitle}>✉️ Email</h3>
              <p style={styles.infoText}>info@irongym.com</p>
              <p style={styles.infoText}>support@irongym.com</p>
            </div>
            <div style={styles.infoCard}>
              <h3 style={styles.infoTitle}>🕐 Hours</h3>
              {loadingTimings ? (
                <p style={styles.infoText}>Loading hours...</p>
              ) : gymTimings.length > 0 ? (
                gymTimings.map((t) => (
                  <p key={t.id} style={styles.infoText}>
                    {t.day}: {t.is_closed ? "Closed" : `${t.open_time?.substring(0, 5)} - ${t.close_time?.substring(0, 5)}`}
                  </p>
                ))
              ) : (
                <>
                  <p style={styles.infoText}>Mon - Fri: 6AM - 10PM</p>
                  <p style={styles.infoText}>Sat - Sun: 8AM - 8PM</p>
                </>
              )}
            </div>
          </div>
        </div>

        <div style={styles.formSection}>
          <h2 style={styles.sectionTitle}>Send us a Message</h2>
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Full Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                style={styles.input}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Email *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                style={styles.input}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Phone</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                style={styles.input}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Message *</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows="5"
                style={styles.textarea}
              />
            </div>
            <button type="submit" style={styles.submitBtn} disabled={isSubmitting}>
              {isSubmitting ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "#f5f5f5"
  },
  header: {
    background: "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)",
    color: "#fff",
    padding: "80px 40px",
    textAlign: "center"
  },
  title: {
    fontSize: "48px",
    fontWeight: "bold",
    marginBottom: "15px"
  },
  subtitle: {
    fontSize: "20px",
    color: "#ccc"
  },
  content: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "60px",
    padding: "60px 40px",
    maxWidth: "1200px",
    margin: "0 auto"
  },
  infoSection: {},
  sectionTitle: {
    fontSize: "32px",
    fontWeight: "bold",
    marginBottom: "30px",
    color: "#1a1a1a"
  },
  infoCards: {
    display: "grid",
    gap: "20px"
  },
  infoCard: {
    padding: "25px",
    background: "#fff",
    borderRadius: "10px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.1)"
  },
  infoTitle: {
    fontSize: "18px",
    fontWeight: "bold",
    marginBottom: "12px",
    color: "#ff6b35"
  },
  infoText: {
    margin: "5px 0",
    color: "#666",
    fontSize: "14px"
  },
  formSection: {},
  form: {
    background: "#fff",
    padding: "30px",
    borderRadius: "10px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.1)"
  },
  formGroup: {
    marginBottom: "20px"
  },
  label: {
    display: "block",
    marginBottom: "8px",
    fontWeight: "bold",
    color: "#1a1a1a"
  },
  input: {
    width: "100%",
    padding: "12px",
    border: "1px solid #ddd",
    borderRadius: "5px",
    fontSize: "14px",
    fontFamily: "inherit"
  },
  textarea: {
    width: "100%",
    padding: "12px",
    border: "1px solid #ddd",
    borderRadius: "5px",
    fontSize: "14px",
    fontFamily: "inherit",
    resize: "vertical"
  },
  submitBtn: {
    width: "100%",
    padding: "15px",
    background: "#ff6b35",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "bold",
    transition: "all 0.3s"
  },
  successMessage: {
    padding: "15px",
    background: "#d4edda",
    color: "#155724",
    borderRadius: "5px",
    marginBottom: "20px",
    fontWeight: "bold"
  }
};

export default Contact;
