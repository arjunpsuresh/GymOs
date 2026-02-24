import React, { useState, useEffect } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { FaWeight, FaPercentage, FaChartLine, FaPlus, FaChevronLeft } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import config from '../config';

const Progress = () => {
    const navigate = useNavigate();
    const [metrics, setMetrics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showLogModal, setShowLogModal] = useState(false);
    const [formData, setFormData] = useState({
        weight: '',
        body_fat: '',
        muscle_mass: ''
    });
    const token = localStorage.getItem("token");

    const fetchMetrics = async () => {
        try {
            const res = await fetch(`${config.API_URL}/progress/`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setMetrics(data.reverse()); // Chronological for chart
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMetrics();
    }, [token]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${config.API_URL}/progress/`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                setShowLogModal(false);
                setFormData({ weight: '', body_fat: '', muscle_mass: '' });
                fetchMetrics();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const chartData = metrics.map(m => ({
        name: new Date(m.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        weight: parseFloat(m.weight),
        bodyFat: m.body_fat ? parseFloat(m.body_fat) : null,
        muscle: m.muscle_mass ? parseFloat(m.muscle_mass) : null,
    }));

    const styles = {
        page: {
            padding: '40px 20px',
            minHeight: '100vh',
            backgroundColor: '#f8fafc',
            fontFamily: "'Inter', sans-serif"
        },
        container: {
            maxWidth: '1000px',
            margin: '0 auto'
        },
        header: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '40px'
        },
        backButton: {
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'none',
            border: 'none',
            color: '#64748b',
            fontWeight: '600',
            cursor: 'pointer',
            fontSize: '14px'
        },
        card: {
            background: 'white',
            borderRadius: '24px',
            padding: '30px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
            border: '1px solid #e2e8f0',
            marginBottom: '30px'
        },
        statsGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '20px',
            marginBottom: '30px'
        },
        statBox: {
            padding: '20px',
            borderRadius: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
        },
        logButton: {
            padding: '12px 24px',
            backgroundColor: '#0f172a',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.container}>
                <div style={styles.header}>
                    <div>
                        <button onClick={() => navigate(-1)} style={styles.backButton}>
                            <FaChevronLeft /> Back to Dashboard
                        </button>
                        <h1 style={{ margin: '10px 0 0 0', fontSize: '32px', fontWeight: '900', color: '#0f172a' }}>
                            Progress Tracking
                        </h1>
                    </div>
                    <button onClick={() => setShowLogModal(true)} style={styles.logButton}>
                        <FaPlus /> LOG METRICS
                    </button>
                </div>

                {loading ? (
                    <p>Loading metrics...</p>
                ) : metrics.length === 0 ? (
                    <div style={styles.card}>
                        <p style={{ textAlign: 'center', color: '#64748b' }}>No data logged yet. Start tracking your fitness journey!</p>
                    </div>
                ) : (
                    <>
                        <div style={styles.statsGrid}>
                            <div style={{ ...styles.statBox, backgroundColor: '#eff6ff', color: '#1e40af' }}>
                                <FaWeight size={24} />
                                <span style={{ fontSize: '12px', fontWeight: '800', opacity: 0.8 }}>CURRENT WEIGHT</span>
                                <h2 style={{ margin: 0, fontSize: '28px' }}>{metrics[metrics.length - 1].weight} kg</h2>
                            </div>
                            <div style={{ ...styles.statBox, backgroundColor: '#fdf2f8', color: '#9d174d' }}>
                                <FaPercentage size={24} />
                                <span style={{ fontSize: '12px', fontWeight: '800', opacity: 0.8 }}>BODY FAT</span>
                                <h2 style={{ margin: 0, fontSize: '28px' }}>{metrics[metrics.length - 1].body_fat || '--'}%</h2>
                            </div>
                            <div style={{ ...styles.statBox, backgroundColor: '#ecfdf5', color: '#065f46' }}>
                                <FaChartLine size={24} />
                                <span style={{ fontSize: '12px', fontWeight: '800', opacity: 0.8 }}>TOTAL LOGS</span>
                                <h2 style={{ margin: 0, fontSize: '28px' }}>{metrics.length}</h2>
                            </div>
                        </div>

                        <div style={styles.card}>
                            <h2 style={{ margin: '0 0 25px 0', fontSize: '18px', fontWeight: '800', color: '#1e293b' }}>Weight Trend</h2>
                            <div style={{ height: '350px', width: '100%' }}>
                                <ResponsiveContainer>
                                    <AreaChart data={chartData}>
                                        <defs>
                                            <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1} />
                                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} domain={['auto', 'auto']} />
                                        <Tooltip
                                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="weight"
                                            stroke="#3b82f6"
                                            strokeWidth={3}
                                            fillOpacity={1}
                                            fill="url(#colorWeight)"
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div style={{ ...styles.card, marginTop: '20px' }}>
                            <h2 style={{ margin: '0 0 25px 0', fontSize: '18px', fontWeight: '800', color: '#1e293b' }}>Body Fat & Muscle Mass</h2>
                            <div style={{ height: '300px', width: '100%' }}>
                                <ResponsiveContainer>
                                    <LineChart data={chartData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }} />
                                        <Line type="monotone" dataKey="bodyFat" stroke="#db2777" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                                        <Line type="monotone" dataKey="muscle" stroke="#059669" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </>
                )}

                {showLogModal && (
                    <div style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        zIndex: 1000, backdropFilter: 'blur(5px)'
                    }}>
                        <div style={{ ...styles.card, width: '400px', marginBottom: 0 }}>
                            <h2 style={{ margin: '0 0 20px 0' }}>Log Metrics</h2>
                            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#64748b', marginBottom: '5px' }}>WEIGHT (KG)</label>
                                    <input
                                        type="number" step="0.1" required
                                        value={formData.weight}
                                        onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                                        style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#64748b', marginBottom: '5px' }}>BODY FAT (%)</label>
                                    <input
                                        type="number" step="0.1"
                                        value={formData.body_fat}
                                        onChange={(e) => setFormData({ ...formData, body_fat: e.target.value })}
                                        style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#64748b', marginBottom: '5px' }}>MUSCLE MASS (KG)</label>
                                    <input
                                        type="number" step="0.1"
                                        value={formData.muscle_mass}
                                        onChange={(e) => setFormData({ ...formData, muscle_mass: e.target.value })}
                                        style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}
                                    />
                                </div>
                                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                    <button type="submit" style={{ ...styles.logButton, flex: 1 }}>SAVE DATA</button>
                                    <button type="button" onClick={() => setShowLogModal(false)} style={{
                                        flex: 1, backgroundColor: '#f1f5f9', color: '#64748b', border: 'none', borderRadius: '12px', fontWeight: '700', cursor: 'pointer'
                                    }}>CANCEL</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Progress;
