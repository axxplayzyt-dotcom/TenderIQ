import React from 'react';
import { Box, Typography, Button, Container, Grid, Paper, Stack, Divider } from '@mui/material';
import { Shield, CloudUpload, AutoAwesome, Download, ArrowForward, CheckCircle } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

const FEATURES = [
    { icon: <CloudUpload />, title: 'Batch Upload', desc: 'Upload multiple tender bids via JSON and evaluate them simultaneously with AI-powered analysis.' },
    { icon: <AutoAwesome />, title: 'AI Scoring', desc: 'DistilBERT transformer model scores bids across price, experience, compliance, and timeline metrics.' },
    { icon: <Download />, title: 'Export Reports', desc: 'Generate professional PDF and Excel reports with full scoring breakdowns and confidence levels.' },
];

const STEPS = [
    { num: '01', title: 'Upload Bids', desc: 'Drop a JSON file containing one or more tender bid objects.' },
    { num: '02', title: 'AI Evaluates', desc: 'Our fine-tuned DistilBERT model scores and ranks each bid across 5 dimensions.' },
    { num: '03', title: 'Review & Export', desc: 'Visualize rankings, compare bidders, and export reports in PDF or Excel.' },
];

export default function LandingPage() {
    const navigate = useNavigate();

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
            {/* ─── Navbar ─── */}
            <Box
                component="header"
                sx={{
                    position: 'sticky', top: 0, zIndex: 100,
                    borderBottom: '1px solid', borderColor: 'divider',
                    bgcolor: 'background.paper',
                    px: 3, py: 1.5,
                }}
            >
                <Container maxWidth="lg" sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ width: 28, height: 28, borderRadius: '6px', bgcolor: 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Shield sx={{ color: '#fff', fontSize: 16 }} />
                    </Box>
                    <Typography variant="h5" fontWeight={700} sx={{ flex: 1 }}>TenderIQ</Typography>
                    <Button size="small" sx={{ color: 'text.secondary' }} onClick={() => navigate('/login')}>Log in</Button>
                    <Button variant="contained" size="small" onClick={() => navigate('/signup')} endIcon={<ArrowForward sx={{ fontSize: 14 }} />}>
                        Get Started
                    </Button>
                </Container>
            </Box>

            {/* ─── Hero ─── */}
            <Container maxWidth="lg" sx={{ pt: 10, pb: 8, textAlign: 'center' }}>
                <motion.div variants={fadeUp} initial="hidden" animate="visible" transition={{ duration: 0.5 }}>
                    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, bgcolor: 'action.hover', borderRadius: '20px', px: 2, py: 0.5, mb: 3 }}>
                        <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'success.main' }} />
                        <Typography variant="caption" fontWeight={500}>AI-Powered Procurement Intelligence</Typography>
                    </Box>
                </motion.div>

                <motion.div variants={fadeUp} initial="hidden" animate="visible" transition={{ duration: 0.5, delay: 0.1 }}>
                    <Typography variant="h1" sx={{ fontSize: { xs: '2rem', md: '3rem' }, fontWeight: 700, letterSpacing: '-0.03em', maxWidth: 720, mx: 'auto', mb: 2 }}>
                        Evaluate tender bids with
                        <Box component="span" sx={{ color: 'primary.main' }}> machine learning</Box>
                    </Typography>
                </motion.div>

                <motion.div variants={fadeUp} initial="hidden" animate="visible" transition={{ duration: 0.5, delay: 0.2 }}>
                    <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 540, mx: 'auto', mb: 4, fontSize: '1rem' }}>
                        Upload government or enterprise tender bids. Our fine-tuned DistilBERT model
                        scores, ranks, and explains procurement decisions in seconds.
                    </Typography>
                </motion.div>

                <motion.div variants={fadeUp} initial="hidden" animate="visible" transition={{ duration: 0.5, delay: 0.3 }}>
                    <Stack direction="row" spacing={1.5} justifyContent="center">
                        <Button variant="contained" size="large" onClick={() => navigate('/signup')} endIcon={<ArrowForward />} sx={{ px: 3 }}>
                            Start Evaluating
                        </Button>
                        <Button variant="outlined" size="large" onClick={() => navigate('/login')} sx={{ px: 3 }}>
                            Sign In
                        </Button>
                    </Stack>
                </motion.div>

                {/* Architecture placeholder */}
                <motion.div variants={fadeUp} initial="hidden" animate="visible" transition={{ duration: 0.6, delay: 0.4 }}>
                    <Paper
                        sx={{
                            mt: 6, mx: 'auto', maxWidth: 800, height: 320,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            bgcolor: 'action.hover', borderStyle: 'dashed',
                        }}
                    >
                        <Stack alignItems="center" spacing={1}>
                            <Typography variant="body2" color="text.secondary" fontWeight={500}>
                                Platform Architecture
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                JSON Upload → FastAPI → DistilBERT → Ranked Results → PDF/Excel Export
                            </Typography>
                            <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
                                {['Upload', 'AI Model', 'Scoring', 'Ranking', 'Export'].map((s, i) => (
                                    <Stack key={s} alignItems="center" spacing={0.5}>
                                        <Box sx={{ width: 48, height: 48, borderRadius: '8px', border: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.paper' }}>
                                            <Typography variant="caption" fontWeight={600}>{i + 1}</Typography>
                                        </Box>
                                        <Typography variant="caption" color="text.secondary">{s}</Typography>
                                    </Stack>
                                ))}
                            </Stack>
                        </Stack>
                    </Paper>
                </motion.div>
            </Container>

            {/* ─── Features ─── */}
            <Box sx={{ bgcolor: 'background.paper', borderTop: '1px solid', borderBottom: '1px solid', borderColor: 'divider', py: 8 }}>
                <Container maxWidth="lg">
                    <Typography variant="h2" textAlign="center" sx={{ mb: 1 }}>Core Capabilities</Typography>
                    <Typography variant="body1" color="text.secondary" textAlign="center" sx={{ mb: 5, maxWidth: 480, mx: 'auto' }}>
                        Everything you need to evaluate government procurement bids efficiently.
                    </Typography>
                    <Grid container spacing={3}>
                        {FEATURES.map(({ icon, title, desc }, i) => (
                            <Grid item xs={12} md={4} key={title}>
                                <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                                    <Paper sx={{ p: 3, height: '100%', transition: 'border-color 200ms', '&:hover': { borderColor: 'primary.main' } }}>
                                        <Box sx={{ width: 40, height: 40, borderRadius: '8px', bgcolor: 'action.hover', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2, color: 'primary.main' }}>
                                            {icon}
                                        </Box>
                                        <Typography variant="h4" sx={{ mb: 1 }}>{title}</Typography>
                                        <Typography variant="body2" color="text.secondary">{desc}</Typography>
                                    </Paper>
                                </motion.div>
                            </Grid>
                        ))}
                    </Grid>
                </Container>
            </Box>

            {/* ─── How It Works ─── */}
            <Container maxWidth="lg" sx={{ py: 8 }}>
                <Typography variant="h2" textAlign="center" sx={{ mb: 1 }}>How It Works</Typography>
                <Typography variant="body1" color="text.secondary" textAlign="center" sx={{ mb: 5, maxWidth: 480, mx: 'auto' }}>
                    Three steps from bid upload to ranked results.
                </Typography>
                <Grid container spacing={4}>
                    {STEPS.map(({ num, title, desc }, i) => (
                        <Grid item xs={12} md={4} key={num}>
                            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} transition={{ delay: i * 0.12 }}>
                                <Stack spacing={1.5}>
                                    <Typography variant="h1" sx={{ fontSize: '2.5rem', fontWeight: 700, color: 'divider' }}>{num}</Typography>
                                    <Typography variant="h4">{title}</Typography>
                                    <Typography variant="body2" color="text.secondary">{desc}</Typography>
                                </Stack>
                            </motion.div>
                        </Grid>
                    ))}
                </Grid>
            </Container>

            {/* ─── CTA ─── */}
            <Box sx={{ bgcolor: 'background.paper', borderTop: '1px solid', borderColor: 'divider', py: 8 }}>
                <Container maxWidth="sm" sx={{ textAlign: 'center' }}>
                    <Typography variant="h2" sx={{ mb: 2 }}>Ready to streamline procurement?</Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                        Start evaluating tender bids with AI-powered scoring today.
                    </Typography>
                    <Button variant="contained" size="large" onClick={() => navigate('/signup')} endIcon={<ArrowForward />}>
                        Get Started Free
                    </Button>
                </Container>
            </Box>

            {/* ─── Footer ─── */}
            <Box component="footer" sx={{ borderTop: '1px solid', borderColor: 'divider', py: 3 }}>
                <Container maxWidth="lg" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="caption" color="text.secondary">© 2025 TenderIQ. All rights reserved.</Typography>
                    <Stack direction="row" spacing={3}>
                        <Typography variant="caption" color="text.secondary" sx={{ cursor: 'pointer', '&:hover': { color: 'text.primary' } }}>Privacy</Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ cursor: 'pointer', '&:hover': { color: 'text.primary' } }}>Terms</Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ cursor: 'pointer', '&:hover': { color: 'text.primary' } }}>Contact</Typography>
                    </Stack>
                </Container>
            </Box>
        </Box>
    );
}
