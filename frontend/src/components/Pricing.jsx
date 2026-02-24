import { useState } from "react";
import { FaCheck, FaArrowRight, FaBolt } from "react-icons/fa";

function Pricing() {
  const [hoveredPlan, setHoveredPlan] = useState("pro");

  const plans = [
    {
      id: "starter",
      name: "Standard",
      price: "29",
      period: "/month",
      description: "Ideal for individuals starting their fitness journey.",
      features: [
        "Full Gym Access (6am - 10pm)",
        "Equipment Orientation",
        "Locker Room & Showers",
        "5 Group Classes / Month",
        "Community Support"
      ]
    },
    {
      id: "pro",
      name: "Performance",
      price: "59",
      period: "/month",
      featured: true,
      description: "The gold standard for serious athletes and transformation.",
      features: [
        "24/7 Unlimited Access",
        "2 Personal Training Sessions",
        "Unlimited Group Classes",
        "Custom Nutritional Protocol",
        "Monthly Body Composition",
        "Priority Support"
      ]
    },
    {
      id: "elite",
      name: "Executive",
      price: "99",
      period: "/month",
      description: "Ultra-premium experience with total dedicated support.",
      features: [
        "VIP Lounge & Private Lockers",
        "Daily Personal Training",
        "Guest Passes (2 / Month)",
        "Laundry & Towel Service",
        "24/7 Concierge Support",
        "Recovery Lab Access"
      ]
    }
  ];

  return (
    <section style={styles.pricing}>
      <div style={styles.container}>
        <div style={styles.header}>
          <span style={styles.upperTitle}>Investment</span>
          <h2 style={styles.title}>Simple, Transparent <span style={styles.accent}>Pricing</span></h2>
          <p style={styles.subtitle}>No hidden fees. No long-term contracts. Just results.</p>
        </div>

        <div style={styles.plansContainer}>
          {plans.map((plan) => (
            <div
              key={plan.id}
              style={{
                ...styles.plan,
                ...(plan.featured && styles.planFeatured),
                ...(hoveredPlan === plan.id && styles.planHover)
              }}
              onMouseEnter={() => setHoveredPlan(plan.id)}
            >
              {plan.featured && (
                <div style={styles.badge}>
                  <FaBolt style={{ marginRight: "6px" }} /> MOST POPULAR
                </div>
              )}

              <div style={styles.planHeader}>
                <h3 style={styles.planName}>{plan.name}</h3>
                <p style={styles.planDesc}>{plan.description}</p>
              </div>

              <div style={styles.priceContainer}>
                <span style={styles.currency}>₹</span>
                <span style={styles.amount}>{plan.price}</span>
                <span style={styles.period}>{plan.period}</span>
              </div>

              <div style={styles.divider}></div>

              <ul style={styles.features}>
                {plan.features.map((feature, idx) => (
                  <li key={idx} style={styles.feature}>
                    <div style={{ ...styles.checkIcon, backgroundColor: plan.featured ? '#ff6b35' : '#f0f0f0', color: plan.featured ? '#fff' : '#666' }}>
                      <FaCheck size={10} />
                    </div>
                    {feature}
                  </li>
                ))}
              </ul>

              <button
                style={{
                  ...styles.btn,
                  ...(plan.featured ? styles.btnFeatured : styles.btnOutline)
                }}
                onMouseOver={(e) => Object.assign(e.currentTarget.style, plan.featured ? styles.btnFeaturedHover : styles.btnOutlineHover)}
                onMouseOut={(e) => Object.assign(e.currentTarget.style, plan.featured ? styles.btnFeatured : styles.btnOutline)}
              >
                Get Started Now <FaArrowRight style={{ marginLeft: "10px" }} />
              </button>
            </div>
          ))}
        </div>

        <p style={styles.guarantee}>
          * All plans include a 7-day money-back guarantee.
        </p>
      </div>
    </section>
  );
}

const styles = {
  pricing: {
    padding: "120px 20px",
    background: "#fcfcfc",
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
  plansContainer: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))",
    gap: "30px",
    marginBottom: "50px",
  },
  plan: {
    padding: "50px 40px",
    background: "#fff",
    borderRadius: "32px",
    border: "1px solid #f0f0f0",
    position: "relative",
    transition: "all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
    display: "flex",
    flexDirection: "column",
  },
  planHover: {
    transform: "translateY(-10px)",
    boxShadow: "0 20px 40px rgba(0,0,0,0.05)",
  },
  planFeatured: {
    border: "2px solid #ff6b35",
    boxShadow: "0 20px 60px rgba(255, 107, 53, 0.1)",
  },
  badge: {
    position: "absolute",
    top: "20px",
    right: "20px",
    background: "#ff6b35",
    color: "#fff",
    padding: "6px 14px",
    borderRadius: "100px",
    fontSize: "12px",
    fontWeight: "800",
    display: "flex",
    alignItems: "center",
  },
  planHeader: {
    marginBottom: "30px",
  },
  planName: {
    fontFamily: "'Outfit', sans-serif",
    fontSize: "28px",
    fontWeight: "800",
    color: "#0a0a0a",
    marginBottom: "10px",
  },
  planDesc: {
    fontSize: "15px",
    color: "#666",
    lineHeight: "1.5",
  },
  priceContainer: {
    display: "flex",
    alignItems: "baseline",
    marginBottom: "30px",
  },
  currency: {
    fontSize: "24px",
    fontWeight: "700",
    color: "#0a0a0a",
    alignSelf: "flex-start",
    marginTop: "10px",
  },
  amount: {
    fontSize: "64px",
    fontWeight: "800",
    color: "#0a0a0a",
    letterSpacing: "-2px",
  },
  period: {
    fontSize: "18px",
    color: "#666",
    marginLeft: "4px",
  },
  divider: {
    height: "1px",
    background: "#f0f0f0",
    margin: "0 0 30px 0",
  },
  features: {
    listStyle: "none",
    padding: 0,
    margin: "0 0 40px 0",
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },
  feature: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    fontSize: "16px",
    color: "#444",
    fontWeight: "500",
  },
  checkIcon: {
    width: "20px",
    height: "20px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  btn: {
    width: "100%",
    padding: "18px",
    borderRadius: "16px",
    fontSize: "16px",
    fontWeight: "700",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginTop: "auto",
  },
  btnFeatured: {
    background: "#ff6b35",
    color: "#fff",
    border: "none",
    boxShadow: "0 10px 20px rgba(255, 107, 53, 0.2)",
  },
  btnFeaturedHover: {
    background: "#ff8452",
    transform: "translateY(-2px)",
  },
  btnOutline: {
    background: "transparent",
    color: "#0a0a0a",
    border: "2px solid #f0f0f0",
  },
  btnOutlineHover: {
    borderColor: "#0a0a0a",
    background: "#0a0a0a",
    color: "#fff",
  },
  guarantee: {
    textAlign: "center",
    fontSize: "14px",
    color: "#aaa",
  }
};

export default Pricing;
