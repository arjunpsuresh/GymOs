import { useNavigate } from "react-router-dom";
import { FaArrowRight, FaPlay } from "react-icons/fa";

function Hero() {
  const navigate = useNavigate();

  return (
    <section style={styles.hero}>
      {/* Mesh Gradient Background */}
      <div style={styles.meshBg}></div>
      <div style={styles.overlay}></div>

      <div style={styles.content}>
        <div style={styles.badge}>
          <span style={styles.badgeDot}></span>
          24/7 Premium Access Now Open
        </div>

        <h1 style={styles.h1}>
          Push Beyond <br />
          <span style={styles.highlight}>Your Limits</span>
        </h1>

        <p style={styles.subtitle}>
          Master your physique with elite coaching and state-of-the-art facilities designed for high-performance athletes.
        </p>

        <div style={styles.btnContainer}>
          <button
            style={styles.btnPrimary}
            onMouseOver={(e) => Object.assign(e.currentTarget.style, styles.btnPrimaryHover)}
            onMouseOut={(e) => Object.assign(e.currentTarget.style, styles.btnPrimary)}
            onClick={() => navigate("/register")}
          >
            Start Training <FaArrowRight style={{ marginLeft: "10px" }} />
          </button>

          <button
            style={styles.btnSecondary}
            onMouseOver={(e) => Object.assign(e.currentTarget.style, styles.btnSecondaryHover)}
            onMouseOut={(e) => Object.assign(e.currentTarget.style, styles.btnSecondary)}
          >
            <div style={styles.playCircle}><FaPlay size={12} /></div>
            Watch Story
          </button>
        </div>

        <div style={styles.stats}>
          <div style={styles.statItem}>
            <span style={styles.statNum}>15k+</span>
            <span style={styles.statLabel}>Active Members</span>
          </div>
          <div style={styles.divider}></div>
          <div style={styles.statItem}>
            <span style={styles.statNum}>150+</span>
            <span style={styles.statLabel}>Expert Trainers</span>
          </div>
          <div style={styles.divider}></div>
          <div style={styles.statItem}>
            <span style={styles.statNum}>98%</span>
            <span style={styles.statLabel}>Success Rate</span>
          </div>
        </div>
      </div>
    </section>
  );
}

const styles = {
  hero: {
    minHeight: "100vh",
    position: "relative",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "120px 20px",
    background: "#0a0a0a",
    overflow: "hidden",
    color: "#fff",
  },
  meshBg: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: `
      radial-gradient(at 0% 0%, hsla(253,16%,7%,1) 0, transparent 50%), 
      radial-gradient(at 50% 0%, hsla(225,39%,30%,1) 0, transparent 50%), 
      radial-gradient(at 100% 0%, hsla(339,49%,30%,1) 0, transparent 50%), 
      radial-gradient(at 50% 100%, hsla(339,49%,30%,1) 0, transparent 50%), 
      radial-gradient(at 0% 100%, hsla(225,39%,30%,1) 0, transparent 50%)
    `,
    filter: "blur(100px)",
    opacity: 0.6,
    zIndex: 0,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(10, 10, 10, 0.4)",
    zIndex: 1,
  },
  content: {
    maxWidth: "1000px",
    width: "100%",
    textAlign: "center",
    zIndex: 10,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "10px",
    padding: "8px 16px",
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "100px",
    fontSize: "13px",
    fontWeight: "600",
    color: "rgba(255, 255, 255, 0.8)",
    marginBottom: "30px",
    backdropFilter: "blur(10px)",
  },
  badgeDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    backgroundColor: "#ff6b35",
    boxShadow: "0 0 10px #ff6b35",
  },
  h1: {
    fontFamily: "'Outfit', sans-serif",
    fontSize: "clamp(48px, 8vw, 96px)",
    lineHeight: "1",
    fontWeight: "800",
    marginBottom: "30px",
    letterSpacing: "-2px",
  },
  highlight: {
    color: "transparent",
    WebkitTextStroke: "1px rgba(255, 255, 255, 0.3)",
    textShadow: "0 0 30px rgba(255, 107, 53, 0.2)",
    background: "linear-gradient(90deg, #ff6b35, #ff9e7d)",
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
  },
  subtitle: {
    fontSize: "clamp(18px, 2vw, 22px)",
    color: "rgba(255, 255, 255, 0.6)",
    maxWidth: "600px",
    lineHeight: "1.6",
    marginBottom: "50px",
  },
  btnContainer: {
    display: "flex",
    gap: "20px",
    marginBottom: "80px",
  },
  btnPrimary: {
    padding: "18px 36px",
    background: "#ff6b35",
    color: "#fff",
    border: "none",
    borderRadius: "12px",
    fontSize: "18px",
    fontWeight: "700",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    boxShadow: "0 10px 30px rgba(255, 107, 53, 0.3)",
  },
  btnPrimaryHover: {
    background: "#ff8452",
    transform: "translateY(-2px)",
  },
  btnSecondary: {
    padding: "18px 36px",
    background: "rgba(255, 255, 255, 0.05)",
    color: "#fff",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "12px",
    fontSize: "18px",
    fontWeight: "700",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    backdropFilter: "blur(10px)",
  },
  btnSecondaryHover: {
    background: "rgba(255, 255, 255, 0.1)",
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  playCircle: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    backgroundColor: "#ff6b35",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: "2px",
  },
  stats: {
    display: "flex",
    alignItems: "center",
    gap: "40px",
    padding: "30px 60px",
    background: "rgba(255, 255, 255, 0.03)",
    borderRadius: "24px",
    border: "1px solid rgba(255, 255, 255, 0.05)",
    backdropFilter: "blur(20px)",
  },
  statItem: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  statNum: {
    fontSize: "24px",
    fontWeight: "800",
    color: "#fff",
  },
  statLabel: {
    fontSize: "13px",
    color: "rgba(255, 255, 255, 0.4)",
    textTransform: "uppercase",
    letterSpacing: "1px",
  },
  divider: {
    width: "1px",
    height: "40px",
    background: "rgba(255, 255, 255, 0.1)",
  }
};

export default Hero;
