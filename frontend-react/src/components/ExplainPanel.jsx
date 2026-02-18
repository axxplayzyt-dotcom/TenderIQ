import React, { useState, useCallback, useMemo } from 'react';
import {
    Paper, Typography, Box, Select, MenuItem,
    Button, Chip, CircularProgress, Stack, Divider,
} from '@mui/material';
import { Compare, EmojiEvents, TrendingUp } from '@mui/icons-material';
import { explainBids } from '../api';

/* ── Auto-generated explanation for the top-ranked bidder ── */
function TopBidderSummary({ results }) {
    if (!results || results.length === 0) return null;

    const top = results[0];
    const reasons = [];

    // Find which scores are the best across all bidders
    const scoreKeys = [
        { key: 'price_score', label: 'Lowest cost / best price competitiveness' },
        { key: 'experience_score', label: 'Highest experience & track record' },
        { key: 'compliance_score', label: 'Valid certifications & compliance' },
        { key: 'timeline_score', label: 'Best timeline efficiency' },
    ];

    for (const { key, label } of scoreKeys) {
        const isTop = results.every((r) => top[key] >= (r[key] || 0));
        const topVal = top[key]?.toFixed(1);
        if (isTop && top[key] > 50) {
            reasons.push({ label, score: topVal, strong: true });
        } else if (top[key] > 70) {
            reasons.push({ label: `Strong ${label.toLowerCase()}`, score: topVal, strong: false });
        }
    }

    // Always add total score reason
    if (reasons.length === 0) {
        reasons.push({ label: 'Highest overall weighted score', score: top.total_score?.toFixed(1), strong: true });
    }

    // Confidence
    const confidence = top.confidence;

    return (
        <Paper
            elevation={0}
            sx={{
                p: 2.5,
                mb: 2,
                border: '1px solid',
                borderColor: 'success.main',
                borderRadius: 2,
                background: 'linear-gradient(135deg, rgba(52,211,153,0.08) 0%, rgba(99,102,241,0.05) 100%)',
            }}
        >
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                <EmojiEvents sx={{ color: 'warning.main', fontSize: 28 }} />
                <Typography variant="subtitle1" fontWeight={800}>
                    Why {top.Bidder_Company} was selected as #1
                </Typography>
                {confidence != null && (
                    <Chip
                        label={`Confidence: ${Math.round(confidence * 100)}%`}
                        size="small"
                        color={confidence >= 0.8 ? 'success' : confidence >= 0.6 ? 'warning' : 'error'}
                        variant="filled"
                        sx={{ fontWeight: 700, ml: 'auto' }}
                    />
                )}
            </Stack>

            <Box component="ul" sx={{ pl: 2.5, m: 0 }}>
                {reasons.map((r, i) => (
                    <Box component="li" key={i} sx={{ mb: 0.5 }}>
                        <Typography variant="body2" component="span">
                            {r.strong ? '✅' : '•'} {r.label}
                            {r.score && (
                                <Chip
                                    label={r.score}
                                    size="small"
                                    color={r.strong ? 'success' : 'default'}
                                    variant="outlined"
                                    sx={{ ml: 1, fontWeight: 700, fontSize: '0.7rem', height: 20 }}
                                />
                            )}
                        </Typography>
                    </Box>
                ))}
            </Box>

            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                Total Score: <strong>{top.total_score?.toFixed(1)}</strong> •
                {results.length > 1 && ` Lead over #2: +${((top.total_score || 0) - (results[1]?.total_score || 0)).toFixed(1)} pts`}
            </Typography>
        </Paper>
    );
}

/* ── Main ExplainPanel ── */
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
            {/* Auto-explanation for #1 bidder */}
            <TopBidderSummary results={results} />

            {/* Manual comparison */}
            <Paper elevation={0} sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h6" gutterBottom>🤖 AI Decision Explanation</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Select two bidders to understand why one is ranked higher
                </Typography>

                <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap', mb: 2 }}>
                    <Select
                        value={idxA}
                        onChange={(e) => setIdxA(e.target.value)}
                        displayEmpty
                        size="small"
                        sx={{ flex: 1, minWidth: 200 }}
                    >
                        <MenuItem value="" disabled>— Bidder A —</MenuItem>
                        {results.map((r, i) => (
                            <MenuItem key={`a-${i}`} value={i}>
                                #{r.rank} — {r.Bidder_Company} ({r.total_score?.toFixed(1)})
                            </MenuItem>
                        ))}
                    </Select>

                    <Chip label="VS" color="primary" variant="outlined" sx={{ fontWeight: 800 }} />

                    <Select
                        value={idxB}
                        onChange={(e) => setIdxB(e.target.value)}
                        displayEmpty
                        size="small"
                        sx={{ flex: 1, minWidth: 200 }}
                    >
                        <MenuItem value="" disabled>— Bidder B —</MenuItem>
                        {results.map((r, i) => (
                            <MenuItem key={`b-${i}`} value={i}>
                                #{r.rank} — {r.Bidder_Company} ({r.total_score?.toFixed(1)})
                            </MenuItem>
                        ))}
                    </Select>

                    <Button
                        variant="contained"
                        color="success"
                        onClick={handleCompare}
                        disabled={loading}
                        startIcon={loading ? <CircularProgress size={16} /> : <Compare />}
                    >
                        Compare
                    </Button>
                </Box>

                {explanation && (
                    <Box
                        sx={{
                            bgcolor: 'action.hover',
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 2,
                            p: 2,
                            fontFamily: "'Inter', monospace",
                            fontSize: '0.82rem',
                            lineHeight: 1.8,
                            whiteSpace: 'pre-wrap',
                            wordBreak: 'break-word',
                            maxHeight: 450,
                            overflowY: 'auto',
                        }}
                    >
                        {explanation}
                    </Box>
                )}
            </Paper>
        </Stack>
    );
}
