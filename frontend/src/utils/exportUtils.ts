import Papa from 'papaparse';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface ExportColumn<T> {
    header: string;
    accessor: (row: T) => string | number;
}

// Download data as a CSV file
export function exportToCSV<T>(data: T[], columns: ExportColumn<T>[], filename: string) {
    const rows = data.map((row) =>
        columns.reduce<Record<string, string | number>>((acc, col) => {
            acc[col.header] = col.accessor(row);
            return acc;
        }, {})
    );

    const csv = Papa.unparse(rows, { header: true });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
}

// Download data as a PDF table
export function exportToPDF<T>(
    data: T[],
    columns: ExportColumn<T>[],
    filename: string,
    title: string
) {
    const doc = new jsPDF();

    // Title
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(title, 14, 18);

    // Sub-header: export date + count
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(120);
    doc.text(
        `Exported on ${new Date().toLocaleDateString()} · ${data.length} record${data.length !== 1 ? 's' : ''}`,
        14,
        25
    );
    doc.setTextColor(0);

    autoTable(doc, {
        startY: 30,
        head: [columns.map((c) => c.header)],
        body: data.map((row) => columns.map((col) => String(col.accessor(row)))),
        headStyles: {
            fillColor: [37, 99, 235], // brand blue
            textColor: 255,
            fontStyle: 'bold',
            fontSize: 9,
        },
        bodyStyles: { fontSize: 8.5 },
        alternateRowStyles: { fillColor: [245, 247, 255] },
        margin: { left: 14, right: 14 },
    });

    doc.save(`${filename}_${new Date().toISOString().slice(0, 10)}.pdf`);
}
