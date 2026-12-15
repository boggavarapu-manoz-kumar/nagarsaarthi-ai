import React from 'react';
import {
  AlertTriangle,
  Construction,
  Droplets,
  LightbulbOff,
  Trash2,
  Waves,
  Wrench,
} from 'lucide-react';
import { ComplaintStatus, IssueCategory, SeverityLevel } from '../types/civic';
import { getSeverityBadgeClasses, getStatusBadgeClasses } from '../utils/formatters';

export const StatusBadge: React.FC<{ status: ComplaintStatus }> = ({ status }) => (
  <span
    className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border whitespace-nowrap ${getStatusBadgeClasses(
      status
    )}`}
  >
    {status}
  </span>
);

export const SeverityBadge: React.FC<{ severity: SeverityLevel }> = ({ severity }) => (
  <span
    className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border whitespace-nowrap ${getSeverityBadgeClasses(
      severity
    )}`}
  >
    {severity}
  </span>
);

export const SimulationBadge: React.FC<{ label?: string }> = ({ label = 'Simulated AI' }) => (
  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide bg-[#EBF0F4] text-[#142A3B] border border-[#D2DDE6] whitespace-nowrap">
    <span className="w-1.5 h-1.5 rounded-full bg-[#176B45]" />
    {label}
  </span>
);

export const CategoryIcon: React.FC<{ category: IssueCategory; className?: string }> = ({
  category,
  className = 'w-4 h-4',
}) => {
  switch (category) {
    case 'Road Potholes':
      return <AlertTriangle className={className} />;
    case 'Damaged Roads':
      return <Construction className={className} />;
    case 'Overflowing Garbage':
      return <Trash2 className={className} />;
    case 'Blocked Drainage':
      return <Waves className={className} />;
    case 'Broken Streetlights':
      return <LightbulbOff className={className} />;
    case 'Water Leakage':
      return <Droplets className={className} />;
    case 'Damaged Public Infrastructure':
      return <Wrench className={className} />;
  }
};
