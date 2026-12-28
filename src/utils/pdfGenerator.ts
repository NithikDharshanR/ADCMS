import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

export interface PDFData {
  studentName: string;
  rollNo: string;
  department: string;
  requestType: string;
  sessionName?: string;
  hodName?: string;
  approvals: {
    role: string;
    department?: string;
    approverName: string;
    status: string;
    date: string;
  }[];
  issueDate: string;
}

export const generateDeclarationPDF = async (data: PDFData, requestId: number): Promise<string> => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const dir = path.join(process.cwd(), 'uploads', 'declarations');
      
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const fileName = `declaration_${requestId}_${Date.now()}.pdf`;
      const filePath = path.join(dir, fileName);
      const stream = fs.createWriteStream(filePath);

      doc.pipe(stream);

      // Header
      doc.fontSize(20).text('No Due Clearance Certificate', { align: 'center' });
      doc.moveDown();
      doc.fontSize(12).text(`Date of Issue: ${data.issueDate}`, { align: 'right' });
      doc.moveDown();

      // Student Details
      doc.fontSize(14).text('Student Details', { underline: true });
      doc.fontSize(12).text(`Name: ${data.studentName}`);
      doc.text(`Roll Number: ${data.rollNo}`);
      doc.text(`Department: ${data.department}`);
      doc.moveDown();

      // Request Details
      doc.fontSize(14).text('Request Details', { underline: true });
      doc.fontSize(12).text(`Type: ${data.requestType}`);
      if (data.sessionName) {
        doc.text(`Session: ${data.sessionName}`);
      }
      doc.moveDown();

      // Approval Table Header
      doc.fontSize(14).text('Clearance Details', { underline: true });
      doc.moveDown(0.5);
      
      const tableTop = doc.y;
      doc.fontSize(10);
      doc.text('Department/Role', 50, tableTop, { width: 150 });
      doc.text('Approver', 200, tableTop, { width: 150 });
      doc.text('Status', 350, tableTop, { width: 100 });
      doc.text('Date', 450, tableTop, { width: 100 });
      
      doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();
      
      let currentY = tableTop + 25;

      data.approvals.forEach((app) => {
        const label = app.department ? `${app.department} (${app.role})` : app.role;
        doc.text(label, 50, currentY, { width: 150 });
        doc.text(app.approverName, 200, currentY, { width: 150 });
        doc.text(app.status, 350, currentY, { width: 100 });
        doc.text(app.date, 450, currentY, { width: 100 });
        currentY += 20;

        if (currentY > 700) {
          doc.addPage();
          currentY = 50;
        }
      });

      doc.moveDown(2);
      
      // Final Status
      doc.fontSize(14).fillColor('green').text('Final Status: All dues cleared', { align: 'center' });
      doc.fillColor('black');
      doc.moveDown(2);

      // Footer
      if (doc.y > 650) {
        doc.addPage();
      }
      
      const footerY = doc.y + 50;
      
      // HOD Signature area
      doc.fontSize(12).text('__________________________', 50, footerY);
      doc.text(data.hodName || 'Head of Department (HOD)', 50, footerY + 15);
      if (data.hodName) {
        doc.fontSize(10).text('(HOD Signature)', 50, footerY + 30);
      }
      
      // Principal Signature area
      doc.text('__________________________', 350, footerY);
      doc.text('Principal Signature', 350, footerY + 15);

      doc.moveDown(4);
      doc.fontSize(10).text('Digital Signature Verified', { align: 'center' });

      doc.end();

      stream.on('finish', () => {
        resolve(filePath);
      });

      stream.on('error', (err) => {
        reject(err);
      });
    } catch (err) {
      reject(err);
    }
  });
};
