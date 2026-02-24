import { useState } from "react";
import { Link } from "react-router-dom";
import config from "../config";

const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");
        setError("");

        try {
            const response = await fetch(`${config.API_URL}/password-reset/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email }),
            });

            const data = await response.json();

            if (response.ok) {
                setMessage(data.message);
            } else {
                setError(data.error || "Failed to send reset link.");
            }
        } catch (err) {
            setError("An error occurred. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h2 style={styles.title}>Forgot Password?</h2>
                <p style={styles.subtitle}>Enter your email address and we'll send you a link to reset your password.</p>

                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@example.com"
                            required
                            style={styles.input}
                        />
                    </div>

                    <button type="submit" disabled={loading} style={styles.button}>
                        {loading ? "Sending..." : "Send Reset Link"}
                    </button>
                </form>

                {message && <p style={styles.success}>{message}</p>}
                {error && <p style={styles.error}>{error}</p>}

                <div style={styles.footer}>
                    <Link to="/login" style={styles.link}>Back to Login</Link>
                </div>
            </div>
        </div>
    );
};

const styles = {
    container: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "80vh",
        background: "#f8f9fa",
    },
    card: {
        background: "#fff",
        padding: "40px",
        borderRadius: "12px",
        boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
        width: "100%",
        maxWidth: "400px",
        textAlign: "center",
    },
    title: {
        fontSize: "24px",
        fontWeight: "bold",
        marginBottom: "10px",
        color: "#333",
    },
    subtitle: {
        fontSize: "14px",
        color: "#666",
        marginBottom: "30px",
    },
    form: {
        display: "flex",
        flexDirection: "column",
        gap: "20px",
    },
    inputGroup: {
        textAlign: "left",
    },
    label: {
        display: "block",
        fontSize: "14px",
        fontWeight: "500",
        marginBottom: "8px",
        color: "#555",
    },
    input: {
        width: "100%",
        padding: "12px",
        borderRadius: "8px",
        border: "1px solid #ddd",
        fontSize: "16px",
        boxSizing: "border-box",
    },
    button: {
        background: "#ff6b35",
        color: "#fff",
        padding: "12px",
        borderRadius: "8px",
        border: "none",
        fontSize: "16px",
        fontWeight: "bold",
        cursor: "pointer",
        transition: "background 0.3s",
    },
    success: {
        color: "#28a745",
        fontSize: "14px",
        marginTop: "20px",
    },
    error: {
        color: "#dc3545",
        fontSize: "14px",
        marginTop: "20px",
    },
    footer: {
        marginTop: "25px",
        borderTop: "1px solid #eee",
        paddingTop: "20px",
    },
    link: {
        color: "#ff6b35",
        textDecoration: "none",
        fontSize: "14px",
        fontWeight: "500",
    },
};

export default ForgotPassword;
