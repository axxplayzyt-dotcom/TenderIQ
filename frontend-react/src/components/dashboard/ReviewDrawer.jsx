import { useState, useEffect, useRef } from 'react';
import {
    Box, Typography, Drawer, IconButton, TextField, Button,
    List, ListItem, ListItemText, ListItemAvatar, Avatar,
    Divider, Rating, Badge, Stack
} from '@mui/material';
import { Close, Send, People, Circle } from '@mui/icons-material';

export default function ReviewDrawer({ open, onClose, tender }) {
    const [reviews, setReviews] = useState([]);
    const [comment, setComment] = useState('');
    const [score, setScore] = useState(0);
    const [viewers, setViewers] = useState(1);
    const messagesEndRef = useRef(null);

    // Scroll to bottom on new message
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    // Poll for reviews and update active viewers
    useEffect(() => {
        if (!open || !tender) return;

        const fetchReviews = async () => {
            try {
                // Read token fresh
                const t = localStorage.getItem('token');
                const res = await fetch(`http://localhost:8001/api/reviews/${tender.Bid_ID}`, {
                    headers: { 'Authorization': t ? `Bearer ${t}` : '' }
                });
                if (res.ok) {
                    const data = await res.json();
                    setReviews(data);
                }
            } catch (err) {
                console.error("Failed to fetch reviews", err);
            }
        };

        fetchReviews();
        scrollToBottom();

        const interval = setInterval(() => {
            fetchReviews();
            // Simulate active viewers fluctuation
            setViewers(prev => Math.max(1, Math.min(5, prev + Math.floor(Math.random() * 3) - 1)));
        }, 3000);

        return () => clearInterval(interval);
    }, [open, tender]);

    useEffect(() => {
        scrollToBottom();
    }, [reviews]);

    const handleSubmit = async () => {
        if (!comment.trim() && score === 0) return;

        try {
            const t = localStorage.getItem('token');
            if (!t) {
                alert("You must be logged in to post a review.");
                return;
            }

            const res = await fetch('http://localhost:8001/api/reviews', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${t}`
                },
                body: JSON.stringify({
                    tender_id: tender.Bid_ID,
                    score: Number(score),
                    comment: comment
                })
            });

            if (res.ok) {
                setComment('');
                setScore(0);
                // fetch immediately
                const refresh = await fetch(`http://localhost:8001/api/reviews/${tender.Bid_ID}`);
                if (refresh.ok) setReviews(await refresh.json());
            } else {
                const err = await res.json();
                alert(`Failed to send: ${err.detail || 'Unknown error'}`);
            }
        } catch (err) {
            console.error("Failed to post review", err);
            alert("Network error. Please check if the backend server is running on port 8001.");
        }
    };

    if (!tender) return null;

    return (
        <Drawer
            anchor="right"
            open={open}
            onClose={onClose}
            PaperProps={{ sx: { width: 400, display: 'flex', flexDirection: 'column' } }}
        >
            {/* Header */}
            <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.default' }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Box>
                        <Typography variant="h6">Live Evaluation</Typography>
                        <Stack direction="row" alignItems="center" spacing={1}>
                            <Badge color="success" variant="dot">
                                <People fontSize="small" color="action" />
                            </Badge>
                            <Typography variant="caption" color="text.secondary">
                                {viewers} active viewer{viewers !== 1 ? 's' : ''}
                            </Typography>
                        </Stack>
                    </Box>
                    <IconButton onClick={onClose}><Close /></IconButton>
                </Stack>
                <Typography variant="subtitle2" sx={{ mt: 1, color: 'primary.main' }}>
                    {tender.Bid_ID}: {tender.Bidder_Company}
                </Typography>
            </Box>

            {/* Chat/Reviews List */}
            <List sx={{ flex: 1, overflow: 'auto', p: 2, bgcolor: '#f9fafb' }}>
                {reviews.length === 0 && (
                    <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 4 }}>
                        No reviews yet. Be the first to start the discussion!
                    </Typography>
                )}
                {reviews.map((msg) => (
                    <ListItem key={msg.id} alignItems="flex-start" sx={{ px: 0 }}>
                        <ListItemAvatar>
                            <Avatar>{msg.user_name?.[0] || 'U'}</Avatar>
                        </ListItemAvatar>
                        <ListItemText
                            primary={
                                <Stack direction="row" justifyContent="space-between">
                                    <Typography variant="subtitle2">{msg.user_name}</Typography>
                                    {msg.score > 0 && (
                                        <Stack direction="row" alignItems="center" spacing={0.5}>
                                            <Rating value={msg.score / 20} readOnly size="small" precision={0.5} max={5} />
                                            <Typography variant="caption" sx={{ fontWeight: 'bold' }}>{msg.score}</Typography>
                                        </Stack>
                                    )}
                                </Stack>
                            }
                            secondary={
                                <>
                                    <Typography variant="body2" color="text.primary" component="span">
                                        {msg.comment}
                                    </Typography>
                                    <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 0.5 }}>
                                        {new Date(msg.timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </Typography>
                                </>
                            }
                        />
                    </ListItem>
                ))}
                <div ref={messagesEndRef} />
            </List>

            {/* Input Area */}
            <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
                <Stack spacing={2}>
                    <Stack direction="row" alignItems="center" spacing={1}>
                        <Typography variant="caption">Rate (0-100):</Typography>
                        <TextField
                            type="number"
                            size="small"
                            variant="outlined"
                            value={score}
                            onChange={(e) => setScore(e.target.value)}
                            sx={{ width: 80 }}
                            InputProps={{ inputProps: { min: 0, max: 100 } }}
                        />
                    </Stack>
                    <Stack direction="row" spacing={1}>
                        <TextField
                            fullWidth
                            size="small"
                            placeholder="Type your feedback..."
                            multiline
                            maxRows={3}
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSubmit())}
                        />
                        <Button variant="contained" onClick={handleSubmit} disabled={!comment && !score}>
                            <Send />
                        </Button>
                    </Stack>
                </Stack>
            </Box>
        </Drawer>
    );
}
