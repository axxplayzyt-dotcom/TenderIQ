import React, { useState, useEffect } from 'react';
import {
    Box, Typography, TextField, Button, Paper, Stack,
    IconButton, InputAdornment, Alert, CircularProgress, Divider,
} from '@mui/material';
import { Visibility, VisibilityOff, Shield } from '@mui/icons-material';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function SignupPage() {
    const navigate = useNavigate();
    const { register, isAuthenticated } = useAuth();
    const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
    const [showPw, setShowPw] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isAuthenticated) navigate('/dashboard/upload', { replace: true });
    }, [isAuthenticated, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name || !form.email || !form.password || !form.confirm) {
            setError('Please fill in all fields'); return;
        }
        if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
        if (form.password !== form.confirm) { setError('Passwords do not match'); return; }
        setLoading(true);
        setError('');
        try {
            await register(form.name, form.email, form.password);
            navigate('/dashboard/upload');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default', px: 2 }}>
            <Paper sx={{ p: 4, maxWidth: 420, width: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                    <Box sx={{ width: 36, height: 36, borderRadius: '8px', bgcolor: 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Shield sx={{ color: '#fff', fontSize: 20 }} />
                    </Box>
                    <Typography variant="h5" fontWeight={700}>Create Account</Typography>
                </Box>

                {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

                <form onSubmit={handleSubmit}>
                    <Stack spacing={2}>
                        <TextField label="Full Name" value={form.name} onChange={update('name')} fullWidth autoFocus />
                        <TextField label="Email" type="email" value={form.email} onChange={update('email')} fullWidth autoComplete="email" />
                        <TextField
                            label="Password"
                            type={showPw ? 'text' : 'password'}
                            value={form.password}
                            onChange={update('password')}
                            fullWidth
                            helperText="At least 6 characters"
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
                        <TextField
                            label="Confirm Password"
                            type={showPw ? 'text' : 'password'}
                            value={form.confirm}
                            onChange={update('confirm')}
                            fullWidth
                        />
                        <Button type="submit" variant="contained" size="large" fullWidth disabled={loading}>
                            {loading ? <CircularProgress size={20} /> : 'Create Account'}
                        </Button>
                    </Stack>
                </form>

                <Divider sx={{ my: 2.5 }} />

                <Typography variant="body2" color="text.secondary" textAlign="center">
                    Already have an account?{' '}
                    <Typography component={Link} to="/login" variant="body2" color="primary" sx={{ textDecoration: 'none', fontWeight: 600 }}>
                        Sign In
                    </Typography>
                </Typography>
            </Paper>
        </Box>
    );
}
