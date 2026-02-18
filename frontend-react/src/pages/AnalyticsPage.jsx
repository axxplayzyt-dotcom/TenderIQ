import React, { useState, useEffect, useMemo } from 'react';
import { Box, Typography, Paper, Grid, Stack, Chip, Skeleton } from '@mui/material';
import { TrendingUp, Assessment, Timer, CheckCircle } from '@mui/icons-material';

function StatCard({ icon, label, value, sub, color = 'primary' }) {
    return (
        <Paper sx={{ p: 2.5, display: 'flex', gap: 2, alignItems: 'flex-start' }}>
            <Box sx={{ width: 40, height: 40, borderRadius: '8px', bgcolor: `${color}.main`, opacity: 0.1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                <Box sx={{ position: 'absolute', color: `${color}.main` }}>{icon}</Box>
            </Box>
            <Box>
                <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
                    {label}
                </Typography>
                <Typography variant="h3" fontWeight={700} sx={{ my: 0.25 }}>{value}</Typography>
                {sub && <Typography variant="caption" color="text.secondary">{sub}</Typography>}
            </Box>
        </Paper>
    );
}

export default function AnalyticsPage() {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const data = JSON.parse(localStorage.getItem('evalHistory') || '[]');
        setHistory(data);
        setTimeout(() => setLoading(false), 300);
    }, []);

    const stats = useMemo(() => {
        const total = history.length;
        const totalBids = history.reduce((s, h) => s + (h.count || 0), 0);
        const avgScore = total ? (history.reduce((s, h) => s + (h.topScore || 0), 0) / total).toFixed(1) : '0';
        const lastDate = total ? new Date(history[0]?.date).toLocaleDateString() : '—';
        return { total, totalBids, avgScore, lastDate };
    }, [history]);

    if (loading) {
        return (
            <Stack spacing={3}>
                <Grid container spacing={2.5}>
                    {[1, 2, 3, 4].map((i) => (
                        <Grid item xs={12} sm={6} md={3} key={i}>
                            <Skeleton variant="rounded" height={100} sx={{ borderRadius: '8px' }} />
                        </Grid>
                    ))}
                </Grid>
                <Skeleton variant="rounded" height={300} sx={{ borderRadius: '8px' }} />
            </Stack>
        );
    }

    return (
        <Stack spacing={3}>
            <Box>
                <Typography variant="h3" sx={{ mb: 0.5 }}>Analytics</Typography>
                <Typography variant="body2" color="text.secondary">Overview of your evaluation activity.</Typography>
            </Box>

            <Grid container spacing={2.5}>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard icon={<Assessment sx={{ fontSize: 20 }} />} label="Total Evaluations" value={stats.total} sub="All time" />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard icon={<TrendingUp sx={{ fontSize: 20 }} />} label="Bids Analyzed" value={stats.totalBids} sub="Across all uploads" color="success" />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard icon={<CheckCircle sx={{ fontSize: 20 }} />} label="Avg Top Score" value={stats.avgScore} sub="Winner average" color="info" />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard icon={<Timer sx={{ fontSize: 20 }} />} label="Last Evaluation" value={stats.lastDate} sub="Most recent" color="warning" />
                </Grid>
            </Grid>

            {/* Recent activity */}
            <Paper sx={{ p: 3 }}>
                <Typography variant="h5" sx={{ mb: 2 }}>Recent Activity</Typography>
                {history.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">No evaluations yet. Upload bids to get started.</Typography>
                ) : (
                    <Stack spacing={1}>
                        {history.slice(0, 10).map((item) => (
                            <Box key={item.id} sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 'none' } }}>
                                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main' }} />
                                <Typography variant="body2" fontWeight={500} sx={{ flex: 1 }}>
                                    {item.topBidder || 'Unknown'} ranked #1
                                </Typography>
                                <Chip label={`${item.count} bids`} size="small" variant="outlined" sx={{ fontSize: '0.6875rem' }} />
                                <Typography variant="caption" color="text.secondary" sx={{ minWidth: 80, textAlign: 'right' }}>
                                    {new Date(item.date).toLocaleDateString()}
                                </Typography>
                            </Box>
                        ))}
                    </Stack>
                )}
            </Paper>
        </Stack>
    );
}
