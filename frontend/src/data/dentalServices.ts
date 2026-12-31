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

export type DentalService = {
  slug: string;
  title: string;
  category: string;
  description: string;
  icon: LucideIcon;
};

export const dentalServices: DentalService[] = [
  {
    slug: 'general-dentistry',
    title: 'General Dentistry',
    category: 'EVERYDAY CARE',
    description:
      'Routine exams, cleanings and preventive care, with time to talk through your questions.',
    icon: ShieldCheck,
  },
  {
    slug: 'cosmetic-dentistry',
    title: 'Cosmetic Dentistry',
    category: 'SMILE OPTIONS',
    description:
      'Explore ways to refresh your smile and discuss options that fit your preferences.',
    icon: Sparkles,
  },
  {
    slug: 'dental-implants',
    title: 'Dental Implants',
    category: 'TOOTH REPLACEMENT',
    description:
      'Learn about implant-supported tooth replacement and the considerations involved.',
    icon: CirclePlus,
  },
  {
    slug: 'root-canal-treatment',
    title: 'Root Canal Treatment',
    category: 'RESTORATIVE CARE',
    description:
      'Understand care for the inside of a tooth and what your visit may involve.',
    icon: Activity,
  },
  {
    slug: 'orthodontics',
    title: 'Orthodontics',
    category: 'ALIGNMENT OPTIONS',
    description:
      'Talk through teeth-straightening approaches and what may suit your smile.',
    icon: Braces,
  },
  {
    slug: 'teeth-whitening',
    title: 'Teeth Whitening',
    category: 'COSMETIC CARE',
    description:
      'Ask about professional whitening options and whether they may be right for you.',
    icon: Sun,
  },
  {
    slug: 'dental-crowns-and-bridges',
    title: 'Dental Crowns and Bridges',
    category: 'RESTORATIVE OPTIONS',
    description:
      'Explore crowns and bridges as options for restoring or replacing teeth.',
    icon: Layers,
  },
  {
    slug: 'pediatric-dentistry',
    title: 'Pediatric Dentistry',
    category: 'CARE FOR FAMILIES',
    description:
      'A welcoming space for children to get comfortable with dental visits and care.',
    icon: Baby,
  },
  {
    slug: 'gum-care',
    title: 'Gum Care',
    category: 'ORAL HEALTH',
    description:
      'Learn about gum health, routine assessments and ways to care for your gums.',
    icon: HeartPulse,
  },
  {
    slug: 'emergency-dental-care',
    title: 'Emergency Dental Care',
    category: 'TIMELY SUPPORT',
    description:
      'For sudden dental concerns, contact us to discuss the next available step.',
    icon: Siren,
  },
];
