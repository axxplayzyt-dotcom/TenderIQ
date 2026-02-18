import { useState, useEffect } from 'react';
import {
    Box, Typography, Paper, Grid, Button, Chip, Stack,
    Dialog, DialogTitle, DialogContent, TextField, DialogActions,
    CircularProgress, Alert, Table, TableBody, TableCell, TableContainer, TableRow
} from '@mui/material';
import {
    CloudSync, AccountBalance, Storage, CheckCircle,
    Cancel, SettingsInputComponent, Search, Business, ReceiptLong
} from '@mui/icons-material';

const INTEGRATIONS = [
    {
        id: 'odisha-etender',
        name: 'Odisha e-Tender',
        description: 'Auto-sync active tenders and bid documents from state portal.',
        icon: <AccountBalance sx={{ fontSize: 40, color: '#F4B400' }} />,
        status: 'connected',
        lastSync: '10 mins ago'
    },
    {
        id: 'digilocker',
        name: 'DigiLocker',
        description: 'Verify bidder KYC documents (PAN, GST) via National API.',
        icon: <CloudSync sx={{ fontSize: 40, color: '#0F9D58' }} />,
        status: 'connected',
        lastSync: 'Verified 5 docs today'
    },
    {
        id: 'gstn',
        name: 'GST Network',
        description: 'Validate GSTIN and check filing status in real-time.',
        icon: <ReceiptLong sx={{ fontSize: 40, color: '#E45E25' }} />,
        status: 'connected',
        lastSync: 'Live',
        hasLookup: true,
        lookupLabel: 'Validate GSTIN',
        apiPath: '/api/integrations/gstn/'
    },
    {
        id: 'mca',
        name: 'MCA 21 (CIN)',
        description: 'Fetch company details via Corporate Identity Number.',
        icon: <Business sx={{ fontSize: 40, color: '#1976D2' }} />,
        status: 'connected',
        lastSync: 'Live',
        hasLookup: true,
        lookupLabel: 'Lookup CIN',
        apiPath: '/api/integrations/cin/'
    },
    {
        id: 'sap-erp',
        name: 'SAP S/4HANA',
        description: 'Push awarded contracts and generate POs in ERP system.',
        icon: <Storage sx={{ fontSize: 40, color: '#4285F4' }} />,
        status: 'disconnected',
        lastSync: 'Never'
    }
];

export default function IntegrationsPage() {
    const [configOpen, setConfigOpen] = useState(false);
    const [lookupOpen, setLookupOpen] = useState(false);
    const [selected, setSelected] = useState(null);

    // Lookup state
    const [query, setQuery] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleConfigure = (integration) => {
        setSelected(integration);
        if (integration.hasLookup) {
            setQuery('');
            setResult(null);
            setError('');
            setLookupOpen(true);
        } else {
            setConfigOpen(true);
        }
    };

    const handleLookup = async () => {
        if (!query) return;
        setLoading(true);
        setError('');
        setResult(null);
        try {
            const res = await fetch(`http://localhost:8001${selected.apiPath}${query}`);
            if (!res.ok) throw new Error("Lookup failed");
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            setResult(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Stack spacing={3}>
            <Box>
                <Typography variant="h3" sx={{ mb: 0.5 }}>Integrations</Typography>
                <Typography variant="body2" color="text.secondary">
                    Connect TenderIQ with government portals and enterprise systems.
                </Typography>
            </Box>

            <Grid container spacing={3}>
                {INTEGRATIONS.map((item) => (
                    <Grid item xs={12} md={6} lg={4} key={item.id}>
                        <Paper sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
                            <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                                {item.icon}
                                <Chip
                                    label={item.status === 'connected' ? 'Active' : 'Inactive'}
                                    color={item.status === 'connected' ? 'success' : 'default'}
                                    size="small"
                                    variant="outlined"
                                    icon={item.status === 'connected' ? <CheckCircle /> : <Cancel />}
                                />
                            </Box>

                            <Typography variant="h6" gutterBottom>{item.name}</Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, flex: 1 }}>
                                {item.description}
                            </Typography>

                            <Box sx={{ pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                                <Typography variant="caption" display="block" sx={{ mb: 2, color: 'text.secondary' }}>
                                    {item.status === 'connected' ? `Last sync: ${item.lastSync}` : 'Not configured'}
                                </Typography>
                                <Button
                                    variant="outlined"
                                    fullWidth
                                    startIcon={item.hasLookup ? <Search /> : <SettingsInputComponent />}
                                    onClick={() => handleConfigure(item)}
                                >
                                    {item.hasLookup ? item.lookupLabel : 'Configure'}
                                </Button>
                            </Box>
                        </Paper>
                    </Grid>
                ))}
            </Grid>

            {/* Config Modal */}
            <Dialog open={configOpen} onClose={() => setConfigOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Configure {selected?.name}</DialogTitle>
                <DialogContent>
                    <Stack spacing={2} sx={{ mt: 1 }}>
                        <TextField label="API Endpoint / URL" fullWidth defaultValue="https://api.odisha.gov.in/etender/v1" />
                        <TextField label="Client ID / API Key" fullWidth type="password" defaultValue="****************" />
                        <TextField label="Client Secret" fullWidth type="password" />
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setConfigOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={() => setConfigOpen(false)}>Save Connection</Button>
                </DialogActions>
            </Dialog>

            {/* Lookup Modal */}
            <Dialog open={lookupOpen} onClose={() => setLookupOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{selected?.lookupLabel}</DialogTitle>
                <DialogContent>
                    <Stack spacing={2} sx={{ mt: 1 }}>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            <TextField
                                label={selected?.id === 'gstn' ? 'Enter GSTIN' : 'Enter CIN'}
                                fullWidth
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                autoFocus
                            />
                            <Button variant="contained" onClick={handleLookup} disabled={loading}>
                                {loading ? <CircularProgress size={24} /> : 'Search'}
                            </Button>
                        </Box>

                        {error && <Alert severity="error">{error}</Alert>}

                        {result && (
                            <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.default' }}>
                                <TableContainer>
                                    <Table size="small">
                                        <TableBody>
                                            {Object.entries(result).map(([key, value]) => (
                                                <TableRow key={key}>
                                                    <TableCell sx={{ fontWeight: 600, textTransform: 'capitalize' }}>
                                                        {key.replace('_', ' ')}
                                                    </TableCell>
                                                    <TableCell>{value}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </Paper>
                        )}
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setLookupOpen(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        </Stack>
    );
}
