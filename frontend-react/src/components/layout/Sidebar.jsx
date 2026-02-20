import React, { useState } from 'react';
import { Box, Typography, List, ListItemButton, ListItemIcon, ListItemText, Divider, Avatar, IconButton, Tooltip, Collapse } from '@mui/material';
import {
    CloudUpload, Assessment, History, Analytics,
    Settings, Logout, Shield, CloudSync, ExpandLess, ExpandMore, AutoAwesome
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { tokens } from '../../theme';

import { useAuth } from '../../context/AuthContext';

const NAV = [
    { label: 'Upload', icon: <CloudUpload />, path: '/dashboard/upload' },
    { label: 'Results', icon: <Assessment />, path: '/dashboard/results' },
    { label: 'Assistant', icon: <AutoAwesome />, path: '/dashboard/assistant' }, // Full Page Link
    { label: 'History', icon: <History />, path: '/dashboard/history' },
    { label: 'Analytics', icon: <Analytics />, path: '/dashboard/analytics' },
    { label: 'Integrations', icon: <CloudSync />, path: '/dashboard/integrations' },
];

const BOTTOM = [
    { label: 'Settings', icon: <Settings />, path: '/dashboard/settings' },
];

export default function Sidebar({ role }) {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { user, logout } = useAuth();
    // const [assistantExpanded, setAssistantExpanded] = useState(true); // Removed embedded state

    const isActive = (path) => pathname === path || pathname.startsWith(path + '/');

    // Get results for context
    const getResults = () => {
        try {
            const history = JSON.parse(localStorage.getItem('evalHistory') || '[]');
            return history.length > 0 ? history[0].results : [];
        } catch (e) {
            return [];
        }
    };

    return (
        <Box
            component="nav"
            sx={{
                width: tokens.sidebar,
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                borderRight: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper',
                position: 'fixed',
                top: 0,
                left: 0,
                zIndex: 1200,
            }}
        >
            {/* Logo */}
            <Box
                sx={{ px: 2.5, py: 2, display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer' }}
                onClick={() => navigate('/')}
            >
                <Box
                    sx={{
                        width: 32, height: 32, borderRadius: '8px',
                        bgcolor: 'primary.main', display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                    }}
                >
                    <Shield sx={{ color: '#fff', fontSize: 18 }} />
                </Box>
                <Box>
                    <Typography variant="h5" sx={{ lineHeight: 1.1, fontWeight: 700, fontSize: '0.875rem' }}>
                        TenderIQ
                    </Typography>
                    <Typography variant="caption" sx={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'text.secondary' }}>
                        AI Evaluation
                    </Typography>
                </Box>
            </Box>

            <Divider sx={{ mx: 2 }} />

            {/* Main nav */}
            <List sx={{ flex: 1, px: 1.5, py: 1 }}>
                {NAV.map(({ label, icon, path }) => (
                    <ListItemButton
                        key={path}
                        onClick={() => navigate(path)}
                        selected={isActive(path)}
                        sx={{
                            borderRadius: '6px',
                            mb: 0.5,
                            px: 1.5,
                            py: 0.75,
                            minHeight: 38,
                            '&.Mui-selected': {
                                bgcolor: 'action.selected',
                                '&::before': {
                                    content: '""', position: 'absolute', left: 0, top: '50%',
                                    transform: 'translateY(-50%)', width: 3, height: 20,
                                    borderRadius: 2, bgcolor: 'primary.main',
                                },
                            },
                            '&:hover': { bgcolor: 'action.hover' },
                        }}
                    >
                        <ListItemIcon sx={{ minWidth: 36, color: isActive(path) ? 'primary.main' : 'text.secondary' }}>
                            {icon}
                        </ListItemIcon>
                        <ListItemText
                            primary={label}
                            primaryTypographyProps={{
                                fontSize: '0.8125rem',
                                fontWeight: isActive(path) ? 600 : 400,
                            }}
                        />
                    </ListItemButton>
                ))}
            </List>

            <Divider />

            {/* Bottom nav */}
            <List sx={{ px: 1.5, py: 0.5 }}>
                {BOTTOM.map(({ label, icon, path }) => (
                    <ListItemButton
                        key={path}
                        onClick={() => navigate(path)}
                        selected={isActive(path)}
                        sx={{ borderRadius: '6px', mb: 0.5, px: 1.5, py: 0.75, minHeight: 38, '&:hover': { bgcolor: 'action.hover' } }}
                    >
                        <ListItemIcon sx={{ minWidth: 36, color: 'text.secondary' }}>
                            {icon}
                        </ListItemIcon>
                        <ListItemText primary={label} primaryTypographyProps={{ fontSize: '0.8125rem' }} />
                    </ListItemButton>
                ))}
            </List>

            <Divider sx={{ mx: 2 }} />

            {/* User */}
            <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: '0.75rem', fontWeight: 600 }}>
                    {user?.name?.[0]?.toUpperCase() || role?.[0] || 'A'}
                </Avatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={500} noWrap>
                        {user?.name || `${role || 'Admin'} User`}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap sx={{ fontSize: '0.6875rem' }}>
                        {user?.email || 'admin@tenderiq.io'}
                    </Typography>
                </Box>
                <Tooltip title="Sign out" arrow>
                    <IconButton size="small" onClick={() => { logout(); navigate('/'); }} sx={{ color: 'text.secondary', '&:hover': { color: 'error.main' } }}>
                        <Logout sx={{ fontSize: 16 }} />
                    </IconButton>
                </Tooltip>
            </Box>
        </Box>
    );
}
