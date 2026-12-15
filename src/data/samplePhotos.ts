import { IssueCategory } from '../types/civic';

function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg.trim())}`;
}

export interface SamplePhotoPreset {
  id: string;
  category: IssueCategory;
  label: string;
  defaultDescription: string;
  imageUrl: string;
}

export const SAMPLE_PHOTOS: Record<IssueCategory, SamplePhotoPreset> = {
  'Road Potholes': {
    id: 'sample-pothole',
    category: 'Road Potholes',
    label: 'Deep Road Pothole',
    defaultDescription:
      'Large water-filled pothole approximately 1.2 meters wide near the left turning lane, causing two-wheelers to swerve abruptly during peak traffic.',
    imageUrl: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <defs>
          <linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#D7E3EC"/>
            <stop offset="100%" stop-color="#EEF3F6"/>
          </linearGradient>
          <linearGradient id="road1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#535D63"/>
            <stop offset="100%" stop-color="#353D42"/>
          </linearGradient>
        </defs>
        <rect width="640" height="165" fill="url(#sky1)"/>
        <rect x="0" y="135" width="640" height="35" fill="#90A098"/>
        <rect x="36" y="74" width="88" height="72" rx="4" fill="#BCC8C2"/>
        <rect x="142" y="52" width="110" height="94" rx="4" fill="#A9B7B0"/>
        <rect x="468" y="66" width="124" height="80" rx="4" fill="#B5C2BC"/>
        <polygon points="0,165 640,165 640,420 0,420" fill="url(#road1)"/>
        <rect x="0" y="165" width="640" height="10" fill="#BFC7C2"/>
        <line x1="320" y1="185" x2="320" y2="420" stroke="#E5C158" stroke-width="6" stroke-dasharray="28 22" opacity="0.8"/>
        <ellipse cx="265" cy="306" rx="116" ry="44" fill="#23292D"/>
        <ellipse cx="268" cy="312" rx="98" ry="34" fill="#4E6673"/>
        <ellipse cx="262" cy="315" rx="76" ry="22" fill="#6F8A99" opacity="0.75"/>
        <path d="M158 298 L178 286 L210 278 M352 288 L382 302 L396 318 M215 344 L245 352" stroke="#1E2327" stroke-width="4" fill="none" stroke-linecap="round"/>
        <rect x="20" y="20" width="184" height="30" rx="6" fill="#142A3B" fill-opacity="0.82"/>
        <text x="34" y="40" fill="#FFFFFF" font-family="Inter, sans-serif" font-size="13" font-weight="600">FIELD CAPTURE · ROAD</text>
      </svg>
    `),
  },
  'Damaged Roads': {
    id: 'sample-damaged-road',
    category: 'Damaged Roads',
    label: 'Cracked Road Surface',
    defaultDescription:
      'Severe alligator cracking and broken asphalt edge along 15 meters of the arterial carriageway after recent utility trenching.',
    imageUrl: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <rect width="640" height="150" fill="#DCE5EC"/>
        <rect x="0" y="128" width="640" height="28" fill="#8D9E95"/>
        <rect x="0" y="150" width="640" height="270" fill="#464E54"/>
        <rect x="0" y="150" width="640" height="12" fill="#C4CCC7"/>
        <path d="M60 220 L165 245 L240 218 L340 262 L445 235 L580 275" stroke="#1F2428" stroke-width="6" fill="none"/>
        <path d="M165 245 L140 325 L210 375 M340 262 L310 340 L395 385 M240 218 L270 295 L190 330" stroke="#1F2428" stroke-width="4.5" fill="none"/>
        <polygon points="280,295 335,280 360,318 298,334" fill="#6D7478"/>
        <polygon points="118,290 165,282 178,314 130,322" fill="#636B70"/>
        <rect x="20" y="20" width="212" height="30" rx="6" fill="#142A3B" fill-opacity="0.82"/>
        <text x="34" y="40" fill="#FFFFFF" font-family="Inter, sans-serif" font-size="13" font-weight="600">FIELD CAPTURE · SURFACE</text>
      </svg>
    `),
  },
  'Overflowing Garbage': {
    id: 'sample-garbage',
    category: 'Overflowing Garbage',
    label: 'Overflowing Waste Bin',
    defaultDescription:
      'Municipal community bin has not been cleared for three days; waste has spilled onto the pedestrian footpath causing foul odor and stray animal activity.',
    imageUrl: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <rect width="640" height="170" fill="#E3EAE6"/>
        <rect x="0" y="170" width="640" height="90" fill="#C9D0CC"/>
        <rect x="0" y="260" width="640" height="160" fill="#5D666A"/>
        <rect x="220" y="140" width="160" height="150" rx="8" fill="#176B45"/>
        <rect x="210" y="130" width="180" height="18" rx="4" fill="#115335"/>
        <circle cx="262" cy="126" r="24" fill="#D4DBD7"/>
        <circle cx="304" cy="118" r="28" fill="#B5C1BA"/>
        <circle cx="346" cy="126" r="22" fill="#D9C5A0"/>
        <ellipse cx="185" cy="295" rx="46" ry="24" fill="#B8C2BC"/>
        <ellipse cx="420" cy="298" rx="54" ry="26" fill="#C7B698"/>
        <ellipse cx="385" cy="316" rx="34" ry="18" fill="#8C9991"/>
        <rect x="20" y="20" width="218" height="30" rx="6" fill="#142A3B" fill-opacity="0.82"/>
        <text x="34" y="40" fill="#FFFFFF" font-family="Inter, sans-serif" font-size="13" font-weight="600">FIELD CAPTURE · SANITATION</text>
      </svg>
    `),
  },
  'Blocked Drainage': {
    id: 'sample-drainage',
    category: 'Blocked Drainage',
    label: 'Clogged Stormwater Drain',
    defaultDescription:
      'Stormwater grate completely blocked by silt and plastic debris, causing stagnant waterlogging across half the lane and pedestrian crossing.',
    imageUrl: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <rect width="640" height="145" fill="#D8E3E8"/>
        <rect x="0" y="145" width="640" height="55" fill="#BFC8C4"/>
        <rect x="0" y="200" width="640" height="220" fill="#4C555A"/>
        <ellipse cx="320" cy="300" rx="225" ry="72" fill="#4B6E7D" opacity="0.85"/>
        <ellipse cx="320" cy="305" rx="165" ry="44" fill="#6A8F9E" opacity="0.7"/>
        <rect x="250" y="268" width="140" height="56" rx="4" fill="#2A3136"/>
        <line x1="274" y1="268" x2="274" y2="324" stroke="#535D63" stroke-width="6"/>
        <line x1="298" y1="268" x2="298" y2="324" stroke="#535D63" stroke-width="6"/>
        <line x1="322" y1="268" x2="322" y2="324" stroke="#535D63" stroke-width="6"/>
        <line x1="346" y1="268" x2="346" y2="324" stroke="#535D63" stroke-width="6"/>
        <line x1="370" y1="268" x2="370" y2="324" stroke="#535D63" stroke-width="6"/>
        <ellipse cx="290" cy="296" rx="26" ry="14" fill="#8C7B63"/>
        <ellipse cx="348" cy="288" rx="22" ry="11" fill="#A6957C"/>
        <rect x="20" y="20" width="212" height="30" rx="6" fill="#142A3B" fill-opacity="0.82"/>
        <text x="34" y="40" fill="#FFFFFF" font-family="Inter, sans-serif" font-size="13" font-weight="600">FIELD CAPTURE · DRAINAGE</text>
      </svg>
    `),
  },
  'Broken Streetlights': {
    id: 'sample-streetlight',
    category: 'Broken Streetlights',
    label: 'Non-Functional Streetlight',
    defaultDescription:
      'Three consecutive LED streetlamps along the residential stretch have been non-functional since last week, leaving the junction completely dark after 7 PM.',
    imageUrl: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <defs>
          <linearGradient id="night1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#142A3B"/>
            <stop offset="100%" stop-color="#254259"/>
          </linearGradient>
        </defs>
        <rect width="640" height="270" fill="url(#night1)"/>
        <rect x="0" y="270" width="640" height="150" fill="#1E262B"/>
        <line x1="0" y1="340" x2="640" y2="340" stroke="#758078" stroke-width="4" stroke-dasharray="24 20" opacity="0.4"/>
        <rect x="298" y="88" width="14" height="222" fill="#63717A"/>
        <path d="M312 102 L404 102 L418 114 L388 122 L312 114 Z" fill="#7D8C96"/>
        <rect x="384" y="118" width="28" height="8" rx="3" fill="#3B454C"/>
        <circle cx="110" cy="150" r="3" fill="#D99A32" opacity="0.6"/>
        <circle cx="540" cy="110" r="2.5" fill="#D99A32" opacity="0.5"/>
        <rect x="20" y="20" width="212" height="30" rx="6" fill="#0B1924" fill-opacity="0.88"/>
        <text x="34" y="40" fill="#FFFFFF" font-family="Inter, sans-serif" font-size="13" font-weight="600">FIELD CAPTURE · LIGHTING</text>
      </svg>
    `),
  },
  'Water Leakage': {
    id: 'sample-water',
    category: 'Water Leakage',
    label: 'Main Pipeline Water Leak',
    defaultDescription:
      'Continuous clean water gushing from a cracked underground supply pipe valve near the corner transformer, wasting thousands of liters since morning.',
    imageUrl: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <rect width="640" height="160" fill="#DCE6EC"/>
        <rect x="0" y="160" width="640" height="260" fill="#525B60"/>
        <rect x="0" y="160" width="640" height="14" fill="#C4CCC7"/>
        <ellipse cx="320" cy="315" rx="210" ry="62" fill="#3C82A6" opacity="0.65"/>
        <ellipse cx="320" cy="310" rx="140" ry="38" fill="#63A8CC" opacity="0.72"/>
        <path d="M318 296 Q304 235 268 214 M322 296 Q320 220 324 198 M326 296 Q344 236 376 218" stroke="#CBEAF7" stroke-width="7" fill="none" stroke-linecap="round"/>
        <circle cx="322" cy="296" r="14" fill="#2A3338"/>
        <rect x="20" y="20" width="204" height="30" rx="6" fill="#142A3B" fill-opacity="0.82"/>
        <text x="34" y="40" fill="#FFFFFF" font-family="Inter, sans-serif" font-size="13" font-weight="600">FIELD CAPTURE · WATER</text>
      </svg>
    `),
  },
  'Damaged Public Infrastructure': {
    id: 'sample-infra',
    category: 'Damaged Public Infrastructure',
    label: 'Broken Footpath & Railing',
    defaultDescription:
      'Collapsed concrete footpath slab and bent pedestrian guardrail near the bus shelter creating a tripping hazard for elderly pedestrians and students.',
    imageUrl: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <rect width="640" height="175" fill="#DCE4E1"/>
        <rect x="0" y="175" width="640" height="115" fill="#C6CECA"/>
        <rect x="0" y="290" width="640" height="130" fill="#4E575C"/>
        <line x1="70" y1="130" x2="290" y2="130" stroke="#142A3B" stroke-width="8"/>
        <line x1="290" y1="130" x2="465" y2="175" stroke="#142A3B" stroke-width="8"/>
        <line x1="110" y1="130" x2="110" y2="210" stroke="#142A3B" stroke-width="8"/>
        <line x1="270" y1="130" x2="270" y2="210" stroke="#142A3B" stroke-width="8"/>
        <line x1="435" y1="166" x2="412" y2="216" stroke="#142A3B" stroke-width="8"/>
        <polygon points="210,230 340,224 365,274 235,280" fill="#8A948F"/>
        <polygon points="355,244 455,252 435,284 345,278" fill="#707A75"/>
        <rect x="20" y="20" width="234" height="30" rx="6" fill="#142A3B" fill-opacity="0.82"/>
        <text x="34" y="40" fill="#FFFFFF" font-family="Inter, sans-serif" font-size="13" font-weight="600">FIELD CAPTURE · PUBLIC ASSET</text>
      </svg>
    `),
  },
};

export const SAMPLE_PHOTO_LIST: SamplePhotoPreset[] = Object.values(SAMPLE_PHOTOS);
