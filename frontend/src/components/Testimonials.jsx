import { useState } from "react";
import { FaStar, FaQuoteLeft } from "react-icons/fa";

function Testimonials() {
  const [hoveredId, setHoveredId] = useState(null);

  const testimonials = [
    {
      id: 1,
      name: "John Smith",
      role: "Elite Athlete",
      initials: "JS",
      color: "#ff6b35",
      text: "Iron Gym transformed my ceiling. The expert metabolic coaching and recovery suite are decades ahead of any local competitor.",
      score: 5
    },
    {
      id: 2,
      name: "Sarah Johnson",
      role: "Marathon Finalist",
      initials: "SJ",
      color: "#42a5f5",
      text: "The community here is electric. It's not just a gym; it's a high-performance sanctuary for people who demand the absolute best from themselves.",
      score: 5
    },
    {
      id: 3,
      name: "Mike Davis",
      role: "Bodybuilding Pro",
      initials: "MD",
      color: "#9c27b0",
      text: "Precision calibrated equipment and a culture of pure excellence. My gains in the last six months have surpassed three years of solo training.",
      score: 5
    }
  ];

  return (
    <section style={styles.testimonials}>
      <div style={styles.container}>
        <div style={styles.header}>
          <span style={styles.upperTitle}>Reviews</span>
          <h2 style={styles.title}>The Iron <span style={styles.accent}>Legacy</span></h2>
          <p style={styles.subtitle}>Extraordinary transformations from our most dedicated members.</p>
        </div>

        <div style={styles.grid}>
          {testimonials.map((testimonial) => (
            <div
              key={testimonial.id}
              style={{
                ...styles.card,
                ...(hoveredId === testimonial.id && styles.cardHover)
              }}
              onMouseEnter={() => setHoveredId(testimonial.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              <div style={styles.quoteIcon}>
                <FaQuoteLeft style={{ color: "rgba(255, 255, 255, 0.05)" }} size={40} />
              </div>

              <div style={styles.stars}>
                {[...Array(testimonial.score)].map((_, i) => (
                  <FaStar key={i} size={14} style={{ color: '#ff6b35' }} />
                ))}
              </div>

              <p style={styles.text}>"{testimonial.text}"</p>

              <div style={styles.profile}>
                <div style={{ ...styles.avatar, backgroundColor: testimonial.color }}>
                  {testimonial.initials}
                </div>
                <div style={styles.info}>
                  <h4 style={styles.name}>{testimonial.name}</h4>
                  <p style={styles.role}>{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const styles = {
  testimonials: {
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
    color: "#aaa",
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
    background: "#fcfcfc",
    borderRadius: "24px",
    border: "1px solid #f0f0f0",
    transition: "all 0.4s ease",
    display: "flex",
    flexDirection: "column",
    gap: "25px",
    position: "relative",
  },
  cardHover: {
    background: "#fff",
    boxShadow: "0 20px 40px rgba(0,0,0,0.04)",
    borderColor: "#e0e0e0",
  },
  quoteIcon: {
    position: "absolute",
    top: "30px",
    right: "30px",
  },
  stars: {
    display: "flex",
    gap: "4px",
  },
  text: {
    fontSize: "18px",
    fontStyle: "italic",
    lineHeight: "1.7",
    color: "#333",
    margin: 0,
    zIndex: 1,
  },
  profile: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    marginTop: "auto",
  },
  avatar: {
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    fontSize: "14px",
    fontWeight: "800",
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
  },
  info: {
    display: "flex",
    flexDirection: "column",
  },
  name: {
    fontSize: "17px",
    fontWeight: "800",
    color: "#0a0a0a",
    margin: 0,
  },
  role: {
    fontSize: "13px",
    color: "#ff6b35",
    fontWeight: "700",
    margin: 0,
    textTransform: "uppercase",
    letterSpacing: "1px",
  }
};

export default Testimonials;
