export type FeaturedDoctor = {
  slug: string;
  name: string;
  imageUrl: string;
  imageAlt: string;
  qualification: string;
  specialization: string;
  introduction: string;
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
  },
  {
    slug: 'julian-patel',
    name: 'Dr. Julian Patel',
    imageUrl: 'https://images.pexels.com/photos/8460157/pexels-photo-8460157.jpeg?auto=compress&cs=tinysrgb&w=900',
    imageAlt: 'Demonstration portrait for fictional doctor profile Dr. Julian Patel',
    qualification: 'Postgraduate dental study (fictional sample)',
    specialization: 'Restorative dentistry (fictional sample)',
    introduction: 'A fictional sample bio about making treatment options easier to understand.',
  },
  {
    slug: 'sofia-alvarez',
    name: 'Dr. Sofia Alvarez',
    imageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Demonstration portrait for fictional doctor profile Dr. Sofia Alvarez',
    qualification: 'Clinical dental training (fictional sample)',
    specialization: 'Cosmetic dentistry (fictional sample)',
    introduction: 'A fictional sample bio focused on attentive care shaped around each person.',
  },
  {
    slug: 'elise-morgan',
    name: 'Dr. Elise Morgan',
    imageUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Fictional demonstration portrait for Dr. Elise Morgan',
    qualification: 'Dental studies (fictional sample)',
    specialization: 'Pediatric dentistry (fictional sample)',
    introduction: 'A fictional sample bio about helping younger patients feel welcome and heard.',
  },
  {
    slug: 'noah-williams',
    name: 'Dr. Noah Williams',
    imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Fictional demonstration portrait for Dr. Noah Williams',
    qualification: 'Dental degree (fictional sample)',
    specialization: 'Orthodontics (fictional sample)',
    introduction: 'A fictional sample bio focused on clear explanations and considered planning.',
  },
  {
    slug: 'aisha-rahman',
    name: 'Dr. Aisha Rahman',
    imageUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Fictional demonstration portrait for Dr. Aisha Rahman',
    qualification: 'Advanced dental education (fictional sample)',
    specialization: 'Gum care (fictional sample)',
    introduction: 'A fictional sample bio about taking time to listen and talk through care options.',
  },
];
