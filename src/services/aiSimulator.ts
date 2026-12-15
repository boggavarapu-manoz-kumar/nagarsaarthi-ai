import {
  AIAnalysisSummary,
  AgentStepResult,
  Complaint,
  DuplicateDetectionResult,
  DuplicateMatch,
  IssueCategory,
  LocationDetails,
  SeverityLevel,
} from '../types/civic';
import { getDepartmentForCategory, haversineDistanceMeters } from '../utils/formatters';

function inferCategoryFromText(text: string, hint?: IssueCategory): IssueCategory {
  if (hint) return hint;
  const lower = text.toLowerCase();
  if (lower.includes('pothole') || lower.includes('crater') || lower.includes('pit')) {
    return 'Road Potholes';
  }
  if (lower.includes('crack') || lower.includes('asphalt') || lower.includes('road')) {
    return 'Damaged Roads';
  }
  if (lower.includes('garbage') || lower.includes('trash') || lower.includes('waste') || lower.includes('bin')) {
    return 'Overflowing Garbage';
  }
  if (lower.includes('drain') || lower.includes('sewer') || lower.includes('waterlog') || lower.includes('clog')) {
    return 'Blocked Drainage';
  }
  if (lower.includes('light') || lower.includes('lamp') || lower.includes('dark') || lower.includes('pole')) {
    return 'Broken Streetlights';
  }
  if (lower.includes('water') || lower.includes('pipe') || lower.includes('leak') || lower.includes('valve')) {
    return 'Water Leakage';
  }
  if (lower.includes('footpath') || lower.includes('railing') || lower.includes('bench') || lower.includes('shelter')) {
    return 'Damaged Public Infrastructure';
  }
  return 'Road Potholes';
}

function inferSeverity(category: IssueCategory, description: string): {
  severity: SeverityLevel;
  score: number;
  slaHours: number;
  hazards: string[];
} {
  const lower = description.toLowerCase();
  const urgentWords = ['accident', 'critical', 'gushing', 'deep', 'dangerous', 'school', 'hospital', 'dark', 'flood'];
  const hasUrgent = urgentWords.some((w) => lower.includes(w));

  if (category === 'Water Leakage' || (hasUrgent && (category === 'Road Potholes' || category === 'Blocked Drainage'))) {
    return {
      severity: hasUrgent && category === 'Water Leakage' ? 'Critical' : 'High',
      score: hasUrgent ? 91 : 82,
      slaHours: hasUrgent ? 12 : 24,
      hazards:
        category === 'Water Leakage'
          ? ['Active potable water loss', 'Slippery carriageway surface', 'Sub-surface erosion risk']
          : ['High commuter hazard', 'Peak-hour lane obstruction', 'Immediate inspection advised'],
    };
  }

  if (category === 'Road Potholes' || category === 'Blocked Drainage') {
    return {
      severity: 'High',
      score: 80,
      slaHours: 24,
      hazards:
        category === 'Road Potholes'
          ? ['Two-wheeler stability hazard', 'Surface edge deterioration', 'Traffic slowdown']
          : ['Stagnant waterlogging risk', 'Pedestrian crossing obstruction', 'Silt accumulation'],
    };
  }

  if (category === 'Broken Streetlights' || category === 'Damaged Roads') {
    return {
      severity: hasUrgent ? 'High' : 'Medium',
      score: hasUrgent ? 76 : 67,
      slaHours: 48,
      hazards:
        category === 'Broken Streetlights'
          ? ['Low evening visibility', 'Pedestrian safety concern']
          : ['Uneven carriageway surface', 'Vehicle suspension risk'],
    };
  }

  return {
    severity: hasUrgent ? 'High' : 'Medium',
    score: hasUrgent ? 74 : 62,
    slaHours: 36,
    hazards:
      category === 'Overflowing Garbage'
        ? ['Footpath encroachment', 'Public hygiene concern']
        : ['Pedestrian tripping hazard', 'Damaged civic asset'],
  };
}

