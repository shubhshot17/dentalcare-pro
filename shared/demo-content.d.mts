/**
 * Type declarations for `demo-content.mjs` (the single source of demonstration
 * content shared by the frontend and the backend seed).
 */

export declare const DEMO_DATA_REFERENCE_PREFIX: 'DEMO-';
export declare const DEMO_RECORD_LABEL: 'Sample demo';

export type DemoServiceIconName =
  | 'Activity'
  | 'Baby'
  | 'Braces'
  | 'CirclePlus'
  | 'HeartPulse'
  | 'Layers'
  | 'ShieldCheck'
  | 'Siren'
  | 'Sparkles'
  | 'Sun';

export type DemoDoctor = {
  slug: string;
  name: string;
  imageUrl: string;
  imageAlt: string;
  qualification: string;
  specialization: string;
  introduction: string;
  biography: string;
  clinicalInterests: string[];
  consultationInfo: string;
};

export type DemoOpeningHoursEntry = {
  days: string;
  hours: string;
};

export type DemoClinicDetails = {
  phone: string;
  email: string;
  address: string;
  openingHours: DemoOpeningHoursEntry[];
};

export type DemoService = {
  slug: string;
  title: string;
  category: string;
  description: string;
  icon: DemoServiceIconName;
  heroImage: string;
  heroImageAlt: string;
  introduction: string;
  whatToExpect: string;
  whenToConsider: string;
  process: Array<{ title: string; description: string }>;
  faqs: Array<{ question: string; answer: string }>;
  relatedSlugs: string[];
};

export declare const demoDoctors: DemoDoctor[];
export declare const demoServices: DemoService[];
export declare const demoClinicDetails: DemoClinicDetails;
