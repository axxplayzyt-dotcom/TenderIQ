import React, { useState, useEffect } from 'react';
import {
    Paper, Typography, Box, Button, Stack, Chip,
    Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, TableSortLabel, IconButton,
    Tooltip,
} from '@mui/material';
import { Visibility, Delete, History, DeleteSweep } from '@mui/icons-material';

function statusColor(count) {
    if (count >= 10) return 'success';
    if (count >= 5) return 'info';
    return 'warning';
}

function statusLabel(count) {
    if (count >= 10) return 'Full Evaluation';
    if (count >= 5) return 'Multi-Bid';
    return 'Quick Eval';
}

export default function HistoryPanel({ onView }) {
    const [history, setHistory] = useState([]);
    const [orderBy, setOrderBy] = useState('date');
    const [order, setOrder] = useState('desc');

    useEffect(() => {
        const data = JSON.parse(localStorage.getItem('evalHistory') || '[]');
        setHistory(data);
    }, []);

    const handleDelete = (id) => {
        const updated = history.filter((h) => h.id !== id);
        setHistory(updated);
        localStorage.setItem('evalHistory', JSON.stringify(updated));
    };

    const handleClearAll = () => {
        setHistory([]);
        localStorage.removeItem('evalHistory');
    };

    const handleSort = (col) => {
        const isAsc = orderBy === col && order === 'asc';
        setOrder(isAsc ? 'desc' : 'asc');
        setOrderBy(col);
    };

    const sorted = [...history].sort((a, b) => {
        let av, bv;
        if (orderBy === 'date') { av = new Date(a.date); bv = new Date(b.date); }
        else if (orderBy === 'topScore') { av = a.topScore || 0; bv = b.topScore || 0; }
        else if (orderBy === 'count') { av = a.count || 0; bv = b.count || 0; }
        else { av = a[orderBy]; bv = b[orderBy]; }
        return order === 'asc' ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
    });

    if (history.length === 0) {
        return (
            <Paper elevation={0} sx={{ p: 4, border: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
                <History sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                <Typography variant="h6" color="text.secondary">No Evaluation History</Typography>
                <Typography variant="body2" color="text.secondary">
                    Upload and evaluate bids to see history here
                </Typography>
            </Paper>
        );
    }

    return (
        <Paper elevation={0} sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">📜 Evaluation History</Typography>
                <Button
                    size="small"
                    color="error"
                    variant="outlined"
                    onClick={handleClearAll}
                    startIcon={<DeleteSweep />}
                >
                    Clear All
                </Button>
            </Box>

            <TableContainer sx={{ maxHeight: 420 }}>
                <Table stickyHeader size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>
                                <TableSortLabel
                                    active={orderBy === 'date'}
                                    direction={orderBy === 'date' ? order : 'desc'}
                                    onClick={() => handleSort('date')}
                                >
                                    Date
                                </TableSortLabel>
                            </TableCell>
                            <TableCell>File</TableCell>
                            <TableCell align="center">
                                <TableSortLabel
                                    active={orderBy === 'count'}
                                    direction={orderBy === 'count' ? order : 'asc'}
                                    onClick={() => handleSort('count')}
                                >
                                    Bids
                                </TableSortLabel>
                            </TableCell>
                            <TableCell>
                                <TableSortLabel
                                    active={orderBy === 'topScore'}
                                    direction={orderBy === 'topScore' ? order : 'asc'}
                                    onClick={() => handleSort('topScore')}
                                >
                                    Top Score
                                </TableSortLabel>
                            </TableCell>
                            <TableCell>Winner</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {sorted.map((item) => (
                            <TableRow
                                key={item.id}
                                hover
                                sx={{ '&:hover': { bgcolor: 'action.hover' } }}
                            >
                                <TableCell>
                                    <Typography variant="body2" fontWeight={600}>
                                        {new Date(item.date).toLocaleDateString()}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {new Date(item.date).toLocaleTimeString()}
                                    </Typography>
                                </TableCell>
                                <TableCell>
                                    <Chip
                                        label={item.fileName || 'uploaded.json'}
                                        size="small"
                                        variant="outlined"
                                        sx={{ fontFamily: 'monospace', fontSize: '0.7rem' }}
                                    />
                                </TableCell>
                                <TableCell align="center">
                                    <Chip
                                        label={item.count}
                                        size="small"
                                        color="primary"
                                        variant="filled"
                                        sx={{ fontWeight: 800, minWidth: 32 }}
                                    />
                                </TableCell>
                                <TableCell>
                                    <Typography
                                        variant="body2"
                                        fontWeight={800}
                                        color="success.main"
                                        sx={{ fontVariantNumeric: 'tabular-nums' }}
                                    >
                                        {item.topScore?.toFixed?.(1) ?? item.topScore}
                                    </Typography>
                                </TableCell>
                                <TableCell>
                                    <Typography variant="body2" fontWeight={600}>
                                        {item.topBidder}
                                    </Typography>
                                </TableCell>
                                <TableCell>
                                    <Chip
                                        label={statusLabel(item.count)}
                                        size="small"
                                        color={statusColor(item.count)}
                                        variant="outlined"
                                        sx={{ fontSize: '0.65rem', fontWeight: 700 }}
                                    />
                                </TableCell>
                                <TableCell align="right">
                                    <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                                        <Tooltip title="View results">
                                            <IconButton
                                                size="small"
                                                color="primary"
                                                onClick={() => onView(item.results)}
                                            >
                                                <Visibility fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Delete">
                                            <IconButton
                                                size="small"
                                                color="error"
                                                onClick={() => handleDelete(item.id)}
                                            >
                                                <Delete fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    </Stack>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                Showing {history.length} evaluation{history.length !== 1 ? 's' : ''} • Stored in browser
            </Typography>
        </Paper>
    );
}
