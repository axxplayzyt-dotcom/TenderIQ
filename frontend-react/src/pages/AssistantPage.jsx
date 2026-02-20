import { useState, useEffect, useRef } from 'react';
import {
    Box, Paper, Typography, TextField, Button, Avatar,
    List, ListItem, CircularProgress, Chip, Stack,
    Container, Grid, Card, CardContent, IconButton, Tooltip
} from '@mui/material';
import {
    Send, AutoAwesome, Assessment, CompareArrows,
    Warning, Summarize, ContentCopy, ThumbUp, ThumbDown
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';

export default function AssistantPage() {
    const theme = useTheme();
    const [messages, setMessages] = useState([
        {
            id: 1,
            type: 'bot',
            text: "# Hello! I'm your AI Tender Assistant.\n\nI can analyze your tender data using **advanced AI algorithms**.\n\nTry asking me to:\n- Explain the top bidder's strengths\n- Compare the best two vendors\n- Identify potential risks"
        }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const [dataContext, setDataContext] = useState([]);

    // Load context on mount
    useEffect(() => {
        try {
            const history = JSON.parse(localStorage.getItem('evalHistory') || '[]');
            if (history.length > 0) {
                setDataContext(history[0].results);
            }
        } catch (e) {
            console.error("Failed to load context", e);
        }
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (text = input) => {
        if (!text.trim()) return;

        const userMsg = { id: Date.now(), type: 'user', text: text };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const res = await fetch('/assistant-query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: text,
                    evaluation_data: dataContext
                })
            });

            const data = await res.json();
            const botMsg = { id: Date.now() + 1, type: 'bot', text: data.response };
            setMessages(prev => [...prev, botMsg]);

        } catch (err) {
            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                type: 'bot',
                text: "⚠️ **Connection Error**: I couldn't reach the server."
            }]);
        } finally {
            setLoading(false);
        }
    };

    const QuickAction = ({ icon, label, query, color }) => (
        <Card
            sx={{
                cursor: 'pointer',
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                transition: 'all 0.2s',
                '&:hover': { transform: 'translateY(-2px)', borderColor: color, boxShadow: 2 }
            }}
            onClick={() => handleSend(query)}
        >
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 }, display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: `${color}15`, color: color }}>
                    {icon}
                </Avatar>
                <Box>
                    <Typography variant="subtitle2" fontWeight="bold">
                        {label}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        Click to generate
                    </Typography>
                </Box>
            </CardContent>
        </Card>
    );

    return (
        <Container maxWidth="xl" sx={{ height: 'calc(100vh - 100px)', display: 'flex', flexDirection: 'column', gap: 2 }}>

            {/* Header / Quick Actions */}
            <Box>
                <Grid container spacing={2}>
                    <Grid item xs={12} md={3}>
                        <QuickAction icon={<Assessment />} label="Explain Result" query="Explain the top result in detail" color={theme.palette.info.main} />
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <QuickAction icon={<CompareArrows />} label="Compare Context" query="Compare the top two bidders" color={theme.palette.warning.main} />
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <QuickAction icon={<Warning />} label="Risk Analysis" query="Analyze risks in these bids" color={theme.palette.error.main} />
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <QuickAction icon={<Summarize />} label="Executive Summary" query="Write an executive summary of this evaluation" color={theme.palette.success.main} />
                    </Grid>
                </Grid>
            </Box>

            {/* Chat Window */}
            <Paper
                elevation={0}
                sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.default',
                    overflow: 'hidden',
                    borderRadius: 3
                }}
            >
                <List sx={{ flex: 1, overflow: 'auto', p: 3 }}>
                    {messages.map((msg) => (
                        <ListItem key={msg.id} sx={{ flexDirection: 'column', alignItems: msg.type === 'user' ? 'flex-end' : 'flex-start', py: 2 }}>

                            {/* Avatar & Name */}
                            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1, alignSelf: msg.type === 'user' ? 'flex-end' : 'flex-start', flexDirection: msg.type === 'user' ? 'row-reverse' : 'row' }}>
                                <Avatar
                                    sx={{
                                        width: 28, height: 28,
                                        bgcolor: msg.type === 'user' ? 'secondary.main' : 'primary.main',
                                        fontSize: 14
                                    }}
                                >
                                    {msg.type === 'user' ? 'U' : <AutoAwesome fontSize="inherit" />}
                                </Avatar>
                                <Typography variant="caption" fontWeight="bold" color="text.secondary">
                                    {msg.type === 'user' ? 'You' : 'Assistant'}
                                </Typography>
                            </Stack>

                            {/* Bubble */}
                            < Box
                                sx={{
                                    maxWidth: '80%',
                                    p: 2.5,
                                    borderRadius: 3,
                                    bgcolor: msg.type === 'user' ? 'primary.dark' : 'background.paper',
                                    color: msg.type === 'user' ? 'primary.contrastText' : 'text.primary',
                                    boxShadow: msg.type === 'bot' ? 1 : 0,
                                    border: msg.type === 'bot' ? '1px solid' : 'none',
                                    borderColor: 'divider',
                                }}
                            >
                                <Typography variant="body1" sx={{ whiteSpace: 'pre-line', fontSize: '0.95rem', lineHeight: 1.6 }}>
                                    {msg.text}
                                </Typography>
                            </Box>
                        </ListItem>
                    ))}
                    {loading && (
                        <ListItem sx={{ justifyContent: 'flex-start' }}>
                            <Box sx={{ p: 2, borderRadius: 3, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
                                <Stack direction="row" spacing={2} alignItems="center">
                                    <CircularProgress size={16} />
                                    <Typography variant="body2">Analyzing tender data...</Typography>
                                </Stack>
                            </Box>
                        </ListItem>
                    )}
                    <div ref={messagesEndRef} />
                </List>

                {/* Input */}
                <Box sx={{ p: 2, bgcolor: 'background.paper', borderTop: '1px solid', borderColor: 'divider' }}>
                    <Stack direction="row" spacing={2}>
                        <TextField
                            fullWidth
                            placeholder="Ask anything about your tender..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                            disabled={loading}
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                        />
                        <Button
                            variant="contained"
                            size="large"
                            onClick={() => handleSend()}
                            disabled={loading || !input.trim()}
                            sx={{ borderRadius: 3, px: 4 }}
                            startIcon={<Send />}
                        >
                            Send
                        </Button>
                    </Stack>
                </Box>
            </Paper >
        </Container >
    );
}
