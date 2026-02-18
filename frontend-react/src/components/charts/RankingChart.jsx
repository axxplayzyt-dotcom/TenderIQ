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
import { chartColorList } from '../../theme';

ChartJS.register(
    CategoryScale, LinearScale, BarElement,
    RadialLinearScale, PointElement, LineElement, Filler,
    Tooltip, Legend
);

const DIMS = [
    { key: 'price_score', label: 'Price' },
    { key: 'experience_score', label: 'Experience' },
    { key: 'compliance_score', label: 'Compliance' },
    { key: 'timeline_score', label: 'Timeline' },
];

const CHART_COLORS = chartColorList.map((c) => c.border);
const CHART_BG = chartColorList.map((c) => c.bg);

export default function RankingChart({ results, selectedBid }) {
    const [chartType, setChartType] = useState('bar');
    const top = useMemo(() => results.slice(0, 15), [results]);

    /* ── Shared tooltip config ── */
    const tooltipConfig = {
        backgroundColor: 'rgba(9,9,11,0.92)',
        titleColor: '#e5e5e5',
        bodyColor: '#a1a1aa',
        borderColor: 'rgba(99,102,241,0.2)',
        borderWidth: 1,
        padding: 10,
        cornerRadius: 6,
        titleFont: { family: 'Inter', size: 12, weight: '600' },
        bodyFont: { family: 'Inter', size: 11 },
    };

    const legendConfig = {
        labels: { color: '#a1a1aa', font: { family: 'Inter', size: 11 }, boxWidth: 12, padding: 16 },
    };

    /* ── Bar Chart ── */
    const barData = useMemo(() => ({
        labels: top.map((r) => r.Bidder_Company),
        datasets: DIMS.map(({ key, label }, i) => ({
            label,
            data: top.map((r) => r[key] || 0),
            backgroundColor: CHART_BG[i],
            borderColor: CHART_COLORS[i],
            borderWidth: 1,
            borderRadius: 3,
        })),
    }), [top]);

    const barOptions = {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: 'y',
        plugins: { legend: legendConfig, tooltip: tooltipConfig },
        scales: {
            x: { stacked: true, max: 400, grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false }, ticks: { color: '#71717a', font: { family: 'Inter', size: 10 } } },
            y: { stacked: true, grid: { display: false }, ticks: { color: '#a1a1aa', font: { family: 'Inter', size: 11 } } },
        },
    };

    /* ── Radar ── */
    const radarBids = selectedBid ? [selectedBid] : top.slice(0, 5);
    const radarData = useMemo(() => ({
        labels: DIMS.map((d) => d.label),
        datasets: radarBids.map((bid, i) => ({
            label: bid.Bidder_Company,
            data: DIMS.map((d) => bid[d.key] || 0),
            backgroundColor: CHART_BG[i % CHART_BG.length],
            borderColor: CHART_COLORS[i % CHART_COLORS.length],
            borderWidth: 1.5,
            pointBackgroundColor: CHART_COLORS[i % CHART_COLORS.length],
            pointRadius: 3,
        })),
    }), [radarBids]);

    const radarOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: legendConfig },
        scales: {
            r: {
                beginAtZero: true, max: 100,
                grid: { color: 'rgba(255,255,255,0.06)' },
                angleLines: { color: 'rgba(255,255,255,0.06)' },
                pointLabels: { color: '#a1a1aa', font: { family: 'Inter', size: 11 } },
                ticks: { backdropColor: 'transparent', color: '#71717a', font: { size: 9 } },
            },
        },
    };

    /* ── Ranking Line ── */
    const rankData = useMemo(() => ({
        labels: ['Price', 'Experience', 'Compliance', 'Timeline', 'Total'],
        datasets: top.slice(0, 8).map((bid, i) => ({
            label: `#${bid.rank} ${bid.Bidder_Company}`,
            data: [bid.price_score || 0, bid.experience_score || 0, bid.compliance_score || 0, bid.timeline_score || 0, bid.total_score || 0],
            borderColor: CHART_COLORS[i % CHART_COLORS.length],
            backgroundColor: bid.rank === 1 ? CHART_BG[i % CHART_BG.length] : 'transparent',
            borderWidth: bid.rank === 1 ? 2.5 : 1.5,
            pointRadius: bid.rank === 1 ? 4 : 2,
            pointHoverRadius: 6,
            tension: 0.3,
            fill: bid.rank === 1,
        })),
    }), [top]);

    const rankOptions = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { ...legendConfig, position: 'bottom' }, tooltip: tooltipConfig },
        scales: {
            x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#a1a1aa', font: { family: 'Inter', size: 11 } } },
            y: { min: 0, max: 100, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#71717a', font: { family: 'Inter', size: 10 } }, title: { display: true, text: 'Score', color: '#71717a', font: { family: 'Inter', size: 11 } } },
        },
    };

    return (
        <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                <Typography variant="h5">Visualizations</Typography>
                <ToggleButtonGroup value={chartType} exclusive onChange={(_, v) => v && setChartType(v)} size="small">
                    <ToggleButton value="bar" sx={{ fontSize: '0.75rem', px: 1.5 }}><BarChart sx={{ fontSize: 16, mr: 0.5 }} />Bar</ToggleButton>
                    <ToggleButton value="radar" sx={{ fontSize: '0.75rem', px: 1.5 }}><Radar sx={{ fontSize: 16, mr: 0.5 }} />Radar</ToggleButton>
                    <ToggleButton value="ranking" sx={{ fontSize: '0.75rem', px: 1.5 }}><Timeline sx={{ fontSize: 16, mr: 0.5 }} />Ranking</ToggleButton>
                </ToggleButtonGroup>
            </Box>

            <Box sx={{ height: chartType === 'bar' ? 400 : 360, position: 'relative' }}>
                {chartType === 'bar' && <Bar data={barData} options={barOptions} />}
                {chartType === 'radar' && <RadarChart data={radarData} options={radarOptions} />}
                {chartType === 'ranking' && <Line data={rankData} options={rankOptions} />}
            </Box>

            <Typography variant="caption" color="text.secondary" sx={{ mt: 1.5, display: 'block' }}>
                {chartType === 'radar'
                    ? (selectedBid ? `Showing: ${selectedBid.Bidder_Company}` : 'Top 5 bidders • Click table row to focus')
                    : chartType === 'ranking'
                        ? 'Score comparison across dimensions • #1 is highlighted'
                        : `Top ${top.length} bidders by stacked score`}
            </Typography>
        </Paper>
    );
}
