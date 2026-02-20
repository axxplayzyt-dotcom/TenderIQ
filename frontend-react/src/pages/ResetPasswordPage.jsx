import React, { useState } from 'react';
import {
    Box, Typography, TextField, Button, Paper, Stack,
    Alert, CircularProgress, IconButton, InputAdornment,
} from '@mui/material';
import { Shield, ArrowBack, Visibility, VisibilityOff } from '@mui/icons-material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function ResetPasswordPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [showPw, setShowPw] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!email.trim()) return setError('Email is required');
        if (!password || password.length < 6) return setError('Password must be at least 6 characters');
        if (password !== confirm) return setError('Passwords do not match');

        setLoading(true);
        try {
            const res = await fetch('http://localhost:8000/auth/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token, email, new_password: password }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.detail || 'Failed to reset password');

            setSuccess(true);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (!token) {
        return (
            <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default', px: 2 }}>
                <Paper sx={{ width: 400, maxWidth: '100%', p: 4 }}>
                    <Stack alignItems="center" spacing={2}>
                        <Alert severity="error" sx={{ width: '100%' }}>Invalid or missing reset token.</Alert>
                        <Button variant="outlined" fullWidth onClick={() => navigate('/forgot-password')}>
                            Request a new reset link
                        </Button>
                    </Stack>
                </Paper>
            </Box>
        );
    }

    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default', px: 2 }}>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                <Paper sx={{ width: 400, maxWidth: '100%', p: 4 }}>
                    <Stack alignItems="center" spacing={1} sx={{ mb: 4 }}>
                        <Box sx={{ width: 36, height: 36, borderRadius: '8px', bgcolor: 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Shield sx={{ color: '#fff', fontSize: 20 }} />
                        </Box>
                        <Typography variant="h3" fontWeight={700}>Set new password</Typography>
                        <Typography variant="body2" color="text.secondary" textAlign="center">
                            Enter your email and choose a new password
                        </Typography>
                    </Stack>

                    {error && <Alert severity="error" sx={{ mb: 2, fontSize: '0.8125rem' }}>{error}</Alert>}
                    {success && (
                        <Alert severity="success" sx={{ mb: 2, fontSize: '0.8125rem' }}>
                            Password reset successfully! You can now sign in with your new password.
                        </Alert>
                    )}

                    {!success ? (
                        <Box component="form" onSubmit={handleSubmit}>
                            <Stack spacing={2}>
                                <TextField
                                    label="Email"
                                    type="email"
                                    fullWidth
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    autoFocus
                                    autoComplete="email"
                                />
                                <TextField
                                    label="New Password"
                                    type={showPw ? 'text' : 'password'}
                                    fullWidth
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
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
                                    fullWidth
                                    value={confirm}
                                    onChange={(e) => setConfirm(e.target.value)}
                                />
                                <Button type="submit" variant="contained" fullWidth disabled={loading} sx={{ py: 1.2 }}>
                                    {loading ? <CircularProgress size={20} color="inherit" /> : 'Reset Password'}
                                </Button>
                            </Stack>
                        </Box>
                    ) : (
                        <Button variant="contained" fullWidth onClick={() => navigate('/login')} sx={{ py: 1.2 }}>
                            Go to Sign In
                        </Button>
                    )}

                    <Button
                        startIcon={<ArrowBack sx={{ fontSize: 16 }} />}
                        sx={{ mt: 3, color: 'text.secondary', fontSize: '0.8125rem' }}
                        onClick={() => navigate('/login')}
                        fullWidth
                    >
                        Back to login
                    </Button>
                </Paper>
            </motion.div>
        </Box>
    );
}
