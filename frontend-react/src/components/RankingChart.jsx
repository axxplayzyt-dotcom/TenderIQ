import React, { useMemo, useState } from 'react';
import { Paper, Typography, Box, ToggleButtonGroup, ToggleButton } from '@mui/material';
import { BarChart, Radar, Timeline } from '@mui/icons-material';
import {
    Chart as ChartJS,
    CategoryScale, LinearScale, BarElement,
    RadialLinearScale, PointElement, LineElement, Filler,
    Tooltip, Legend,
} from 'chart.js';
import { Bar, Radar as RadarChart, Line } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale, LinearScale, BarElement,
    RadialLinearScale, PointElement, LineElement, Filler,
    Tooltip, Legend
);

const COLORS = [
    'rgba(99, 102, 241, 0.75)',
    'rgba(167, 139, 250, 0.75)',
    'rgba(52, 211, 153, 0.75)',
    'rgba(251, 191, 36, 0.75)',
];

const LINE_COLORS = [
    '#6366f1', '#a78bfa', '#34d399', '#fbbf24', '#f472b6',
    '#38bdf8', '#fb923c', '#a3e635', '#e879f9', '#2dd4bf',
];

const DIMENSIONS = [
    { key: 'price_score', label: 'Price' },
    { key: 'experience_score', label: 'Experience' },
    { key: 'compliance_score', label: 'Compliance' },
    { key: 'timeline_score', label: 'Timeline' },
];

export default function RankingChart({ results, selectedBid }) {
    const [chartType, setChartType] = useState('bar');
    const top = useMemo(() => results.slice(0, 15), [results]);

    /* ── Bar Chart ── */
    const barData = useMemo(() => ({
        labels: top.map((r) => r.Bidder_Company),
        datasets: DIMENSIONS.map(({ key, label }, i) => ({
            label,
            data: top.map((r) => r[key] || 0),
            backgroundColor: COLORS[i],
            borderRadius: 4,
        })),
    }), [top]);

    const barOptions = {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: 'y',
        plugins: {
            legend: { labels: { color: '#94a3b8', font: { family: 'Inter', size: 11 } } },
            tooltip: {
                backgroundColor: 'rgba(10, 14, 26, 0.92)',
                titleColor: '#818cf8',
                bodyColor: '#e2e8f0',
                borderColor: 'rgba(99,102,241,0.3)',
                borderWidth: 1,
            },
        },
        scales: {
            x: {
                stacked: true,
                max: 400,
                grid: { color: 'rgba(255,255,255,0.04)' },
                ticks: { color: '#94a3b8', font: { family: 'Inter' } },
            },
            y: {
                stacked: true,
                grid: { display: false },
                ticks: { color: '#e2e8f0', font: { family: 'Inter', size: 11 } },
            },
        },
    };

    /* ── Radar Chart ── */
    const radarBids = selectedBid ? [selectedBid] : top.slice(0, 5);
    const radarData = useMemo(() => ({
        labels: DIMENSIONS.map((d) => d.label),
        datasets: radarBids.map((bid, i) => ({
            label: bid.Bidder_Company,
            data: DIMENSIONS.map((d) => bid[d.key] || 0),
            backgroundColor: COLORS[i % COLORS.length].replace('0.75', '0.2'),
            borderColor: COLORS[i % COLORS.length],
            borderWidth: 2,
            pointBackgroundColor: COLORS[i % COLORS.length],
        })),
    }), [radarBids]);

    const radarOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { labels: { color: '#94a3b8', font: { family: 'Inter', size: 11 } } },
        },
        scales: {
            r: {
                beginAtZero: true,
                max: 100,
                grid: { color: 'rgba(255,255,255,0.08)' },
                angleLines: { color: 'rgba(255,255,255,0.08)' },
                pointLabels: { color: '#e2e8f0', font: { family: 'Inter', size: 12 } },
                ticks: { backdropColor: 'transparent', color: '#94a3b8' },
            },
        },
    };

    /* ── Ranking Line Graph ── */
    const rankingData = useMemo(() => ({
        labels: ['Price', 'Experience', 'Compliance', 'Timeline', 'Total'],
        datasets: top.slice(0, 8).map((bid, i) => ({
            label: `#${bid.rank} ${bid.Bidder_Company}`,
            data: [
                bid.price_score || 0,
                bid.experience_score || 0,
                bid.compliance_score || 0,
                bid.timeline_score || 0,
                bid.total_score || 0,
            ],
            borderColor: LINE_COLORS[i % LINE_COLORS.length],
            backgroundColor: LINE_COLORS[i % LINE_COLORS.length] + '20',
            borderWidth: bid.rank === 1 ? 3 : 2,
            pointRadius: bid.rank === 1 ? 5 : 3,
            pointHoverRadius: 7,
            tension: 0.3,
            fill: bid.rank === 1,
        })),
    }), [top]);

    const rankingOptions = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
            legend: {
                labels: { color: '#94a3b8', font: { family: 'Inter', size: 10 }, boxWidth: 14 },
                position: 'bottom',
            },
            tooltip: {
                backgroundColor: 'rgba(10, 14, 26, 0.92)',
                titleColor: '#818cf8',
                bodyColor: '#e2e8f0',
                borderColor: 'rgba(99,102,241,0.3)',
                borderWidth: 1,
            },
        },
        scales: {
            x: {
                grid: { color: 'rgba(255,255,255,0.06)' },
                ticks: { color: '#e2e8f0', font: { family: 'Inter', size: 12 } },
            },
            y: {
                min: 0,
                max: 100,
                grid: { color: 'rgba(255,255,255,0.06)' },
                ticks: { color: '#94a3b8', font: { family: 'Inter' } },
                title: { display: true, text: 'Score', color: '#94a3b8' },
            },
        },
    };

    return (
        <Paper elevation={0} sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                <Typography variant="h6">📈 Ranking Chart</Typography>
                <ToggleButtonGroup
                    value={chartType}
                    exclusive
                    onChange={(_, v) => v && setChartType(v)}
                    size="small"
                >
                    <ToggleButton value="bar"><BarChart fontSize="small" sx={{ mr: 0.5 }} /> Bar</ToggleButton>
                    <ToggleButton value="radar"><Radar fontSize="small" sx={{ mr: 0.5 }} /> Radar</ToggleButton>
                    <ToggleButton value="ranking"><Timeline fontSize="small" sx={{ mr: 0.5 }} /> Ranking</ToggleButton>
                </ToggleButtonGroup>
            </Box>

            <Box sx={{ height: chartType === 'bar' ? 420 : 380, position: 'relative' }}>
                {chartType === 'bar' && <Bar data={barData} options={barOptions} />}
                {chartType === 'radar' && <RadarChart data={radarData} options={radarOptions} />}
                {chartType === 'ranking' && <Line data={rankingData} options={rankingOptions} />}
            </Box>

            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                {chartType === 'radar'
                    ? (selectedBid ? `Showing: ${selectedBid.Bidder_Company}` : 'Showing top 5 bidders — click a row in the table to focus')
                    : chartType === 'ranking'
                        ? 'Score comparison across all dimensions — #1 ranked bidder is highlighted'
                        : `Showing top ${top.length} bidders by stacked score`
                }
            </Typography>
        </Paper>
    );
}
