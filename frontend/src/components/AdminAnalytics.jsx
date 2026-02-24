import React, { useState, useEffect } from "react";
import config from "../config";
import {
    Box, Typography, Grid, Paper, CircularProgress, Card, CardContent, useTheme
} from "@mui/material";
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, Cell, LineChart, Line, Legend
} from "recharts";
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PeopleIcon from '@mui/icons-material/People';
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';

const AdminAnalytics = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const theme = useTheme();
    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const res = await fetch(`${config.API_URL}/admin/analytics/`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const result = await res.json();
                setData(result);
            }
        } catch (err) {
            console.error("Failed to fetch analytics", err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    if (!data) return <Typography color="error">Failed to load analytics data.</Typography>;

    const COLORS = ['#1a237e', '#1976d2', '#d32f2f', '#ff6b35', '#4caf50', '#8e24aa'];

    return (
        <Box>
            {/* Stat Cards */}
            <Grid container spacing={3} mb={4}>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Total Revenue"
                        value={`₹${data.stats.totalRevenue.toLocaleString()}`}
                        icon={<CurrencyRupeeIcon sx={{ color: '#4caf50' }} />}
                        subtitle="Lifetime earnings"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Active Members"
                        value={data.stats.activeMembers}
                        icon={<PeopleIcon sx={{ color: '#1976d2' }} />}
                        subtitle="Current active enrollments"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Total Programs"
                        value={data.stats.totalPrograms}
                        icon={<FitnessCenterIcon sx={{ color: '#d32f2f' }} />}
                        subtitle="Live fitness programs"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="User Growth"
                        value={`+${data.userGrowth[data.userGrowth.length - 1]?.users || 0}`}
                        icon={<TrendingUpIcon sx={{ color: '#ff6b35' }} />}
                        subtitle="New signups this month"
                    />
                </Grid>
            </Grid>

            <Grid container spacing={3}>
                {/* Revenue Trend Chart */}
                <Grid item xs={12} md={8}>
                    <Paper sx={{ p: 3, borderRadius: 4, height: '400px' }}>
                        <Typography variant="h6" fontWeight="bold" mb={3}>Revenue Trends (Last 6 Months)</Typography>
                        <ResponsiveContainer width="100%" height="85%">
                            <AreaChart data={data.revenueTrends}>
                                <defs>
                                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#1976d2" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#1976d2" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="month" />
                                <YAxis />
                                <Tooltip
                                    formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#1976d2"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorRevenue)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </Paper>
                </Grid>

                {/* Program Popularity */}
                <Grid item xs={12} md={4}>
                    <Paper sx={{ p: 3, borderRadius: 4, height: '400px' }}>
                        <Typography variant="h6" fontWeight="bold" mb={3}>Program Popularity</Typography>
                        <ResponsiveContainer width="100%" height="85%">
                            <BarChart data={data.programPopularity} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                <XAxis type="number" hide />
                                <YAxis dataKey="program_name" type="category" width={100} fontSize={12} />
                                <Tooltip
                                    cursor={{ fill: 'transparent' }}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                />
                                <Bar dataKey="count" radius={[0, 10, 10, 0]}>
                                    {data.programPopularity.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </Paper>
                </Grid>

                {/* User Growth Line Chart */}
                <Grid item xs={12}>
                    <Paper sx={{ p: 3, borderRadius: 4, height: '350px' }}>
                        <Typography variant="h6" fontWeight="bold" mb={3}>Member Acquisition</Typography>
                        <ResponsiveContainer width="100%" height="85%">
                            <LineChart data={data.userGrowth}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="month" />
                                <YAxis />
                                <Tooltip
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                />
                                <Legend />
                                <Line
                                    type="monotone"
                                    dataKey="users"
                                    name="New Members"
                                    stroke="#ff6b35"
                                    strokeWidth={4}
                                    dot={{ r: 6, fill: '#ff6b35', strokeWidth: 2, stroke: '#fff' }}
                                    activeDot={{ r: 8 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

const StatCard = ({ title, value, icon, subtitle }) => (
    <Card elevation={0} sx={{ borderRadius: 4, border: '1px solid #e0e6ed' }}>
        <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
                {icon}
            </Box>
            <Typography variant="h4" fontWeight="800" sx={{ mb: 0.5 }}>{value}</Typography>
            <Typography variant="subtitle2" fontWeight="700" color="text.primary">{title}</Typography>
            <Typography variant="caption" color="text.secondary">{subtitle}</Typography>
        </CardContent>
    </Card>
);

export default AdminAnalytics;
