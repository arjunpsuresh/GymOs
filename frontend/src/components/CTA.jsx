import { useState } from "react";
import { FaArrowRight, FaEnvelope } from "react-icons/fa";

function CTA() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) {
      setSubmitted(true);
      setEmail("");
      setTimeout(() => setSubmitted(false), 4000);
    }
  };

  return (
    <section style={styles.cta}>
      <div style={styles.meshOverlay}></div>
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.content}>
            <span style={styles.upperTitle}>Limited Membership</span>
            <h2 style={styles.title}>Ready to Forge Your <br /><span style={styles.accent}>Elite Physique?</span></h2>
            <p style={styles.subtitle}>Join an exclusive community of dedicated high-performers. Start your 7-day trial today.</p>

            {submitted && (
              <div style={styles.successMsg}>
                <span style={styles.check}>✓</span> Invitation sent. Check your inbox.
              </div>
            )}

            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.inputWrapper}>
                <FaEnvelope style={styles.mailIcon} />
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={styles.input}
                />
              </div>
              <button type="submit" style={styles.btnPrimary}>
                Request Invite <FaArrowRight style={{ marginLeft: "10px" }} />
              </button>
            </form>

            <div style={styles.otherOptions}>
              <span style={styles.orText}>Already convinced?</span>
              <button
                style={styles.linkBtn}
                onClick={() => alert("Touring the facility...")}
              >
                Schedule Private Tour
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const styles = {
  cta: {
    padding: "100px 20px",
    background: "#0a0a0a",
    position: "relative",
    overflow: "hidden",
  },
  meshOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "radial-gradient(circle at 70% 30%, rgba(255, 107, 53, 0.15), transparent 50%)",
    zIndex: 1,
  },
  container: {
    maxWidth: "1100px",
    margin: "0 auto",
    position: "relative",
    zIndex: 2,
  },
  card: {
    background: "rgba(255, 255, 255, 0.03)",
    backdropFilter: "blur(20px)",
    borderRadius: "40px",
    padding: "80px 40px",
    border: "1px solid rgba(255, 255, 255, 0.05)",
    textAlign: "center",
  },
  content: {
    maxWidth: "700px",
    margin: "0 auto",
  },
  upperTitle: {
    fontSize: "13px",
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: "4px",
    color: "#ff6b35",
    marginBottom: "20px",
    display: "block",
  },
  title: {
    fontFamily: "'Outfit', sans-serif",
    fontSize: "clamp(32px, 5vw, 56px)",
    fontWeight: "900",
    color: "#fff",
    lineHeight: "1.1",
    marginBottom: "25px",
    letterSpacing: "-1px",
  },
  accent: {
    color: "#ff6b35",
  },
  subtitle: {
    fontSize: "18px",
    color: "rgba(255, 255, 255, 0.6)",
    marginBottom: "40px",
    lineHeight: "1.6",
  },
  successMsg: {
    background: "rgba(74, 222, 128, 0.1)",
    color: "#4ade80",
    padding: "12px 24px",
    borderRadius: "100px",
    display: "inline-flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "30px",
    fontSize: "15px",
    fontWeight: "600",
    border: "1px solid rgba(74, 222, 128, 0.2)",
  },
  check: {
    fontSize: "18px",
  },
  form: {
    display: "flex",
    gap: "15px",
    marginBottom: "40px",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  inputWrapper: {
    position: "relative",
    flex: "1",
    maxWidth: "400px",
    minWidth: "280px",
  },
  mailIcon: {
    position: "absolute",
    left: "20px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "rgba(255, 255, 255, 0.4)",
    fontSize: "18px",
  },
  input: {
    width: "100%",
    padding: "20px 20px 20px 55px",
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "16px",
    color: "#fff",
    fontSize: "16px",
    outline: "none",
    transition: "all 0.3s ease",
  },
  btnPrimary: {
    padding: "20px 40px",
    background: "#ff6b35",
    color: "#fff",
    border: "none",
    borderRadius: "16px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "800",
    transition: "all 0.3s ease",
    display: "flex",
    alignItems: "center",
    boxShadow: "0 10px 30px rgba(255, 107, 53, 0.3)",
  },
  otherOptions: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    fontSize: "15px",
  },
  orText: {
    color: "rgba(255, 255, 255, 0.4)",
  },
  linkBtn: {
    background: "none",
    border: "none",
    color: "#fff",
    fontWeight: "700",
    textDecoration: "underline",
    cursor: "pointer",
    padding: 0,
  }
};

export default CTA;
