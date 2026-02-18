import React, { useState, useCallback, useMemo } from 'react';
import {
    Paper, Typography, Box, Select, MenuItem,
    Button, Chip, CircularProgress, Stack,
} from '@mui/material';
import { Compare, EmojiEvents } from '@mui/icons-material';
import { explainBids } from '../../api';

/* ── Auto-explanation for top-ranked bidder ── */
function TopBidderSummary({ results }) {
    if (!results || results.length === 0) return null;
    const top = results[0];
    const reasons = [];

    const scoreKeys = [
        { key: 'price_score', label: 'Lowest cost / best price competitiveness' },
        { key: 'experience_score', label: 'Highest experience & track record' },
        { key: 'compliance_score', label: 'Valid certifications & compliance' },
        { key: 'timeline_score', label: 'Best timeline efficiency' },
    ];

    for (const { key, label } of scoreKeys) {
        const isTop = results.every((r) => top[key] >= (r[key] || 0));
        if (isTop && top[key] > 50) {
            reasons.push({ label, score: top[key]?.toFixed(1), strong: true });
        } else if (top[key] > 70) {
            reasons.push({ label: `Strong ${label.toLowerCase()}`, score: top[key]?.toFixed(1), strong: false });
        }
    }

    if (reasons.length === 0) {
        reasons.push({ label: 'Highest overall weighted score', score: top.total_score?.toFixed(1), strong: true });
    }

    const confidence = top.confidence;

    return (
        <Paper sx={{ p: 2.5, borderColor: 'success.main' }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                <EmojiEvents sx={{ color: 'warning.main', fontSize: 22 }} />
                <Typography variant="h5">
                    Why {top.Bidder_Company} was selected
                </Typography>
                {confidence != null && (
                    <Chip
                        label={`${Math.round(confidence * 100)}% confidence`}
                        size="small"
                        color={confidence >= 0.8 ? 'success' : confidence >= 0.6 ? 'warning' : 'error'}
                        variant="outlined"
                        sx={{ fontWeight: 600, ml: 'auto', fontSize: '0.6875rem' }}
                    />
                )}
            </Stack>
            <Box component="ul" sx={{ pl: 2.5, m: 0 }}>
                {reasons.map((r, i) => (
                    <Box component="li" key={i} sx={{ mb: 0.5 }}>
                        <Typography variant="body2" component="span">
                            {r.label}
                            {r.score && (
                                <Chip label={r.score} size="small" variant="outlined" sx={{ ml: 1, fontWeight: 600, fontSize: '0.625rem', height: 18 }} />
                            )}
                        </Typography>
                    </Box>
                ))}
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                Total: {top.total_score?.toFixed(1)}
                {results.length > 1 && ` • Lead: +${((top.total_score || 0) - (results[1]?.total_score || 0)).toFixed(1)} pts over #2`}
            </Typography>
        </Paper>
    );
}

/* ── Manual comparison panel ── */
export default function ExplainPanel({ results }) {
    const [idxA, setIdxA] = useState('');
    const [idxB, setIdxB] = useState('');
    const [explanation, setExplanation] = useState('');
    const [loading, setLoading] = useState(false);

    const handleCompare = useCallback(async () => {
        if (idxA === '' || idxB === '' || idxA === idxB) {
            setExplanation('Please select two different bidders.');
            return;
        }
        setLoading(true);
        setExplanation('');
        try {
            const res = await explainBids(results[idxA], results[idxB]);
            setExplanation(res.data.explanation);
        } catch (err) {
            setExplanation(`Error: ${err.message}`);
        } finally {
            setLoading(false);
        }
    }, [idxA, idxB, results]);

    return (
        <Stack spacing={2}>
            <TopBidderSummary results={results} />

            <Paper sx={{ p: 3 }}>
                <Typography variant="h5" sx={{ mb: 0.5 }}>Compare Bidders</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Select two bidders to understand ranking differences.
                </Typography>
                <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap', mb: 2 }}>
                    <Select value={idxA} onChange={(e) => setIdxA(e.target.value)} displayEmpty size="small" sx={{ flex: 1, minWidth: 180 }}>
                        <MenuItem value="" disabled>Bidder A</MenuItem>
                        {results.map((r, i) => (
                            <MenuItem key={`a-${i}`} value={i}>#{r.rank} {r.Bidder_Company}</MenuItem>
                        ))}
                    </Select>
                    <Typography variant="caption" fontWeight={600} color="text.secondary">VS</Typography>
                    <Select value={idxB} onChange={(e) => setIdxB(e.target.value)} displayEmpty size="small" sx={{ flex: 1, minWidth: 180 }}>
                        <MenuItem value="" disabled>Bidder B</MenuItem>
                        {results.map((r, i) => (
                            <MenuItem key={`b-${i}`} value={i}>#{r.rank} {r.Bidder_Company}</MenuItem>
                        ))}
                    </Select>
                    <Button variant="contained" onClick={handleCompare} disabled={loading} startIcon={loading ? <CircularProgress size={14} /> : <Compare sx={{ fontSize: 16 }} />} size="small">
                        Compare
                    </Button>
                </Box>
                {explanation && (
                    <Box sx={{ bgcolor: 'action.hover', borderRadius: '6px', p: 2, fontSize: '0.8125rem', lineHeight: 1.7, whiteSpace: 'pre-wrap', maxHeight: 400, overflowY: 'auto' }}>
                        {explanation}
                    </Box>
                )}
            </Paper>
        </Stack>
    );
}
