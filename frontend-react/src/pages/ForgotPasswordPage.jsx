import React, { useState } from 'react';
import {
    Box, Typography, TextField, Button, Paper, Stack,
    Alert, CircularProgress,
} from '@mui/material';
import { Shield, ArrowBack } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function ForgotPasswordPage() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!email.trim()) return setError('Email is required');
        if (!/\S+@\S+\.\S+/.test(email)) return setError('Enter a valid email address');

        setLoading(true);
        await new Promise((r) => setTimeout(r, 800));
        setLoading(false);
        setSuccess(true);
    };

    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default', px: 2 }}>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                <Paper sx={{ width: 400, maxWidth: '100%', p: 4 }}>
                    <Stack alignItems="center" spacing={1} sx={{ mb: 4 }}>
                        <Box sx={{ width: 36, height: 36, borderRadius: '8px', bgcolor: 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Shield sx={{ color: '#fff', fontSize: 20 }} />
                        </Box>
                        <Typography variant="h3" fontWeight={700}>Reset password</Typography>
                        <Typography variant="body2" color="text.secondary" textAlign="center">
                            Enter your email and we'll send you a reset link
                        </Typography>
                    </Stack>

                    {error && <Alert severity="error" sx={{ mb: 2, fontSize: '0.8125rem' }}>{error}</Alert>}
                    {success && (
                        <Alert severity="success" sx={{ mb: 2, fontSize: '0.8125rem' }}>
                            Password reset link sent to <strong>{email}</strong>
                        </Alert>
                    )}

                    {!success ? (
                        <Box component="form" onSubmit={handleSubmit}>
                            <Stack spacing={2}>
                                <TextField label="Email" type="email" fullWidth value={email} onChange={(e) => setEmail(e.target.value)} autoFocus autoComplete="email" />
                                <Button type="submit" variant="contained" fullWidth disabled={loading} sx={{ py: 1.2 }}>
                                    {loading ? <CircularProgress size={20} color="inherit" /> : 'Send Reset Link'}
                                </Button>
                            </Stack>
                        </Box>
                    ) : (
                        <Button variant="outlined" fullWidth onClick={() => navigate('/login')} sx={{ py: 1.2 }}>
                            Back to Sign In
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
