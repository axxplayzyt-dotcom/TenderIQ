import React, { useState, useEffect } from 'react';
import {
    Paper, Typography, Box, Button, Stack, Chip,
    Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, TableSortLabel, IconButton, Tooltip,
} from '@mui/material';
import { Visibility, Delete, History, DeleteSweep } from '@mui/icons-material';

function statusInfo(count) {
    if (count >= 10) return { label: 'Full', color: 'success' };
    if (count >= 5) return { label: 'Multi', color: 'info' };
    return { label: 'Quick', color: 'warning' };
}

export default function HistoryPanel({ onView }) {
    const [history, setHistory] = useState([]);
    const [orderBy, setOrderBy] = useState('date');
    const [order, setOrder] = useState('desc');

    useEffect(() => {
        setHistory(JSON.parse(localStorage.getItem('evalHistory') || '[]'));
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
        setOrder(orderBy === col && order === 'asc' ? 'desc' : 'asc');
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
            <Paper sx={{ p: 4, textAlign: 'center' }}>
                <History sx={{ fontSize: 40, color: 'text.secondary', mb: 1 }} />
                <Typography variant="h5" color="text.secondary">No history yet</Typography>
                <Typography variant="body2" color="text.secondary">Evaluate bids to see records here.</Typography>
            </Paper>
        );
    }

    return (
        <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h5">Evaluation Records</Typography>
                <Button size="small" color="error" variant="outlined" onClick={handleClearAll} startIcon={<DeleteSweep sx={{ fontSize: 16 }} />}>
                    Clear All
                </Button>
            </Box>

            <TableContainer sx={{ maxHeight: 420 }}>
                <Table stickyHeader size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>
                                <TableSortLabel active={orderBy === 'date'} direction={orderBy === 'date' ? order : 'desc'} onClick={() => handleSort('date')}>Date</TableSortLabel>
                            </TableCell>
                            <TableCell>File</TableCell>
                            <TableCell align="center">
                                <TableSortLabel active={orderBy === 'count'} direction={orderBy === 'count' ? order : 'asc'} onClick={() => handleSort('count')}>Bids</TableSortLabel>
                            </TableCell>
                            <TableCell>
                                <TableSortLabel active={orderBy === 'topScore'} direction={orderBy === 'topScore' ? order : 'asc'} onClick={() => handleSort('topScore')}>Score</TableSortLabel>
                            </TableCell>
                            <TableCell>Winner</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {sorted.map((item) => {
                            const st = statusInfo(item.count);
                            return (
                                <TableRow key={item.id} hover>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight={500}>{new Date(item.date).toLocaleDateString()}</Typography>
                                        <Typography variant="caption" color="text.secondary">{new Date(item.date).toLocaleTimeString()}</Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>{item.fileName || 'uploaded.json'}</Typography>
                                    </TableCell>
                                    <TableCell align="center">
                                        <Chip label={item.count} size="small" variant="outlined" sx={{ fontWeight: 600, minWidth: 32, fontSize: '0.6875rem' }} />
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight={600} color="success.main">{item.topScore?.toFixed?.(1) ?? item.topScore}</Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight={500}>{item.topBidder}</Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Chip label={st.label} size="small" color={st.color} variant="outlined" sx={{ fontSize: '0.625rem', fontWeight: 600 }} />
                                    </TableCell>
                                    <TableCell align="right">
                                        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                                            <Tooltip title="View" arrow>
                                                <IconButton size="small" color="primary" onClick={() => onView(item.results)}>
                                                    <Visibility sx={{ fontSize: 16 }} />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Delete" arrow>
                                                <IconButton size="small" color="error" onClick={() => handleDelete(item.id)}>
                                                    <Delete sx={{ fontSize: 16 }} />
                                                </IconButton>
                                            </Tooltip>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>

            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                {history.length} record{history.length !== 1 ? 's' : ''} • Browser storage
            </Typography>
        </Paper>
    );
}
