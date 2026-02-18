import { useState } from 'react';
import { Box, Typography, Paper, Chip, Stack, Alert } from '@mui/material';
import ResultsTable from '../components/dashboard/ResultsTable';
import RankingChart from '../components/charts/RankingChart';
import ExplainPanel from '../components/dashboard/ExplainPanel';
import ExportButton from '../components/dashboard/ExportButton';

function StatCard({ label, value, color = 'primary' }) {
    return (
        <Paper sx={{ px: 2, py: 1.5, display: 'flex', flexDirection: 'column', minWidth: 100 }}>
            <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600, fontSize: '0.625rem' }}>
                {label}
            </Typography>
            <Typography variant="h4" fontWeight={700} color={`${color}.main`}>
                {value}
            </Typography>
        </Paper>
    );
}

import ReviewDrawer from '../components/dashboard/ReviewDrawer';

export default function ResultsPage({ results, role }) {
    const [selectedBid, setSelectedBid] = useState(null);
    const [reviewDrawerOpen, setReviewDrawerOpen] = useState(false);
    const [reviewTender, setReviewTender] = useState(null);

    const handleReview = (tender) => {
        setReviewTender(tender);
        setReviewDrawerOpen(true);
    };

    if (!results || results.length === 0) {
        return (
            <Stack spacing={3}>
                <Box>
                    <Typography variant="h3" sx={{ mb: 0.5 }}>Results</Typography>
                    <Typography variant="body2" color="text.secondary">Evaluation results will appear here after uploading bids.</Typography>
                </Box>
                <Alert severity="info" sx={{ fontSize: '0.8125rem' }}>No results yet. Go to Upload to evaluate bids.</Alert>
            </Stack>
        );
    }

    const avg = (key) => (results.reduce((s, r) => s + (r[key] || 0), 0) / results.length).toFixed(1);
    const avgConf = results.reduce((s, r) => s + (r.confidence || 0), 0) / results.length;
    const avgConfPct = Math.round(avgConf * 100);

    return (
        <Stack spacing={3}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                <Box>
                    <Typography variant="h3" sx={{ mb: 0.5 }}>Results</Typography>
                    <Typography variant="body2" color="text.secondary">
                        {results.length} bid{results.length !== 1 ? 's' : ''} evaluated • Winner: {results[0]?.Bidder_Company}
                    </Typography>
                </Box>
                {role === 'Admin' && <ExportButton results={results} />}
            </Box>

            {/* Stats */}
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <StatCard label="Total Bids" value={results.length} />
                <StatCard label="Top Score" value={results[0]?.total_score?.toFixed(1)} color="success" />
                <StatCard label="Avg Price" value={avg('price_score')} />
                <StatCard label="Avg Experience" value={avg('experience_score')} />
                <StatCard label="Avg Compliance" value={avg('compliance_score')} />
                <StatCard label="Confidence" value={`${avgConfPct}%`} color={avgConfPct >= 75 ? 'success' : 'warning'} />
            </Box>

            <ResultsTable results={results} onSelectBid={setSelectedBid} onReview={handleReview} />
            <RankingChart results={results} selectedBid={selectedBid} />
            <ExplainPanel results={results} />

            <ReviewDrawer
                open={reviewDrawerOpen}
                onClose={() => setReviewDrawerOpen(false)}
                tender={reviewTender}
            />
        </Stack>
    );
}
