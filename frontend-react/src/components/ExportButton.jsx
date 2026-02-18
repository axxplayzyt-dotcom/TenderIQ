import React, { useCallback } from 'react';
import { Button, Stack } from '@mui/material';
import { PictureAsPdf, TableChart } from '@mui/icons-material';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

export default function ExportButton({ results }) {
    const handlePDF = useCallback(() => {
        const doc = new jsPDF();

        // Title
        doc.setFontSize(18);
        doc.setTextColor(99, 102, 241);
        doc.text('AI Tender Evaluation Report', 14, 20);

        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 28);
        doc.text(`Total Bids: ${results.length}`, 14, 34);

        // Table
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
            startY: 42,
            theme: 'grid',
            headStyles: {
                fillColor: [99, 102, 241],
                textColor: 255,
                fontStyle: 'bold',
                fontSize: 8,
            },
            bodyStyles: { fontSize: 7 },
            alternateRowStyles: { fillColor: [245, 245, 255] },
        });

        doc.save('tender_evaluation_report.pdf');
    }, [results]);

    const handleExcel = useCallback(() => {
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
        XLSX.utils.book_append_sheet(wb, ws, 'Evaluation');

        // Auto-width columns
        const colWidths = Object.keys(data[0] || {}).map((k) => ({
            wch: Math.max(k.length, 12),
        }));
        ws['!cols'] = colWidths;

        XLSX.writeFile(wb, 'tender_evaluation_report.xlsx');
    }, [results]);

    return (
        <Stack direction="row" spacing={1.5}>
            <Button
                variant="outlined"
                color="error"
                startIcon={<PictureAsPdf />}
                onClick={handlePDF}
                size="small"
            >
                Export PDF
            </Button>
            <Button
                variant="outlined"
                color="success"
                startIcon={<TableChart />}
                onClick={handleExcel}
                size="small"
            >
                Export Excel
            </Button>
        </Stack>
    );
}
