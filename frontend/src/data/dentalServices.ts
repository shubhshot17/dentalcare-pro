import {
  Activity,
  Baby,
  Braces,
  CirclePlus,
  HeartPulse,
  Layers,
  ShieldCheck,
  Siren,
  Sparkles,
  Sun,
  type LucideIcon,
} from 'lucide-react';
import {
  demoServices,
  type DemoServiceIconName,
} from '../../../shared/demo-content.mjs';

export type DentalServiceStep = {
  title: string;
  description: string;
};

export type DentalServiceFaq = {
  question: string;
  answer: string;
};

export type DentalService = {
  slug: string;
  title: string;
  category: string;
  description: string;
  icon: LucideIcon;
  heroImage: string;
  heroImageAlt: string;
  introduction: string;
  whatToExpect: string;
  whenToConsider: string;
  process: DentalServiceStep[];
  faqs: DentalServiceFaq[];
  relatedSlugs: string[];
};

/** Maps the serialisable icon names stored in the shared data to components. */
const serviceIcons: Record<DemoServiceIconName, LucideIcon> = {
  Activity,
  Baby,
  Braces,
  CirclePlus,
  HeartPulse,
  Layers,
  ShieldCheck,
  Siren,
  Sparkles,
  Sun,
};

/** Demonstration dental services, shared with the backend database seed. */
export const dentalServices: DentalService[] = demoServices.map((service) => ({
  ...service,
  icon: serviceIcons[service.icon],
}));
