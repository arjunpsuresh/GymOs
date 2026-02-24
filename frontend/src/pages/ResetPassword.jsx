import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import config from "../config";

const ResetPassword = () => {
    const { uid, token } = useParams();
    const navigate = useNavigate();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);
        setMessage("");
        setError("");

        try {
            const response = await fetch(`${config.API_URL}/password-reset-confirm/${uid}/${token}/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ password }),
            });

            const data = await response.json();

            if (response.ok) {
                setMessage("Your password has been reset successfully. Redirecting to login...");
                setTimeout(() => {
                    navigate("/login");
                }, 3000);
            } else {
                setError(data.error || "Failed to reset password. The link may be invalid or expired.");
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
                <h2 style={styles.title}>Set New Password</h2>
                <p style={styles.subtitle}>Please enter and confirm your new password below.</p>

                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>New Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                            minLength={6}
                            style={styles.input}
                        />
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Confirm New Password</label>
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                            minLength={6}
                            style={styles.input}
                        />
                    </div>

                    <button type="submit" disabled={loading} style={styles.button}>
                        {loading ? "Resetting Password..." : "Reset Password"}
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

export default ResetPassword;