export function buildSimulatedAnalysis(params: {
  description: string;
  categoryHint?: IssueCategory;
  voiceTranscriptUsed?: boolean;
  location?: LocationDetails;
}): AIAnalysisSummary {
  const detectedCategory = inferCategoryFromText(params.description, params.categoryHint);
  const { severity, score, slaHours, hazards } = inferSeverity(detectedCategory, params.description);
  const department = getDepartmentForCategory(detectedCategory);
  const ts = new Date().toISOString();

  const agentTrace: AgentStepResult[] = [
    {
      agentId: 'perception',
      agentName: 'Perception Agent',
      role: 'Visual scene inspection & hazard extraction',
      inputSummary: 'Captured field photograph',
      outputSummary: `Extracted structural defect cues consistent with ${detectedCategory}`,
      confidence: 94,
      durationMs: 410,
      status: 'completed',
      executionMode: 'simulated',
      timestamp: ts,
    },
    {
      agentId: 'voice',
      agentName: 'Voice Intelligence Agent',
      role: 'Multilingual speech & citizen context parsing',
      inputSummary: params.voiceTranscriptUsed
        ? 'Voice dictation transcript (parsed)'
        : `Citizen description (${params.description.length} chars)`,
      outputSummary: `Parsed key impact context: ${hazards[0]}`,
      confidence: 92,
      durationMs: 310,
      status: 'completed',
      executionMode: 'simulated',
      timestamp: ts,
    },
    {
      agentId: 'classification',
      agentName: 'Classification Agent',
      role: 'Civic taxonomy mapping',
      inputSummary: 'Perception cues + normalized text',
      outputSummary: `Mapped to "${detectedCategory}" (simulated confidence 93%)`,
      confidence: 93,
      durationMs: 260,
      status: 'completed',
      executionMode: 'simulated',
      timestamp: ts,
    },
    {
      agentId: 'verification',
      agentName: 'Verification Agent',
      role: 'Evidence completeness screening',
      inputSummary: 'Photo integrity + description specificity',
      outputSummary: 'Evidence complete; ready for spatial duplicate check',
      confidence: 96,
      durationMs: 220,
      status: 'completed',
      executionMode: 'simulated',
      timestamp: ts,
    },
    {
      agentId: 'priority',
      agentName: 'Priority Agent',
      role: 'Severity & public-safety risk scoring',
      inputSummary: `${detectedCategory} + hazard profile`,
      outputSummary: `${severity} Severity · Priority ${score}/100 · Target ${slaHours}h SLA`,
      confidence: 90,
      durationMs: 290,
      status: 'completed',
      executionMode: 'simulated',
      timestamp: ts,
    },
  ];

  return {
    detectedCategory,
    severity,
    priorityScore: score,
    confidence: 93,
    summary: `Simulated multi-agent analysis classified this report as ${detectedCategory} with ${severity} severity (priority ${score}/100). Recommended simulated routing: ${department}.`,
    hazardIndicators: hazards,
    recommendedDepartment: department,
    estimatedSlaHours: slaHours,
    executionMode: 'simulated',
    agentTrace,
  };
}

export function runDuplicateDetection(params: {
  category: IssueCategory;
  location: LocationDetails;
  existingComplaints: Complaint[];
}): DuplicateDetectionResult {
  const matches: DuplicateMatch[] = [];

  for (const complaint of params.existingComplaints) {
    if (complaint.status === 'Verified') continue;

    const distance = haversineDistanceMeters(
      params.location.latitude,
      params.location.longitude,
      complaint.location.latitude,
      complaint.location.longitude
    );

    const sameCategory = complaint.category === params.category;

    // Match if within 450m with same category, or within 150m regardless of category
    if ((sameCategory && distance <= 450) || distance <= 150) {
      const distScore = Math.max(0, 100 - Math.round(distance / 6));
      const similarityScore = Math.min(
        98,
        Math.round(distScore * 0.65 + (sameCategory ? 34 : 12))
      );

      matches.push({
        complaintId: complaint.id,
        title: complaint.title,
        category: complaint.category,
        distanceMeters: Math.max(12, distance),
        similarityScore,
        status: complaint.status,
        supporters: complaint.supporters,
        locationAddress: complaint.location.address,
        imageUrl: complaint.imageUrl,
        submittedAt: complaint.submittedAt,
      });
    }
  }

  matches.sort((a, b) => b.similarityScore - a.similarityScore);

  return {
    checkedAt: new Date().toISOString(),
    hasPotentialDuplicates: matches.length > 0,
    matches: matches.slice(0, 3),
    decision: matches.length > 0 ? 'unchecked' : 'unique',
  };
}

export function inferLocationFromCoords(lat: number, lng: number): LocationDetails {
  const wards = [
    { ward: 'Ward 80 — Hoysala Nagar', zone: 'East Zone', area: 'Indiranagar', lat: 12.9784, lng: 77.6408 },
    { ward: 'Ward 151 — Koramangala', zone: 'South Zone', area: 'Koramangala', lat: 12.9352, lng: 77.6245 },
    { ward: 'Ward 65 — Kadu Malleswara', zone: 'West Zone', area: 'Malleswaram', lat: 13.0031, lng: 77.5698 },
    { ward: 'Ward 174 — HSR Layout', zone: 'Bommanahalli Zone', area: 'HSR Layout', lat: 12.9121, lng: 77.6446 },
    { ward: 'Ward 168 — Pattabhirama Nagar', zone: 'South Zone', area: 'Jayanagar', lat: 12.9298, lng: 77.5838 },
  ];

  let nearest = wards[0];
  let bestDist = Infinity;
  for (const w of wards) {
    const d = haversineDistanceMeters(lat, lng, w.lat, w.lng);
    if (d < bestDist) {
      bestDist = d;
      nearest = w;
    }
  }

  return {
    address: `Pinned street location, ${nearest.area}`,
    landmark: bestDist < 1200 ? `Near ${nearest.area} Main Corridor` : `${nearest.area} Sector`,
    ward: nearest.ward,
    zone: nearest.zone,
    city: 'Bengaluru',
    latitude: Number(lat.toFixed(5)),
    longitude: Number(lng.toFixed(5)),
    geoRiskNote: `Geo-Intelligence Agent mapped pin to ${nearest.ward} (${nearest.zone})`,
  };
}
