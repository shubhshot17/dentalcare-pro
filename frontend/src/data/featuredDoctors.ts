export type FeaturedDoctor = {
  name: string;
  imageUrl: string;
  imageAlt: string;
  qualification: string;
  specialization: string;
  introduction: string;
};

export const featuredDoctors: FeaturedDoctor[] = [
  {
    name: 'Dr. Maya Chen',
    imageUrl: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Demonstration portrait for fictional doctor profile Dr. Maya Chen',
    qualification: 'Dental degree (fictional sample)',
    specialization: 'Family & preventive dentistry (sample)',
    introduction: 'A sample bio centered on thoughtful conversations and prevention-focused care.',
  },
  {
    name: 'Dr. Julian Patel',
    imageUrl: 'https://images.pexels.com/photos/8460157/pexels-photo-8460157.jpeg?auto=compress&cs=tinysrgb&w=900',
    imageAlt: 'Demonstration portrait for fictional doctor profile Dr. Julian Patel',
    qualification: 'Postgraduate dental study (fictional sample)',
    specialization: 'Restorative dentistry (sample)',
    introduction: 'A sample bio about making treatment options easier to understand.',
  },
  {
    name: 'Dr. Sofia Alvarez',
    imageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Demonstration portrait for fictional doctor profile Dr. Sofia Alvarez',
    qualification: 'Clinical dental training (fictional sample)',
    specialization: 'Cosmetic dentistry (sample)',
    introduction: 'A sample bio focused on attentive care shaped around each person.',
  },
];
