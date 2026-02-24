import { useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  FaWeightHanging,
  FaRunning,
  FaUsers,
  FaBox,
  FaUserTie,
  FaSwimmingPool
} from "react-icons/fa";

function Services() {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const navigate = useNavigate();

  const services = [
    {
      icon: <FaWeightHanging />,
      title: "Strength Training",
      description: "Build raw power and lean muscle mass with our world-class equipment and tailored programs.",
      color: "#ff6b35",
      path: "/programs/muscle-gain"
    },
    {
      icon: <FaRunning />,
      title: "Cardio Excellence",
      description: "State-of-the-art endurance zones designed to incinerate fat and boost metabolic health.",
      color: "#42a5f5",
      path: "/programs/weight-loss"
    },
    {
      icon: <FaUsers />,
      title: "Group Energy",
      description: "High-octane community classes that push you to your peak through collective motivation.",
      color: "#9c27b0",
      path: "/classes"
    },
    {
      icon: <FaBox />,
      title: "Boxing Arena",
      description: "Master the art of combat and conditioning in our professional-grade striking sanctuary.",
      color: "#f44336",
      path: "/programs/athletic-training"
    },
    {
      icon: <FaUserTie />,
      title: "Elite Coaching",
      description: "Personalized mentorship from industry experts dedicated to your unique anatomical goals.",
      color: "#ffca28",
      path: "/contact"
    },
    {
      icon: <FaSwimmingPool />,
      title: "Recovery Suite",
      description: "Premium aquatic facilities and recovery zones to optimize your performance and healing.",
      color: "#26a69a",
      path: "/programs/yoga-wellness"
    }
  ];

  return (
    <section style={styles.services}>
      <div style={styles.container}>
        <div style={styles.header}>
          <span style={styles.upperTitle}>Expertise</span>
          <h2 style={styles.title}>Designed for <span style={styles.accent}>Performance</span></h2>
          <p style={styles.subtitle}>Our curriculum is engineered to deliver rapid, sustainable transformations.</p>
        </div>

        <div style={styles.grid}>
          {services.map((service, index) => (
            <div
              key={index}
              style={{
                ...styles.card,
                ...(hoveredIndex === index && styles.cardHover)
              }}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              onClick={() => navigate(service.path)}
            >
              <div style={{ ...styles.iconWrapper, backgroundColor: `${service.color}15`, color: service.color }}>
                {service.icon}
              </div>
              <h3 style={styles.cardTitle}>{service.title}</h3>
              <p style={styles.cardDesc}>{service.description}</p>
              <div style={styles.cardFooter}>
                <span style={{ ...styles.learnMore, color: hoveredIndex === index ? service.color : "#aaa" }}>
                  Learn More
                  <span style={{ ...styles.arrow, transform: hoveredIndex === index ? 'translateX(5px)' : 'none' }}>→</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const styles = {
  services: {
    padding: "120px 20px",
    background: "#ffffff",
    position: "relative",
  },
  container: {
    maxWidth: "1200px",
    margin: "0 auto",
  },
  header: {
    textAlign: "center",
    marginBottom: "80px",
  },
  upperTitle: {
    fontSize: "14px",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "3px",
    color: "#ff6b35",
    display: "block",
    marginBottom: "15px",
  },
  title: {
    fontFamily: "'Outfit', sans-serif",
    fontSize: "clamp(32px, 5vw, 48px)",
    fontWeight: "800",
    color: "#0a0a0a",
    marginBottom: "20px",
  },
  accent: {
    color: "#ff6b35",
  },
  subtitle: {
    fontSize: "18px",
    color: "#666",
    maxWidth: "600px",
    margin: "0 auto",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "30px",
  },
  card: {
    padding: "50px 40px",
    background: "#fff",
    borderRadius: "24px",
    border: "1px solid #f0f0f0",
    transition: "all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    position: "relative",
    overflow: "hidden",
  },
  cardHover: {
    transform: "translateY(-10px)",
    boxShadow: "0 20px 40px rgba(0,0,0,0.06)",
    borderColor: "#e0e0e0",
  },
  iconWrapper: {
    width: "70px",
    height: "70px",
    borderRadius: "18px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "32px",
    marginBottom: "10px",
    transition: "all 0.3s ease",
  },
  cardTitle: {
    fontFamily: "'Outfit', sans-serif",
    fontSize: "24px",
    fontWeight: "700",
    color: "#0a0a0a",
  },
  cardDesc: {
    fontSize: "16px",
    color: "#666",
    lineHeight: "1.7",
    margin: 0,
  },
  cardFooter: {
    marginTop: "auto",
    paddingTop: "20px",
  },
  learnMore: {
    fontSize: "15px",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    transition: "all 0.3s ease",
  },
  arrow: {
    transition: "transform 0.3s ease",
    display: "inline-block",
  }
};

export default Services;
