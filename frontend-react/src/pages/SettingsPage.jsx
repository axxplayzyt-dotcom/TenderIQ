import { useState, useCallback } from 'react';
import {
    Box, Typography, Paper, Stack, TextField, Button,
    Switch, FormControlLabel, Select, MenuItem, Divider, Alert,
} from '@mui/material';
import { Save } from '@mui/icons-material';

export default function SettingsPage({ mode, toggleTheme, role, onRoleChange }) {
    const [saved, setSaved] = useState(false);

    const handleSave = useCallback(() => {
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
    }, []);

    return (
        <Stack spacing={3} sx={{ maxWidth: 640 }}>
            <Box>
                <Typography variant="h3" sx={{ mb: 0.5 }}>Settings</Typography>
                <Typography variant="body2" color="text.secondary">Manage your account and preferences.</Typography>
            </Box>

            {saved && <Alert severity="success" sx={{ fontSize: '0.8125rem' }}>Settings saved successfully.</Alert>}

            {/* Profile */}
            <Paper sx={{ p: 3 }}>
                <Typography variant="h5" sx={{ mb: 2 }}>Profile</Typography>
                <Stack spacing={2}>
                    <TextField label="Full Name" defaultValue="Admin User" fullWidth />
                    <TextField label="Email" defaultValue="admin@tenderiq.io" fullWidth />
                    <TextField label="Organization" defaultValue="TenderIQ" fullWidth />
                </Stack>
            </Paper>

            {/* Preferences */}
            <Paper sx={{ p: 3 }}>
                <Typography variant="h5" sx={{ mb: 2 }}>Preferences</Typography>
                <Stack spacing={2}>
                    <FormControlLabel
                        control={<Switch checked={mode === 'dark'} onChange={toggleTheme} />}
                        label={<Typography variant="body2">Dark mode</Typography>}
                    />

                    <Box>
                        <Typography variant="body2" fontWeight={500} sx={{ mb: 0.5 }}>Role</Typography>
                        <Select
                            value={role}
                            onChange={(e) => onRoleChange(e.target.value)}
                            size="small"
                            fullWidth
                        >
                            <MenuItem value="Admin">Admin</MenuItem>
                            <MenuItem value="Reviewer">Reviewer</MenuItem>
                        </Select>
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                            Admin can export reports. Reviewer has read-only access.
                        </Typography>
                    </Box>
                </Stack>
            </Paper>

            {/* Danger */}
            <Paper sx={{ p: 3 }}>
                <Typography variant="h5" sx={{ mb: 1 }}>Data</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Evaluation history is stored in your browser's local storage.
                </Typography>
                <Button
                    variant="outlined"
                    color="error"
                    size="small"
                    onClick={() => { localStorage.removeItem('evalHistory'); handleSave(); }}
                >
                    Clear All History
                </Button>
            </Paper>

            <Box>
                <Button variant="contained" startIcon={<Save sx={{ fontSize: 16 }} />} onClick={handleSave}>
                    Save Changes
                </Button>
            </Box>
        </Stack>
    );
}
