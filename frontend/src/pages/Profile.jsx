import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaUser, FaHeartbeat, FaSave, FaArrowLeft } from "react-icons/fa";
import config from "../config";

const Profile = () => {
    const navigate = useNavigate();
    const [profile, setProfile] = useState({
        dob: "",
        age: "",
        gender: "",
        health_condition: "",
        height: "",
        weight: "",
        bmi: "",
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const res = await fetch(`${config.API_URL}/profile/`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            if (res.ok) {
                const data = await res.json();
                setProfile({
                    dob: data.dob || "",
                    age: data.age || "",
                    gender: data.gender || "",
                    health_condition: data.health_condition || "",
                    profile_picture: data.profile_picture || null,
                    height: data.height || "",
                    weight: data.weight || "",
                    bmi: data.bmi || "",
                });
            }
        } catch (err) {
            console.error("Error fetching profile:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setProfile({ ...profile, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage("");
        try {
            const formData = new FormData();
            formData.append("dob", profile.dob);
            formData.append("gender", profile.gender);
            formData.append("health_condition", profile.health_condition);
            formData.append("height", profile.height);
            formData.append("weight", profile.weight);
            if (profile.new_photo) {
                formData.append("profile_picture", profile.new_photo);
            }

            const res = await fetch(`${config.API_URL}/profile/`, {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            });
            if (res.ok) {
                setMessage("Profile updated successfully!");
                fetchProfile(); // Refresh to get the new image URL
                setTimeout(() => navigate("/user"), 1500);
            } else {
                setMessage("Failed to update profile.");
            }
        } catch (err) {
            setMessage("Error updating profile.");
        } finally {
            setSaving(false);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setProfile({ ...profile, new_photo: file });
        }
    };

    if (loading) return <div style={{ textAlign: "center", padding: "50px" }}>Loading profile...</div>;

    return (
        <div style={styles.container}>
            <button onClick={() => navigate("/user")} style={styles.backButton}>
                <FaArrowLeft /> Back to Dashboard
            </button>

            <div style={styles.card}>
                <div style={styles.header}>
                    <FaUser style={styles.headerIcon} />
                    <h1 style={styles.title}>Profile Settings</h1>
                    <p style={styles.subtitle}>Keep your health information up to date</p>
                </div>

                <div style={styles.photoSection}>
                    <div style={styles.avatarContainer}>
                        {profile.new_photo ? (
                            <img src={URL.createObjectURL(profile.new_photo)} alt="Preview" style={styles.avatar} />
                        ) : profile.profile_picture ? (
                            <img src={profile.profile_picture.startsWith('http') ? profile.profile_picture : `${config.BASE_URL}${profile.profile_picture}`} alt="Profile" style={styles.avatar} />
                        ) : (
                            <FaUser style={styles.placeholderIcon} />
                        )}
                    </div>
                    <label style={styles.uploadButton}>
                        Change Photo
                        <input type="file" accept="image/*" onChange={handleFileChange} style={{ display: "none" }} />
                    </label>
                    <p style={styles.photoHint}>Optional: Upload a clear face photo</p>
                </div>

                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Date of Birth</label>
                        <input
                            type="date"
                            name="dob"
                            value={profile.dob}
                            onChange={handleChange}
                            style={styles.input}
                        />
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Age (Calculated)</label>
                        <input
                            type="number"
                            name="age"
                            value={profile.age}
                            readOnly
                            style={{ ...styles.input, backgroundColor: "#f0f0f0" }}
                        />
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Gender</label>
                        <select
                            name="gender"
                            value={profile.gender}
                            onChange={handleChange}
                            style={styles.input}
                        >
                            <option value="">Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>
                            <FaHeartbeat style={{ marginRight: "8px", color: "#e53935" }} />
                            Health Conditions
                        </label>
                        <textarea
                            name="health_condition"
                            value={profile.health_condition}
                            onChange={handleChange}
                            placeholder="List any medical conditions or injuries trainers should know about..."
                            style={{ ...styles.input, height: "120px", resize: "none" }}
                        />
                    </div>

                    <div style={{ display: "flex", gap: "20px" }}>
                        <div style={{ ...styles.inputGroup, flex: 1 }}>
                            <label style={styles.label}>Height (cm)</label>
                            <input
                                type="number"
                                name="height"
                                step="0.1"
                                value={profile.height}
                                onChange={handleChange}
                                placeholder="e.g. 175"
                                style={styles.input}
                            />
                        </div>
                        <div style={{ ...styles.inputGroup, flex: 1 }}>
                            <label style={styles.label}>Weight (kg)</label>
                            <input
                                type="number"
                                name="weight"
                                step="0.1"
                                value={profile.weight}
                                onChange={handleChange}
                                placeholder="e.g. 70"
                                style={styles.input}
                            />
                        </div>
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>BMI (Calculated)</label>
                        <input
                            type="text"
                            value={profile.bmi ? `${profile.bmi} (${profile.bmi < 18.5 ? "Underweight" : (profile.bmi < 25 ? "Normal" : "Overweight")})` : "--"}
                            readOnly
                            style={{ ...styles.input, backgroundColor: "#f0f0f0", fontWeight: "bold", color: profile.bmi ? (profile.bmi < 18.5 ? '#ed6c02' : (profile.bmi < 25 ? '#2e7d32' : '#d32f2f')) : "#666" }}
                        />
                    </div>

                    <button type="submit" disabled={saving} style={styles.saveButton}>
                        <FaSave /> {saving ? "Saving..." : "Save Changes"}
                    </button>

                    {message && (
                        <p style={{
                            textAlign: "center",
                            marginTop: "15px",
                            color: message.includes("success") ? "#2e7d32" : "#c62828",
                            fontWeight: "bold"
                        }}>
                            {message}
                        </p>
                    )}
                </form>
            </div>
        </div>
    );
};

const styles = {
    container: {
        minHeight: "100vh",
        backgroundColor: "#f4f6f8",
        padding: "40px 20px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
    },
    backButton: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        background: "none",
        border: "none",
        color: "#666",
        cursor: "pointer",
        fontSize: "14px",
        marginBottom: "20px",
        alignSelf: "flex-start",
        maxWidth: "800px",
        width: "100%",
        margin: "0 auto 20px",
    },
    card: {
        width: "100%",
        maxWidth: "600px",
        backgroundColor: "white",
        borderRadius: "20px",
        padding: "40px",
        boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
    },
    header: {
        textAlign: "center",
        marginBottom: "30px",
    },
    headerIcon: {
        fontSize: "40px",
        color: "#1976d2",
        marginBottom: "15px",
    },
    title: {
        fontSize: "28px",
        margin: 0,
        color: "#222",
    },
    subtitle: {
        color: "#666",
        margin: "5px 0 0",
    },
    form: {
        display: "flex",
        flexDirection: "column",
        gap: "20px",
    },
    inputGroup: {
        display: "flex",
        flexDirection: "column",
        gap: "8px",
    },
    label: {
        fontSize: "14px",
        fontWeight: "bold",
        color: "#444",
        display: "flex",
        alignItems: "center",
    },
    input: {
        padding: "12px 15px",
        borderRadius: "10px",
        border: "1px solid #ddd",
        fontSize: "16px",
        outline: "none",
        transition: "border-color 0.2s",
    },
    saveButton: {
        marginTop: "10px",
        padding: "14px",
        backgroundColor: "#1976d2",
        color: "white",
        border: "none",
        borderRadius: "10px",
        fontSize: "16px",
        fontWeight: "bold",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "10px",
        transition: "background-color 0.2s",
    },
    photoSection: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        marginBottom: "30px",
        padding: "20px",
        backgroundColor: "rgba(25, 118, 210, 0.04)",
        borderRadius: "15px",
        border: "1px dashed #1976d2",
    },
    avatarContainer: {
        width: "120px",
        height: "120px",
        borderRadius: "50%",
        backgroundColor: "#e0e0e0",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        marginBottom: "15px",
        border: "3px solid white",
        boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
    },
    avatar: {
        width: "100%",
        height: "100%",
        objectFit: "cover",
    },
    placeholderIcon: {
        fontSize: "60px",
        color: "#999",
    },
    uploadButton: {
        padding: "8px 20px",
        backgroundColor: "white",
        color: "#1976d2",
        border: "1px solid #1976d2",
        borderRadius: "20px",
        fontSize: "14px",
        fontWeight: "bold",
        cursor: "pointer",
        transition: "all 0.2s",
    },
    photoHint: {
        fontSize: "12px",
        color: "#666",
        marginTop: "8px",
    }
};

export default Profile;
