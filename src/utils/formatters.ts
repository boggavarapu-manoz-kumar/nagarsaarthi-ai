import { ComplaintStatus, IssueCategory, SeverityLevel } from '../types/civic';

export function getSeverityBadgeClasses(severity: SeverityLevel): string {
  switch (severity) {
    case 'Critical':
      return 'bg-[#FAECEC] text-[#A83838] border-[#F0C8C8]';
    case 'High':
      return 'bg-[#FBF4E7] text-[#9E6B16] border-[#F1DCB3]';
    case 'Medium':
      return 'bg-[#EBF0F4] text-[#142A3B] border-[#CEDAE3]';
    case 'Low':
      return 'bg-[#E9F3EE] text-[#176B45] border-[#C5E0D2]';
  }
}

export function getStatusBadgeClasses(status: ComplaintStatus): string {
  switch (status) {
    case 'Submitted':
      return 'bg-[#EBF0F4] text-[#142A3B] border-[#CEDAE3]';
    case 'Under Review':
      return 'bg-[#FBF4E7] text-[#9E6B16] border-[#F1DCB3]';
    case 'In Progress':
      return 'bg-[#EBF2F8] text-[#1B4965] border-[#C6DAEA]';
    case 'Resolved':
      return 'bg-[#E9F3EE] text-[#176B45] border-[#C5E0D2]';
    case 'Verified':
      return 'bg-[#176B45] text-white border-[#176B45]';
  }
}

export function getSeverityHex(severity: SeverityLevel): string {
  switch (severity) {
    case 'Critical':
      return '#C94C4C';
    case 'High':
      return '#D99A32';
    case 'Medium':
      return '#142A3B';
    case 'Low':
      return '#176B45';
  }
}

export function formatRelativeDate(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatFullDateTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatCoords(lat: number, lng: number): string {
  return `${lat.toFixed(5)}° N, ${lng.toFixed(5)}° E`;
}

export function haversineDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function getDepartmentForCategory(category: IssueCategory): string {
  switch (category) {
    case 'Road Potholes':
    case 'Damaged Roads':
      return 'Road Infrastructure & Maintenance Wing (Simulated)';
    case 'Overflowing Garbage':
      return 'Solid Waste Management Unit (Simulated)';
    case 'Blocked Drainage':
      return 'Stormwater & Drainage Operations (Simulated)';
    case 'Broken Streetlights':
      return 'Urban Electrical & Lighting Cell (Simulated)';
    case 'Water Leakage':
      return 'Water Supply & Pipeline Division (Simulated)';
    case 'Damaged Public Infrastructure':
      return 'Public Works & Civic Assets Cell (Simulated)';
  }
}

export function generateComplaintId(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `NS-2026-${num}`;
}
