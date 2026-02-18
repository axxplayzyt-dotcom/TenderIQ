import React, { useState, useRef, useCallback } from 'react';
import {
    Paper, Box, Typography, Button, LinearProgress,
    Chip, Stack, Alert,
} from '@mui/material';
import { CloudUpload, InsertDriveFile } from '@mui/icons-material';
import { uploadBidsFile } from '../api';

export default function FileUpload({ onResults }) {
    const [dragOver, setDragOver] = useState(false);
    const [file, setFile] = useState(null);
    const [progress, setProgress] = useState(0);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const inputRef = useRef(null);

    const handleFile = useCallback((f) => {
        if (!f) return;
        if (!f.name.endsWith('.json') && !f.name.endsWith('.txt')) {
            setError('Only .json or .txt files are supported.');
            return;
        }
        setFile(f);
        setError('');
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setDragOver(false);
        handleFile(e.dataTransfer.files[0]);
    }, [handleFile]);

    const handleUpload = useCallback(async () => {
        if (!file) return;
        setUploading(true);
        setProgress(0);
        setError('');

        try {
            const res = await uploadBidsFile(file, (evt) => {
                const pct = Math.round((evt.loaded * 100) / (evt.total || 1));
                setProgress(pct);
            });
            setProgress(100);
            onResults(res.data.results, file.name);
        } catch (err) {
            setError(err.response?.data?.detail || err.message || 'Upload failed');
        } finally {
            setUploading(false);
        }
    }, [file, onResults]);

    const handleSampleLoad = useCallback(async () => {
        setUploading(true);
        setProgress(0);
        setError('');

        // Generate sample bids inline
        const companies = [
            'SteelPath Infrastructure', 'JetStream Engineering', 'Xenith Technologies',
            'Evergreen Solutions Inc.', 'TechVista Solutions', 'RapidCore Engineering',
            'BrightEdge Solutions', 'CoreAxis Engineering', 'Horizon Builders',
            'Apex Engineering Ltd.',
        ];
        const sectors = ['Infrastructure', 'Construction', 'IT & Software', 'Energy & Power', 'Transportation'];
        const bids = companies.map((c, i) => {
            const est = 5000 + Math.random() * 95000;
            const dev = Math.round((Math.random() * 30 - 10) * 100) / 100;
            const tech = Math.round((50 + Math.random() * 48) * 10) / 10;
            const fin = Math.round((50 + Math.random() * 48) * 10) / 10;
            return {
                Bid_ID: `DEMO-${String(i + 1).padStart(3, '0')}`,
                Bidder_Company: c,
                Sector: sectors[i % sectors.length],
                Estimated_Value_Lakhs: Math.round(est),
                Bid_Amount_Lakhs: Math.round(est * (1 + dev / 100)),
                Bid_Deviation_Percent: dev,
                EMD_Amount_Lakhs: Math.round(est * 0.015),
                Project_Duration_Months: [6, 9, 12, 18, 24, 36][Math.floor(Math.random() * 6)],
                Years_of_Experience: Math.floor(5 + Math.random() * 25),
                Past_Projects_Count: Math.floor(3 + Math.random() * 40),
                Certifications: ['ISO 9001:2015', 'ISO 14001:2015'].slice(0, 1 + Math.floor(Math.random() * 2)),
                Technical_Score: tech,
                Financial_Score: fin,
                Composite_Score: Math.round((tech * 0.6 + fin * 0.4) * 10) / 10,
                Bid_Type: 'Open',
                Compliance_Status: 'Fully Compliant',
            };
        });

        try {
            const blob = new Blob([JSON.stringify(bids)], { type: 'application/json' });
            const sampleFile = new File([blob], 'sample_bids.json', { type: 'application/json' });
            const res = await uploadBidsFile(sampleFile, (evt) => {
                setProgress(Math.round((evt.loaded * 100) / (evt.total || 1)));
            });
            setProgress(100);
            onResults(res.data.results, 'sample_bids.json');
        } catch (err) {
            setError(err.message || 'Failed to load sample data');
        } finally {
            setUploading(false);
        }
    }, [onResults]);

    return (
        <Paper
            elevation={0}
            sx={{
                p: 4,
                border: '1px solid',
                borderColor: 'divider',
                transition: '0.3s',
            }}
        >
            <Typography variant="h5" gutterBottom>
                📂 Upload Tender Bids
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Drop a <strong>.json</strong> file containing one or more bid objects
            </Typography>

            {/* Dropzone */}
            <Box
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
                sx={{
                    border: '2px dashed',
                    borderColor: dragOver ? 'primary.main' : 'divider',
                    borderRadius: 3,
                    p: 5,
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: '0.3s',
                    bgcolor: dragOver ? 'action.hover' : 'transparent',
                    '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' },
                }}
            >
                <CloudUpload sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
                <Typography fontWeight={600}>Drag & drop file here</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    — or click to browse —
                </Typography>
                <input
                    ref={inputRef}
                    type="file"
                    accept=".json,.txt"
                    hidden
                    onChange={(e) => handleFile(e.target.files[0])}
                />
            </Box>

            {/* File preview */}
            {file && (
                <Stack direction="row" spacing={1} sx={{ mt: 2, alignItems: 'center' }}>
                    <Chip
                        icon={<InsertDriveFile />}
                        label={`${file.name} (${(file.size / 1024).toFixed(1)} KB)`}
                        onDelete={() => setFile(null)}
                        color="primary"
                        variant="outlined"
                    />
                    <Button
                        variant="contained"
                        onClick={handleUpload}
                        disabled={uploading}
                        size="small"
                    >
                        Upload & Evaluate
                    </Button>
                </Stack>
            )}

            {/* Progress */}
            {uploading && (
                <Box sx={{ mt: 2 }}>
                    <LinearProgress
                        variant={progress < 100 ? 'determinate' : 'indeterminate'}
                        value={progress}
                        sx={{ height: 8, borderRadius: 4 }}
                    />
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                        {progress < 100 ? `Uploading… ${progress}%` : 'Evaluating bids with AI model…'}
                    </Typography>
                </Box>
            )}

            {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}

            {/* Sample data button */}
            <Box sx={{ mt: 3, textAlign: 'center' }}>
                <Button
                    variant="outlined"
                    onClick={handleSampleLoad}
                    disabled={uploading}
                    startIcon={<span>⚡</span>}
                >
                    Load Sample Dataset
                </Button>
            </Box>
        </Paper>
    );
}
