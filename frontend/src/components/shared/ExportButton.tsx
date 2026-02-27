import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Download, FileText, FileSpreadsheet, Loader2 } from 'lucide-react';
import { exportToCSV, exportToPDF } from '@/utils/exportUtils';
import type { ExportColumn } from '@/utils/exportUtils';

interface ExportButtonProps<T> {
    data: T[];
    columns: ExportColumn<T>[];
    filename: string;
    pdfTitle: string;
    disabled?: boolean;
}

export function ExportButton<T>({
    data,
    columns,
    filename,
    pdfTitle,
    disabled,
}: ExportButtonProps<T>) {
    const [exporting, setExporting] = useState<'csv' | 'pdf' | null>(null);

    const handleExport = async (format: 'csv' | 'pdf') => {
        if (!data.length) return;
        setExporting(format);
        await new Promise((r) => setTimeout(r, 50));
        try {
            if (format === 'csv') {
                exportToCSV(data, columns, filename);
            } else {
                exportToPDF(data, columns, filename, pdfTitle);
            }
        } finally {
            setExporting(null);
        }
    };

    const isExporting = exporting !== null;
    const isEmpty = data.length === 0;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={disabled || isEmpty}
                    className="gap-2"
                >
                    {isExporting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <Download className="h-4 w-4" />
                    )}
                    Export
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem
                    onClick={() => handleExport('csv')}
                    disabled={isExporting}
                    className="gap-2 cursor-pointer"
                >
                    <FileSpreadsheet className="h-4 w-4 text-green-600" />
                    Export as CSV
                </DropdownMenuItem>
                <DropdownMenuItem
                    onClick={() => handleExport('pdf')}
                    disabled={isExporting}
                    className="gap-2 cursor-pointer"
                >
                    <FileText className="h-4 w-4 text-red-500" />
                    Export as PDF
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
