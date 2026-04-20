import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'

/**
 * Download a CSV file from array of objects.
 * @param {Array<Record<string, any>>} data - Array of row objects
 * @param {string} filename - e.g. "products.csv"
 * @param {string[]} columns - Optional column keys in order. If omitted, uses all keys from first row.
 */
export function exportToCSV(data, filename, columns = null) {
  if (!data || data.length === 0) return
  const cols = columns || Object.keys(data[0] || {})
  const header = cols.join(',')
  const rows = data.map((row) =>
    cols.map((c) => {
      const v = row[c]
      if (v == null) return ''
      const s = String(v)
      return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s
    }).join(',')
  )
  const csv = [header, ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

/**
 * Download a PDF table from array of objects.
 * @param {Array<Record<string, any>>} data - Array of row objects
 * @param {string} filename - e.g. "products.pdf"
 * @param {string} title - Document title
 * @param {Array<{header: string, dataKey: string}>} columns - Column definitions
 */
export function exportToPDF(data, filename, title, columns) {
  const doc = new jsPDF()
  doc.setFontSize(16)
  doc.text(title, 14, 20)
  doc.setFontSize(10)
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 28)

  const headers = columns.map((c) => c.header)
  const rows = data.map((row) => columns.map((c) => {
    const v = row[c.dataKey]
    if (v == null) return ''
    return String(v)
  }))

  autoTable(doc, {
    head: [headers],
    body: rows,
    startY: 34,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [45, 90, 74] },
  })

  doc.save(filename)
}
