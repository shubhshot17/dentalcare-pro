export type FeaturedDoctor = {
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

export const featuredDoctors: FeaturedDoctor[] = [
  {
    slug: 'maya-chen',
    name: 'Dr. Maya Chen',
    imageUrl: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Demonstration portrait for fictional doctor profile Dr. Maya Chen',
    qualification: 'Dental degree (fictional sample)',
    specialization: 'Family & preventive dentistry (fictional sample)',
    introduction: 'A fictional sample bio centered on thoughtful conversations and preventive care.',
    biography: 'In this fictional profile, Dr. Chen enjoys helping patients feel comfortable asking questions and learning about everyday oral health. Her sample approach centers on listening first and sharing information in clear, approachable language.',
    clinicalInterests: ['Preventive care conversations', 'Family dental visits', 'Patient education'],
    consultationInfo: 'Illustrative schedule only: Monday–Thursday, 9:00 am–3:00 pm. No real appointments or practitioner availability are represented.',
  },
  {
    slug: 'julian-patel',
    name: 'Dr. Julian Patel',
    imageUrl: 'https://images.pexels.com/photos/8460157/pexels-photo-8460157.jpeg?auto=compress&cs=tinysrgb&w=900',
    imageAlt: 'Demonstration portrait for fictional doctor profile Dr. Julian Patel',
    qualification: 'Postgraduate dental study (fictional sample)',
    specialization: 'Restorative dentistry (fictional sample)',
    introduction: 'A fictional sample bio about making treatment options easier to understand.',
    biography: 'This fictional demonstration bio describes Dr. Patel as someone who takes time to explain restorative options and answer questions. The sample profile reflects a calm, collaborative style of patient communication.',
    clinicalInterests: ['Restorative care discussions', 'Treatment planning conversations', 'Clear patient guidance'],
    consultationInfo: 'Illustrative schedule only: Tuesday–Friday, 10:00 am–4:00 pm. No real appointments or practitioner availability are represented.',
  },
  {
    slug: 'sofia-alvarez',
    name: 'Dr. Sofia Alvarez',
    imageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Demonstration portrait for fictional doctor profile Dr. Sofia Alvarez',
    qualification: 'Clinical dental training (fictional sample)',
    specialization: 'Cosmetic dentistry (fictional sample)',
    introduction: 'A fictional sample bio focused on attentive care shaped around each person.',
    biography: 'In this fictional profile, Dr. Alvarez is interested in learning what matters most to each patient before discussing smile-care options. Her sample biography emphasizes thoughtful listening and realistic, individualized conversations.',
    clinicalInterests: ['Cosmetic care discussions', 'Smile goals and preferences', 'Patient-centered planning'],
    consultationInfo: 'Illustrative schedule only: Monday, Wednesday and Friday, 9:30 am–2:30 pm. No real appointments or practitioner availability are represented.',
  },
  {
    slug: 'elise-morgan',
    name: 'Dr. Elise Morgan',
    imageUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Fictional demonstration portrait for Dr. Elise Morgan',
    qualification: 'Dental studies (fictional sample)',
    specialization: 'Pediatric dentistry (fictional sample)',
    introduction: 'A fictional sample bio about helping younger patients feel welcome and heard.',
    biography: 'This fictional sample profile describes Dr. Morgan as taking a gentle, age-aware approach to conversations with children and their families. The biography is demonstration content and does not describe a real practitioner.',
    clinicalInterests: ['Child-friendly dental visits', 'Family oral-health conversations', 'Building comfortable routines'],
    consultationInfo: 'Illustrative schedule only: Monday–Thursday, 8:30 am–2:00 pm. No real appointments or practitioner availability are represented.',
  },
  {
    slug: 'noah-williams',
    name: 'Dr. Noah Williams',
    imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Fictional demonstration portrait for Dr. Noah Williams',
    qualification: 'Dental degree (fictional sample)',
    specialization: 'Orthodontics (fictional sample)',
    introduction: 'A fictional sample bio focused on clear explanations and considered planning.',
    biography: 'In this fictional profile, Dr. Williams enjoys helping patients understand alignment options and what an assessment may involve. His sample biography highlights clear explanations and time for questions.',
    clinicalInterests: ['Orthodontic options discussions', 'Bite and alignment education', 'Collaborative care planning'],
    consultationInfo: 'Illustrative schedule only: Tuesday–Saturday, 9:00 am–1:00 pm. No real appointments or practitioner availability are represented.',
  },
  {
    slug: 'aisha-rahman',
    name: 'Dr. Aisha Rahman',
    imageUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Fictional demonstration portrait for Dr. Aisha Rahman',
    qualification: 'Advanced dental education (fictional sample)',
    specialization: 'Gum care (fictional sample)',
    introduction: 'A fictional sample bio about taking time to listen and talk through care options.',
    biography: 'This fictional demonstration bio presents Dr. Rahman as attentive to patients’ questions about gum health and daily care. The sample narrative focuses on listening and discussing information in a supportive way.',
    clinicalInterests: ['Gum-health education', 'Preventive oral care', 'Patient questions and guidance'],
    consultationInfo: 'Illustrative schedule only: Monday–Friday, 10:00 am–3:00 pm. No real appointments or practitioner availability are represented.',
  },
];
