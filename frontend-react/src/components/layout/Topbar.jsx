import React from 'react';
import {
    Box, Typography, IconButton, Chip,
    InputBase, Avatar, Tooltip,
} from '@mui/material';
import { DarkMode, LightMode, Search, Notifications } from '@mui/icons-material';
import { tokens } from '../../theme';

export default function Topbar({ mode, toggleTheme, title, subtitle }) {
    return (
        <Box
            component="header"
            sx={{
                height: tokens.topbar,
                px: 3,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                borderBottom: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper',
                position: 'sticky',
                top: 0,
                zIndex: 1100,
            }}
        >
            {/* Breadcrumb / Title */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="h4" noWrap>
                    {title || 'Dashboard'}
                </Typography>
                {subtitle && (
                    <Typography variant="caption" color="text.secondary" noWrap>
                        {subtitle}
                    </Typography>
                )}
            </Box>

            {/* Search */}
            <Box
                sx={{
                    display: 'flex', alignItems: 'center', gap: 0.5,
                    bgcolor: 'action.hover', borderRadius: '6px',
                    px: 1.5, py: 0.5, maxWidth: 260,
                }}
            >
                <Search sx={{ fontSize: 18, color: 'text.secondary' }} />
                <InputBase
                    placeholder="Search…"
                    sx={{ fontSize: '0.8125rem', flex: 1 }}
                    inputProps={{ 'aria-label': 'search' }}
                />
                <Chip label="⌘K" size="small" variant="outlined" sx={{ height: 20, fontSize: '0.625rem', borderColor: 'divider' }} />
            </Box>



            {/* Actions */}
            <Tooltip title="Notifications" arrow>
                <IconButton size="small" sx={{ color: 'text.secondary' }}>
                    <Notifications sx={{ fontSize: 20 }} />
                </IconButton>
            </Tooltip>

            <Tooltip title={mode === 'dark' ? 'Light mode' : 'Dark mode'} arrow>
                <IconButton onClick={toggleTheme} size="small" sx={{ color: 'text.secondary' }}>
                    {mode === 'dark' ? <LightMode sx={{ fontSize: 18 }} /> : <DarkMode sx={{ fontSize: 18 }} />}
                </IconButton>
            </Tooltip>
        </Box>
    );
}
