import React, { useState, useEffect } from 'react';
import {
    Box, Typography, TextField, Button, Paper, Stack,
    IconButton, InputAdornment, Alert, CircularProgress, Divider,
} from '@mui/material';
import { Visibility, VisibilityOff, Shield, ArrowForward, AccountBalance } from '@mui/icons-material';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
    const navigate = useNavigate();
    const { login, isAuthenticated, setAuth } = useAuth();
    const [form, setForm] = useState({ email: '', password: '' });
    const [showPw, setShowPw] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Redirect if already logged in
    useEffect(() => {
        if (isAuthenticated) navigate('/dashboard/upload', { replace: true });
    }, [isAuthenticated, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.email || !form.password) { setError('Please fill in all fields'); return; }
        setLoading(true);
        setError('');
        try {
            await login(form.email, form.password);
            navigate('/dashboard/upload');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSSO = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch('/auth/sso/jan-parichay', { method: 'POST' });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail || "SSO Failed");
            }
            const data = await res.json();
            setAuth(data.user, data.token);
            navigate('/dashboard/upload');
        } catch (err) {
            console.error(err);
            setError(err.message || "Jan Parichay SSO unavailable (Backend offline?)");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default', px: 2 }}>
            <Paper sx={{ p: 4, maxWidth: 420, width: '100%' }}>
                {/* Logo */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                    <Box sx={{ width: 36, height: 36, borderRadius: '8px', bgcolor: 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Shield sx={{ color: '#fff', fontSize: 20 }} />
                    </Box>
                    <Typography variant="h5" fontWeight={700}>Sign In</Typography>
                </Box>

                {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

                <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<AccountBalance sx={{ color: '#E45E25' }} />} // Generic gov icon color
                    onClick={handleSSO}
                    disabled={loading}
                    sx={{
                        mb: 3,
                        py: 1,
                        borderColor: '#e5e7eb',
                        color: 'text.primary',
                        fontWeight: 600,
                        '&:hover': { borderColor: '#d1d5db', bgcolor: 'action.hover' }
                    }}
                >
                    Login with Jan Parichay
                </Button>

                <Divider sx={{ mb: 3 }}>
                    <Typography variant="caption" color="text.secondary">OR EMAIL</Typography>
                </Divider>

                <form onSubmit={handleSubmit}>
                    <Stack spacing={2}>
                        <TextField
                            label="Email"
                            type="email"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            fullWidth
                            autoComplete="email"
                            autoFocus
                        />
                        <TextField
                            label="Password"
                            type={showPw ? 'text' : 'password'}
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            fullWidth
                            autoComplete="current-password"
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton onClick={() => setShowPw(!showPw)} edge="end" size="small">
                                            {showPw ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />
                        <Button
                            type="submit"
                            variant="contained"
                            size="large"
                            fullWidth
                            disabled={loading}
                            endIcon={loading ? <CircularProgress size={18} /> : <ArrowForward />}
                        >
                            {loading ? 'Signing in...' : 'Sign In'}
                        </Button>
                    </Stack>
                </form>

                <Stack direction="row" justifyContent="space-between" sx={{ mt: 3 }}>
                    <Typography variant="body2" color="text.secondary">
                        Don't have an account?{' '}
                        <Typography component={Link} to="/signup" variant="body2" color="primary" sx={{ textDecoration: 'none', fontWeight: 600 }}>
                            Sign Up
                        </Typography>
                    </Typography>
                    <Typography component={Link} to="/forgot-password" variant="body2" color="text.secondary" sx={{ textDecoration: 'none', '&:hover': { color: 'primary.main' } }}>
                        Forgot password?
                    </Typography>
                </Stack>
            </Paper>
        </Box>
    );
}
