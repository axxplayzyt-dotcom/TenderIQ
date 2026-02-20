import { useState, useEffect, useRef } from 'react';
import {
    Box, Paper, Typography, IconButton, Button, TextField,
    List, ListItem, ListItemText, ListItemAvatar, Avatar,
    CircularProgress, Chip, Stack, Divider, Tooltip
} from '@mui/material';
import {
    Close, Send, SmartToy, Assessment, CompareArrows,
    Warning, Summarize, AutoAwesome
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';

export default function AssistantPanel({ open, onClose, results, compact = false }) {
    const theme = useTheme();
    const [messages, setMessages] = useState([
        { id: 1, type: 'bot', text: compact ? "How can I help you analyze this?" : "Hello! I'm your Decision Assistant. I can explain results, compare bidders, or analyze risks. How can I help?" }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, open]); // Scroll when opened too

    const handleSend = async (text = input) => {
        if (!text.trim()) return;

        // User Message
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
                    evaluation_data: results || []
                })
            });

            const data = await res.json();

            // Bot Response
            const botMsg = { id: Date.now() + 1, type: 'bot', text: data.response };
            setMessages(prev => [...prev, botMsg]);

        } catch (err) {
            console.error("Assistant Error:", err);
            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                type: 'bot',
                text: "I'm having trouble connecting to the server. Please check your connection."
            }]);
        } finally {
            setLoading(false);
        }
    };

    const QuickAction = ({ icon, label, query, color }) => (
        <Button
            variant="outlined"
            size="small"
            startIcon={compact ? null : icon}
            onClick={() => handleSend(query)}
            sx={{
                justifyContent: compact ? 'center' : 'flex-start',
                borderColor: 'divider',
                color: 'text.secondary',
                minWidth: compact ? 0 : 64,
                px: compact ? 1 : 2,
                '&:hover': {
                    borderColor: color,
                    color: color,
                    bgcolor: `${color}10` // 10% opacity
                }
            }}
        >
            <Tooltip title={compact ? label : ''} arrow>
                <Box display="flex" alignItems="center">
                    {compact && icon}
                    {!compact && label}
                </Box>
            </Tooltip>
        </Button>
    );

    // Context Summary Data
    const topBidder = results?.[0];

    if (!open) return null;

    return (
        <Paper
            elevation={compact ? 0 : 4}
            sx={{
                width: compact ? '100%' : 360,
                display: 'flex',
                flexDirection: 'column',
                borderRight: compact ? 'none' : '1px solid',
                borderColor: 'divider',
                bgcolor: compact ? 'transparent' : 'background.paper',
                height: '100%',
                position: 'relative',
                zIndex: 10
            }}
        >
            {/* Header - Hide in compact mode if desired, or keep minimal */}
            {!compact && (
                <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Stack direction="row" alignItems="center" spacing={1}>
                        <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                            <AutoAwesome sx={{ fontSize: 20 }} />
                        </Avatar>
                        <Typography variant="subtitle1" fontWeight="bold">
                            Decision Assistant
                        </Typography>
                    </Stack>
                    <IconButton size="small" onClick={onClose}>
                        <Close fontSize="small" />
                    </IconButton>
                </Box>
            )}

            {/* Context Summary - Simplified for Compact */}
            {topBidder && !compact && (
                <Box sx={{ p: 2, bgcolor: 'action.hover', borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="caption" color="text.secondary" fontWeight="bold" gutterBottom display="block">
                        CURRENT CONTEXT
                    </Typography>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Box>
                            <Typography variant="body2" fontWeight="bold">
                                {topBidder.Bidder_Company}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                Rank #1 • Score: {topBidder.Composite_Score}
                            </Typography>
                        </Box>
                        {topBidder.Compliance_Status === 'Fully Compliant' ? (
                            <Chip label="Safe" size="small" color="success" variant="outlined" />
                        ) : (
                            <Chip label="Risk" size="small" color="warning" variant="outlined" />
                        )}
                    </Stack>
                </Box>
            )}

            {/* Quick Actions - Grid layout adjustments */}
            <Box sx={{ p: compact ? 1 : 2, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
                <QuickAction icon={<Assessment fontSize="small" />} label="Explain Result" query="Explain the top result" color={theme.palette.info.main} />
                <QuickAction icon={<CompareArrows fontSize="small" />} label="Compare Top 2" query="Compare the top two bidders" color={theme.palette.warning.main} />
                <QuickAction icon={<Warning fontSize="small" />} label="Risk Analysis" query="Analyze risks in these bids" color={theme.palette.error.main} />
                <QuickAction icon={<Summarize fontSize="small" />} label="Summarize" query="Summarize the evaluation" color={theme.palette.success.main} />
            </Box>

            {!compact && <Divider />}

            {/* Chat Area */}
            <List sx={{
                flex: 1,
                overflow: 'auto',
                p: compact ? 1 : 2,
                bgcolor: compact ? 'transparent' : (theme.palette.mode === 'dark' ? '#1a1a1a' : '#f9fafb')
            }}>
                {messages.map((msg) => (
                    <ListItem key={msg.id} sx={{ flexDirection: 'column', alignItems: msg.type === 'user' ? 'flex-end' : 'flex-start', py: 0.5, px: 0 }}>
                        <Box
                            sx={{
                                maxWidth: '95%',
                                p: 1,
                                borderRadius: 2,
                                bgcolor: msg.type === 'user' ? 'primary.main' : 'action.selected', // different bg for compact
                                color: msg.type === 'user' ? 'primary.contrastText' : 'text.primary',
                                boxShadow: 0,
                                border: '1px solid',
                                borderColor: 'divider',
                                borderTopLeftRadius: msg.type === 'bot' ? 0 : 2,
                                borderTopRightRadius: msg.type === 'user' ? 0 : 2,
                                fontSize: '0.8125rem'
                            }}
                        >
                            <Typography variant="body2" sx={{ whiteSpace: 'pre-line', fontSize: 'inherit' }}>
                                {msg.text}
                            </Typography>
                        </Box>
                        {!compact && (
                            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, px: 1 }}>
                                {msg.type === 'bot' ? 'Assistant' : 'You'}
                            </Typography>
                        )}
                    </ListItem>
                ))}
                {loading && (
                    <ListItem sx={{ justifyContent: 'flex-start', px: 0 }}>
                        <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'action.selected' }}>
                            <Stack direction="row" spacing={1} alignItems="center">
                                <CircularProgress size={10} />
                                <Typography variant="caption">Thinking...</Typography>
                            </Stack>
                        </Box>
                    </ListItem>
                )}
                <div ref={messagesEndRef} />
            </List>

            {/* Input Area */}
            <Box sx={{ p: compact ? 1 : 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
                <Stack direction="row" spacing={1}>
                    <TextField
                        fullWidth
                        size="small"
                        placeholder="Ask..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        disabled={loading}
                        sx={{
                            '& .MuiInputBase-input': { fontSize: '0.8125rem' }
                        }}
                    />
                    <Button
                        variant="contained"
                        onClick={() => handleSend()}
                        disabled={loading || !input.trim()}
                        sx={{ minWidth: 32, px: 0 }}
                    >
                        <Send fontSize="small" />
                    </Button>
                </Stack>
            </Box>
        </Paper>
    );
}
