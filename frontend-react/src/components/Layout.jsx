import React from 'react';
import {
    AppBar, Toolbar, Typography, IconButton, Box,
    Select, MenuItem, FormControl, InputLabel, Chip,
} from '@mui/material';
import { DarkMode, LightMode, AdminPanelSettings } from '@mui/icons-material';

export default function Layout({ children, mode, toggleTheme, role, onRoleChange }) {
    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <AppBar
                position="sticky"
                elevation={0}
                sx={{
                    background: mode === 'dark'
                        ? 'rgba(10, 14, 26, 0.85)'
                        : 'rgba(255,255,255,0.9)',
                    backdropFilter: 'blur(16px)',
                    borderBottom: '1px solid',
                    borderColor: mode === 'dark' ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.08)',
                }}
            >
                <Toolbar sx={{ gap: 1.5 }}>
                    <Typography variant="h6" sx={{
                        flexGrow: 1,
                        fontWeight: 800,
                        background: 'linear-gradient(135deg, #818cf8, #a78bfa, #c4b5fd)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                    }}>
                        ⚡ AI Tender Evaluation
                    </Typography>

                    <Chip
                        icon={<AdminPanelSettings fontSize="small" />}
                        label={role}
                        size="small"
                        color={role === 'Admin' ? 'primary' : 'secondary'}
                        variant="outlined"
                        sx={{ fontWeight: 600 }}
                    />

                    <FormControl size="small" sx={{ minWidth: 110 }}>
                        <Select
                            value={role}
                            onChange={(e) => onRoleChange(e.target.value)}
                            variant="outlined"
                            sx={{ fontSize: '0.82rem', height: 34 }}
                        >
                            <MenuItem value="Admin">Admin</MenuItem>
                            <MenuItem value="Reviewer">Reviewer</MenuItem>
                        </Select>
                    </FormControl>

                    <IconButton onClick={toggleTheme} color="inherit" size="small">
                        {mode === 'dark' ? <LightMode /> : <DarkMode />}
                    </IconButton>
                </Toolbar>
            </AppBar>

            <Box sx={{ flex: 1, position: 'relative' }}>
                {children}
            </Box>

            <Box
                component="footer"
                sx={{
                    textAlign: 'center', py: 2, mt: 4,
                    borderTop: '1px solid',
                    borderColor: mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)',
                    color: 'text.secondary',
                    fontSize: '0.78rem',
                }}
            >
                AI Tender Evaluation Platform &copy; 2025 — Hackathon Demo
            </Box>
        </Box>
    );
}
