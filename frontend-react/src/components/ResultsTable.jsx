import React, { useState, useMemo } from 'react';
import {
    Paper, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, TableSortLabel, TextField, Box,
    Typography, Chip, InputAdornment, LinearProgress, Tooltip,
} from '@mui/material';
import { Search, Speed } from '@mui/icons-material';

const SCORE_COLS = [
    { key: 'price_score', label: 'Price' },
    { key: 'experience_score', label: 'Experience' },
    { key: 'compliance_score', label: 'Compliance' },
    { key: 'timeline_score', label: 'Timeline' },
    { key: 'total_score', label: 'Total' },
];

function scoreColor(val) {
    if (val >= 75) return 'success';
    if (val >= 50) return 'warning';
    return 'error';
}

function RankBadge({ rank }) {
    if (rank === 1) return <Chip label="🥇 1" size="small" sx={{ fontWeight: 800, bgcolor: '#fbbf24', color: '#000' }} />;
    if (rank === 2) return <Chip label="🥈 2" size="small" sx={{ fontWeight: 800, bgcolor: '#94a3b8', color: '#000' }} />;
    if (rank === 3) return <Chip label="🥉 3" size="small" sx={{ fontWeight: 800, bgcolor: '#d97706', color: '#fff' }} />;
    return <Chip label={rank} size="small" variant="outlined" color="primary" sx={{ fontWeight: 700 }} />;
}

function ConfidenceBar({ value }) {
    if (value == null) return <Typography variant="caption" color="text.secondary">—</Typography>;
    const pct = Math.round(value * 100);
    const color = pct >= 80 ? 'success' : pct >= 60 ? 'warning' : 'error';
    return (
        <Tooltip title={`Model confidence: ${pct}%`} arrow>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 80 }}>
                <LinearProgress
                    variant="determinate"
                    value={pct}
                    color={color}
                    sx={{
                        flex: 1,
                        height: 6,
                        borderRadius: 3,
                        bgcolor: 'action.hover',
                    }}
                />
                <Typography
                    variant="caption"
                    fontWeight={700}
                    color={`${color}.main`}
                    sx={{ fontVariantNumeric: 'tabular-nums', minWidth: 28 }}
                >
                    {pct}%
                </Typography>
            </Box>
        </Tooltip>
    );
}

export default function ResultsTable({ results, onSelectBid }) {
    const [orderBy, setOrderBy] = useState('rank');
    const [order, setOrder] = useState('asc');
    const [search, setSearch] = useState('');

    const handleSort = (col) => {
        const isAsc = orderBy === col && order === 'asc';
        setOrder(isAsc ? 'desc' : 'asc');
        setOrderBy(col);
    };

    const filtered = useMemo(() => {
        let data = [...results];
        if (search.trim()) {
            const q = search.toLowerCase();
            data = data.filter((r) =>
                r.Bidder_Company?.toLowerCase().includes(q) ||
                r.Bid_ID?.toLowerCase().includes(q)
            );
        }
        data.sort((a, b) => {
            const av = a[orderBy] ?? 0;
            const bv = b[orderBy] ?? 0;
            return order === 'asc' ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
        });
        return data;
    }, [results, search, orderBy, order]);

    return (
        <Paper elevation={0} sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="h6">📊 Score Table</Typography>
                    <Chip
                        label={`${results.length} bid${results.length !== 1 ? 's' : ''}`}
                        size="small"
                        color="primary"
                        variant="outlined"
                        sx={{ fontWeight: 700 }}
                    />
                </Box>
                <TextField
                    size="small"
                    placeholder="Search company…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    InputProps={{
                        startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment>,
                    }}
                    sx={{ width: 240 }}
                />
            </Box>

            <TableContainer sx={{ maxHeight: 520 }}>
                <Table stickyHeader size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>
                                <TableSortLabel
                                    active={orderBy === 'rank'}
                                    direction={orderBy === 'rank' ? order : 'asc'}
                                    onClick={() => handleSort('rank')}
                                >
                                    Rank
                                </TableSortLabel>
                            </TableCell>
                            <TableCell>
                                <TableSortLabel
                                    active={orderBy === 'Bidder_Company'}
                                    direction={orderBy === 'Bidder_Company' ? order : 'asc'}
                                    onClick={() => handleSort('Bidder_Company')}
                                >
                                    Company
                                </TableSortLabel>
                            </TableCell>
                            {SCORE_COLS.map(({ key, label }) => (
                                <TableCell key={key} align="right">
                                    <TableSortLabel
                                        active={orderBy === key}
                                        direction={orderBy === key ? order : 'asc'}
                                        onClick={() => handleSort(key)}
                                    >
                                        {label}
                                    </TableSortLabel>
                                </TableCell>
                            ))}
                            <TableCell align="center">
                                <TableSortLabel
                                    active={orderBy === 'confidence'}
                                    direction={orderBy === 'confidence' ? order : 'asc'}
                                    onClick={() => handleSort('confidence')}
                                >
                                    Confidence
                                </TableSortLabel>
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filtered.map((r) => (
                            <TableRow
                                key={r.Bid_ID || r.rank}
                                hover
                                onClick={() => onSelectBid?.(r)}
                                sx={{ cursor: onSelectBid ? 'pointer' : 'default' }}
                            >
                                <TableCell><RankBadge rank={r.rank} /></TableCell>
                                <TableCell>
                                    <Typography variant="body2" fontWeight={600}>{r.Bidder_Company}</Typography>
                                </TableCell>
                                {SCORE_COLS.map(({ key }) => (
                                    <TableCell key={key} align="right">
                                        <Chip
                                            label={r[key]?.toFixed?.(1) ?? r[key]}
                                            size="small"
                                            color={scoreColor(r[key])}
                                            variant="outlined"
                                            sx={{ fontWeight: 700, minWidth: 52, fontVariantNumeric: 'tabular-nums' }}
                                        />
                                    </TableCell>
                                ))}
                                <TableCell align="center">
                                    <ConfidenceBar value={r.confidence} />
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                Showing {filtered.length} of {results.length} bids • Click column headers to sort • Click row to select for radar
            </Typography>
        </Paper>
    );
}
