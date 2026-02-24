import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaUtensils, FaArrowLeft, FaCalendarAlt } from "react-icons/fa";
import config from "../config";

const ProgramContent = () => {
    const navigate = useNavigate();
    const [programData, setProgramData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedDay, setSelectedDay] = useState(1);
    const [personalPlans, setPersonalPlans] = useState([]);
    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchContent();
    }, []);

    const fetchContent = async () => {
        try {
            const res = await fetch(`${config.API_URL}/program-content/`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            if (res.ok) {
                const data = await res.json();
                setProgramData(data);
                if (data.content.length > 0) {
                    setSelectedDay(data.content[0].day_number);
                }
            } else {
                throw new Error("Failed to load program content");
            }

            // Fetch personal plans
            const personalRes = await fetch(`${config.API_URL}/personal-plans/`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            if (personalRes.ok) {
                const personalData = await personalRes.json();
                setPersonalPlans(personalData);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleCompletion = async (planId, currentStatus) => {
        try {
            const res = await fetch(`${config.API_URL}/personal-plans/${planId}/`, {
                method: "PATCH",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ is_completed: !currentStatus })
            });
            if (res.ok) {
                const updatedPlan = await res.json();
                setPersonalPlans(personalPlans.map(p => p.id === planId ? updatedPlan : p));
            }
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) return <div style={styles.loading}>Loading your plan...</div>;
    if (error) return <div style={styles.error}>{error}</div>;

    const currentDayContent = programData?.content.find(c => c.day_number === selectedDay);
    const personalDayPlan = personalPlans.find(p => p.day_number === selectedDay);

    const dietContent = personalDayPlan?.diet_details || currentDayContent?.diet_details;
    const isPersonalized = !!personalDayPlan?.diet_details;

    return (
        <div style={styles.container}>
            <button onClick={() => navigate("/user")} style={styles.backButton}>
                <FaArrowLeft /> Back to Dashboard
            </button>

            <header style={styles.header}>
                <h1 style={styles.title}>{programData?.program_name}</h1>
                <p style={styles.subtitle}>Your Personalized Weekly Schedule</p>
                {isPersonalized && (
                    <div style={styles.personalizedBadge}>
                        ✨ Personalized by your Trainer
                    </div>
                )}
                {personalDayPlan && (
                    <button
                        onClick={() => handleToggleCompletion(personalDayPlan.id, personalDayPlan.is_completed)}
                        style={{
                            ...styles.completeButton,
                            backgroundColor: personalDayPlan.is_completed ? "#2e7d32" : "#f1f5f9",
                            color: personalDayPlan.is_completed ? "#fff" : "#64748b",
                            border: personalDayPlan.is_completed ? "none" : "1px solid #e2e8f0"
                        }}
                    >
                        {personalDayPlan.is_completed ? "✓ COMPLETED" : "MARK AS DONE"}
                    </button>
                )}
            </header>

            <div style={styles.daySelector}>
                {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                    const hasData = programData?.content.some(c => c.day_number === day);
                    return (
                        <button
                            key={day}
                            onClick={() => setSelectedDay(day)}
                            style={{
                                ...styles.dayButton,
                                backgroundColor: selectedDay === day ? "#1976d2" : "#fff",
                                color: selectedDay === day ? "#fff" : "#444",
                                opacity: (hasData || personalPlans.some(p => p.day_number === day)) ? 1 : 0.5,
                                cursor: (hasData || personalPlans.some(p => p.day_number === day)) ? "pointer" : "default",
                                border: personalPlans.some(p => p.day_number === day) ? "2px solid #1976d2" : "1px solid #ddd"
                            }}
                            disabled={!hasData && !personalPlans.some(p => p.day_number === day) && day !== selectedDay}
                        >
                            Day {day}
                            {personalPlans.find(p => p.day_number === day)?.is_completed && (
                                <span style={{ position: 'absolute', top: -5, right: -5, fontSize: '10px', backgroundColor: '#2e7d32', color: 'white', borderRadius: '50%', width: '16px', height: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</span>
                            )}
                        </button>
                    );
                })}
            </div>

            <div style={styles.contentGrid}>

                {/* Diet Details */}
                <div style={styles.card}>
                    <div style={styles.cardHeader}>
                        <FaUtensils style={{ ...styles.icon, color: "#2e7d32" }} />
                        <h2 style={styles.cardTitle}>Diet Plan</h2>
                    </div>
                    <div style={styles.cardBody}>
                        {dietContent ? (
                            <div style={styles.detailsText}>
                                {(() => {
                                    try {
                                        if (dietContent.startsWith("{") && dietContent.endsWith("}")) {
                                            const structured = JSON.parse(dietContent);
                                            return Object.entries(structured).map(([meal, items]) => {
                                                const hasItems = items.some(i => i.food);
                                                if (!hasItems) return null;

                                                return (
                                                    <div key={meal} style={{ marginBottom: "25px" }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                                                            <div style={{ width: '4px', height: '18px', backgroundColor: '#2e7d32', borderRadius: '2px' }}></div>
                                                            <p style={{ margin: 0, fontWeight: "800", color: "#1b5e20", fontSize: "14px", textTransform: "uppercase", letterSpacing: "1.5px" }}>
                                                                {meal}
                                                            </p>
                                                        </div>
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                            {items.filter(i => i.food).map((item, i) => (
                                                                <div key={i} style={{
                                                                    display: "flex",
                                                                    justifyContent: "space-between",
                                                                    alignItems: "center",
                                                                    padding: "12px 16px",
                                                                    backgroundColor: "#fff",
                                                                    borderRadius: "12px",
                                                                    border: "1px solid #edf2f7",
                                                                    boxShadow: "0 2px 4px rgba(0,0,0,0.02)",
                                                                    fontSize: "15px",
                                                                    transition: "all 0.2s ease"
                                                                }}>
                                                                    <span style={{ fontWeight: "600", color: "#334155" }}>{item.food}</span>
                                                                    <span style={{
                                                                        color: "#059669",
                                                                        fontWeight: "700",
                                                                        backgroundColor: "#ecfdf5",
                                                                        padding: "4px 10px",
                                                                        borderRadius: "8px",
                                                                        fontSize: "13px"
                                                                    }}>{item.quantity}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                );
                                            });
                                        }
                                    } catch (e) {
                                        console.error("Failed to parse diet JSON", e);
                                    }

                                    return dietContent.split('\n').map((line, i) => (
                                        <p key={i} style={styles.line}>{line}</p>
                                    ));
                                })()}
                            </div>
                        ) : (
                            <p style={styles.empty}>Focus on standard recovery nutrition</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const styles = {
    container: {
        minHeight: "100vh",
        backgroundColor: "#f4f7f6",
        padding: "50px 20px",
        maxWidth: "1100px",
        margin: "0 auto",
    },
    backButton: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        background: "#fff",
        border: "1px solid #e2e8f0",
        color: "#64748b",
        cursor: "pointer",
        fontSize: "14px",
        marginBottom: "40px",
        padding: "10px 20px",
        borderRadius: "30px",
        fontWeight: "600",
        boxShadow: "0 4px 6px rgba(0,0,0,0.02)",
        transition: "all 0.2s ease"
    },
    header: {
        textAlign: "left",
        marginBottom: "45px",
        padding: "0 10px"
    },
    personalizedBadge: {
        marginTop: "15px",
        padding: "8px 18px",
        backgroundColor: "#f0f9ff",
        color: "#0369a1",
        borderRadius: "40px",
        fontSize: "13px",
        fontWeight: "700",
        border: "1px solid #bae6fd",
        display: "inline-flex",
        alignItems: "center",
        boxShadow: "0 4px 12px rgba(3, 105, 161, 0.1)"
    },
    title: {
        fontSize: "48px",
        fontWeight: "900",
        color: "#0f172a",
        margin: 0,
        letterSpacing: "-1.5px"
    },
    subtitle: {
        fontSize: "20px",
        color: "#64748b",
        margin: "8px 0 0",
        fontWeight: "500"
    },
    daySelector: {
        display: "flex",
        justifyContent: "flex-start",
        flexWrap: "wrap",
        gap: "12px",
        marginBottom: "45px",
        padding: "0 10px"
    },
    dayButton: {
        padding: "10px 20px",
        borderRadius: "25px",
        border: "1px solid #ddd",
        fontSize: "14px",
        fontWeight: "600",
        transition: "all 0.2s ease",
        boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
        position: 'relative'
    },
    completeButton: {
        marginLeft: '20px',
        padding: '8px 20px',
        borderRadius: '20px',
        fontSize: '12px',
        fontWeight: '800',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        letterSpacing: '1px'
    },
    contentGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
        gap: "30px",
    },
    card: {
        backgroundColor: "#fff",
        borderRadius: "20px",
        overflow: "hidden",
        boxShadow: "0 10px 30px rgba(0,0,0,0.05)",
        display: "flex",
        flexDirection: "column",
    },
    cardHeader: {
        padding: "20px 25px",
        backgroundColor: "#f1f3f5",
        display: "flex",
        alignItems: "center",
        gap: "15px",
        borderBottom: "1px solid #eee",
    },
    icon: {
        fontSize: "24px",
        color: "#1976d2",
    },
    cardTitle: {
        fontSize: "20px",
        margin: 0,
        color: "#333",
    },
    cardBody: {
        padding: "25px",
        flex: 1,
    },
    detailsText: {
        color: "#444",
        lineHeight: "1.6",
    },
    line: {
        marginBottom: "8px",
    },
    empty: {
        color: "#999",
        fontStyle: "italic",
        textAlign: "center",
        padding: "40px 0",
    },
    loading: {
        textAlign: "center",
        padding: "100px",
        fontSize: "18px",
        color: "#666",
    },
    error: {
        textAlign: "center",
        padding: "100px",
        fontSize: "18px",
        color: "#c62828",
    },
};

export default ProgramContent;
