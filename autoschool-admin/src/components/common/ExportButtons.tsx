import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

interface ExportButtonsProps {
    data: any[];
    columns: { header: string; key: string }[];
    fileName: string;
    title: string;
}

export default function ExportButtons({ data, columns, fileName, title }: ExportButtonsProps) {

    const getTimestamp = () => {
        const now = new Date();
        return now.toISOString().split('T')[0]; // YYYY-MM-DD
    };

    const exportToPDF = () => {
        const doc = new jsPDF();

        // Add title
        doc.setFontSize(18);
        doc.text(title, 14, 22);

        // Add date
        doc.setFontSize(11);
        doc.text(`Date export: ${new Date().toLocaleDateString('fr-FR')}`, 14, 30);

        // Prepare table data
        const tableData = data.map(item => columns.map(col => {
            // Handle nested properties
            const keys = col.key.split('.');
            let value = item;
            for (const key of keys) {
                value = value && value[key];
            }
            return value || '';
        }));

        const tableHeaders = columns.map(col => col.header);

        autoTable(doc, {
            head: [tableHeaders],
            body: tableData,
            startY: 40,
            styles: { fontSize: 10, cellPadding: 3 },
            headStyles: { fillColor: [41, 128, 185], textColor: 255 },
            alternateRowStyles: { fillColor: [245, 245, 245] }
        });

        doc.save(`${fileName}_${getTimestamp()}.pdf`);
    };

    const exportToExcel = () => {
        // Flatten data based on columns
        const excelData = data.map(item => {
            const row: any = {};
            columns.forEach(col => {
                const keys = col.key.split('.');
                let value = item;
                for (const key of keys) {
                    value = value && value[key];
                }
                row[col.header] = value;
            });
            return row;
        });

        const ws = XLSX.utils.json_to_sheet(excelData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
        XLSX.writeFile(wb, `${fileName}_${getTimestamp()}.xlsx`);
    };

    return (
        <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
                onClick={exportToPDF}
                style={{
                    backgroundColor: '#e74c3c',
                    color: 'white',
                    border: 'none',
                    padding: '0.5rem 1rem',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                }}
            >
                📄 PDF
            </button>
            <button
                onClick={exportToExcel}
                style={{
                    backgroundColor: '#27ae60',
                    color: 'white',
                    border: 'none',
                    padding: '0.5rem 1rem',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                }}
            >
                📊 Excel
            </button>
        </div>
    );
}
