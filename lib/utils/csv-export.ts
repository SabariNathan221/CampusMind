

export function exportToCSV(data: Record<string, unknown>[], filename: string = "export.csv"): void {
  if (!data || data.length === 0) {
    alert("No data to export")
    return
  }

  const headers = Object.keys(data[0])
  const csvRows: string[] = []

  
  csvRows.push(headers.map(h => `"${h}"`).join(","))

  
  for (const row of data) {
    const values = headers.map(h => {
      const val = row[h]
      if (val === null || val === undefined) return ""
      if (Array.isArray(val)) return `"${val.join("; ")}"`
      return `"${String(val).replace(/"/g, '""')}"`
    })
    csvRows.push(values.join(","))
  }

  const csvContent = csvRows.join("\n")
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.setAttribute("href", url)
  link.setAttribute("download", filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
