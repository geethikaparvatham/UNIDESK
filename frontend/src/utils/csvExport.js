function escapeCsv(value) {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportComplaintsToCsv(complaints, filename = 'unidesk-complaints-report.csv') {
  const headers = [
    'Complaint ID',
    'Title',
    'Sector',
    'Category',
    'Department',
    'Student Name',
    'Student ID',
    'Assigned Staff',
    'Priority',
    'Status',
    'Date Submitted',
    'Last Updated',
  ];

  const rows = complaints.map((c) => [
    c.id,
    c.title,
    c.sector,
    c.category,
    c.department,
    c.studentName,
    c.studentId,
    c.assignedStaffName || 'Unassigned',
    c.priority,
    c.status,
    new Date(c.createdAt).toISOString().split('T')[0],
    new Date(c.updatedAt).toISOString().split('T')[0],
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsv).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
