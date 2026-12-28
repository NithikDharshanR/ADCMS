import * as XLSX from 'xlsx';

export interface ExcelRow {
  Roll_No: string;
  Status: 'APPROVED' | 'REJECTED';
  Remarks?: string;
}

export const parseExcel = (buffer: Buffer): ExcelRow[] => {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  
  // Convert to JSON
  const data = XLSX.utils.sheet_to_json(worksheet) as any[];
  
  // Map and validate columns
  return data.map(row => ({
    Roll_No: String(row.Roll_No || row.roll_no || row.RollNo || '').trim(),
    Status: String(row.Status || row.status || '').toUpperCase() as 'APPROVED' | 'REJECTED',
    Remarks: row.Remarks || row.remarks || ''
  })).filter(row => row.Roll_No && (row.Status === 'APPROVED' || row.Status === 'REJECTED'));
};
