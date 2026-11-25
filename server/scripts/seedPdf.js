// Makes a tiny one-page PDF with a few lines of text, for the demo verification documents.
// A PDF is plain text with a table (xref) at the end saying where each part starts, in bytes.
export function makeSamplePdf(lines) {
  const text = lines.map((line, index) => `BT /F1 14 Tf 72 ${720 - index * 24} Td (${line}) Tj ET`).join('\n')
  const parts = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ]

  let pdf = '%PDF-1.4\n'
  const offsets = parts.map((part, index) => {
    const offset = pdf.length
    pdf += `${index + 1} 0 obj\n${part}\nendobj\n`
    return offset
  })
  const xrefStart = pdf.length
  pdf += `xref\n0 ${parts.length + 1}\n0000000000 65535 f \n`
  pdf += offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')
  pdf += `trailer\n<< /Size ${parts.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`
  return pdf
}
