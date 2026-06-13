import { jsPDF } from 'jspdf';
import { downloadFile, formatTimestamp } from './helpers';

export const exportAsTxt = (messages, title = 'Chat') => {
  let content = `${title}\n${'='.repeat(50)}\n\n`;
  messages.forEach((msg) => {
    const role = msg.role === 'user' ? 'You' : 'AI';
    const time = formatTimestamp(msg.timestamp);
    content += `[${time}] ${role}:\n${msg.content}\n\n`;
  });
  downloadFile(content, `${title.replace(/[^a-zA-Z0-9]/g, '_')}.txt`);
};

export const exportAsPdf = (messages, title = 'Chat') => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  // Title
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(title, margin, y);
  y += 12;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(128);
  doc.text(`Exported on ${new Date().toLocaleDateString()}`, margin, y);
  y += 10;

  // Divider
  doc.setDrawColor(200);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  messages.forEach((msg) => {
    const role = msg.role === 'user' ? 'You' : 'AI Assistant';
    const time = formatTimestamp(msg.timestamp);

    // Check page break
    if (y > 270) {
      doc.addPage();
      y = margin;
    }

    // Role header
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(msg.role === 'user' ? 79 : 99, msg.role === 'user' ? 70 : 102, msg.role === 'user' ? 229 : 241);
    doc.text(`${role}  •  ${time}`, margin, y);
    y += 6;

    // Message content
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(50);
    const lines = doc.splitTextToSize(msg.content, maxWidth);
    lines.forEach((line) => {
      if (y > 280) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y);
      y += 5;
    });
    y += 6;
  });

  doc.save(`${title.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
};
