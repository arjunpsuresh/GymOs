import { useNavigate } from "react-router-dom";
import { FaMapMarkerAlt, FaPhone, FaEnvelope } from "react-icons/fa";
import "./Footer.css";

function Footer() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");

  const performanceLinks = ["About Us", "Contact", "FAQ"].filter(link =>
    link !== "Contact" || (role !== "ADMIN" && role !== "STAFF")
  );

  const handleNavClick = (section) => {
    switch (section) {
      case "Home":
        if (role === "ADMIN") navigate("/admin");
        else if (role === "STAFF") navigate("/staff");
        else navigate("/");
        break;
      case "Programs": navigate("/programs"); break;
      case "Classes": navigate("/classes"); break;
      case "Contact": navigate("/contact"); break;
      case "About Us": navigate("/"); break;
      case "FAQ": navigate("/faq"); break;
      default: break;
    }
  };

  return (
    <footer className="footer-main">
      <div className="footer-watermark">GYMOS</div>

      <div className="footer-container">
        <div className="footer-brand-col">
          <h3 className="footer-logo">GYMOS<span style={{ color: "#ff6b35" }}>.</span></h3>
          <p className="footer-brand-text">
            The terminal for high-performance athletes. Precision training, radical accountability, and elite metabolic design.
          </p>
        </div>

        <div className="footer-links-col">
          <div className="footer-link-group">
            <h4 className="footer-subheading">Ecosystem</h4>
            <ul className="footer-list">
              {["Home", "Programs", "Classes"].map(link => (
                <li key={link}>
                  <button className="footer-link-btn" onClick={() => handleNavClick(link)}>{link}</button>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-link-group">
            <h4 className="footer-subheading">Performance</h4>
            <ul className="footer-list">
              {performanceLinks.map(link => (
                <li key={link}>
                  <button className="footer-link-btn" onClick={() => handleNavClick(link)}>{link}</button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer-contact-col">
          <h4 className="footer-subheading">Base of Operations</h4>
          <div className="footer-contact-item">
            <FaMapMarkerAlt className="footer-contact-icon" />
            <span>123 Performance Way, Industrial District</span>
          </div>
          <div className="footer-contact-item">
            <FaPhone className="footer-contact-icon" />
            <span>+1 (555) 000-8888</span>
          </div>
          <div className="footer-contact-item">
            <FaEnvelope className="footer-contact-icon" />
            <span>hq@gymos.fit</span>
          </div>
        </div>
      </div>

      <div className="footer-bottom-bar">
        <div className="footer-bottom-content">
          <p className="footer-copyright">© 2025 GYMOS CORE. BUILT FOR THE 1%.</p>
          <div className="footer-legal-links">
            <a href="#" className="footer-legal-link">Privacy Protocol</a>
            <span className="footer-separator">//</span>
            <a href="#" className="footer-legal-link">Terms of Engagement</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
