import React, { useCallback } from 'react';
import { Button, Stack, Menu, MenuItem, ListItemIcon, ListItemText } from '@mui/material';
import { Download, PictureAsPdf, TableChart } from '@mui/icons-material';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

export default function ExportButton({ results }) {
    const [anchorEl, setAnchorEl] = React.useState(null);

    const exportPDF = useCallback(() => {
        setAnchorEl(null);
        const doc = new jsPDF();
        doc.setFontSize(14);
        doc.text('TenderIQ — Evaluation Report', 14, 18);
        doc.setFontSize(9);
        doc.setTextColor(100);
        doc.text(`Generated: ${new Date().toLocaleString()} • Total Bids: ${results.length}`, 14, 26);

        const headers = [['Rank', 'Company', 'Price', 'Exp.', 'Compl.', 'Timeline', 'Total', 'Conf.']];
        const rows = results.map((r) => [
            r.rank,
            r.Bidder_Company,
            r.price_score?.toFixed(1),
            r.experience_score?.toFixed(1),
            r.compliance_score?.toFixed(1),
            r.timeline_score?.toFixed(1),
            r.total_score?.toFixed(1),
            r.confidence ? `${Math.round(r.confidence * 100)}%` : '—',
        ]);

        doc.autoTable({
            head: headers,
            body: rows,
            startY: 32,
            styles: { fontSize: 8, cellPadding: 3 },
            headStyles: { fillColor: [79, 70, 229] },
        });

        doc.save('tenderiq-report.pdf');
    }, [results]);

    const exportExcel = useCallback(() => {
        setAnchorEl(null);
        const data = results.map((r) => ({
            Rank: r.rank,
            Company: r.Bidder_Company,
            'Bid ID': r.Bid_ID,
            'Price Score': r.price_score,
            'Experience Score': r.experience_score,
            'Compliance Score': r.compliance_score,
            'Timeline Score': r.timeline_score,
            'Total Score': r.total_score,
            'Confidence': r.confidence ? `${Math.round(r.confidence * 100)}%` : '—',
        }));

        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Results');
        XLSX.writeFile(wb, 'tenderiq-report.xlsx');
    }, [results]);

    return (
        <>
            <Button
                variant="outlined"
                size="small"
                startIcon={<Download sx={{ fontSize: 16 }} />}
                onClick={(e) => setAnchorEl(e.currentTarget)}
            >
                Export
            </Button>
            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={() => setAnchorEl(null)}
                slotProps={{ paper: { sx: { minWidth: 160 } } }}
            >
                <MenuItem onClick={exportPDF}>
                    <ListItemIcon><PictureAsPdf sx={{ fontSize: 18 }} /></ListItemIcon>
                    <ListItemText primaryTypographyProps={{ fontSize: '0.8125rem' }}>PDF Report</ListItemText>
                </MenuItem>
                <MenuItem onClick={exportExcel}>
                    <ListItemIcon><TableChart sx={{ fontSize: 18 }} /></ListItemIcon>
                    <ListItemText primaryTypographyProps={{ fontSize: '0.8125rem' }}>Excel Sheet</ListItemText>
                </MenuItem>
            </Menu>
        </>
    );
}
