export type ClinicGalleryImage = {
  title: string;
  category: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
};

export const clinicGallery: ClinicGalleryImage[] = [
  {
    title: 'A welcoming first impression',
    category: 'OUR CLINIC',
    description: 'A bright, considered space to begin your visit.',
    imageUrl:
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=85',
    imageAlt: 'Bright, contemporary reception-style interior with glass walls',
  },
  {
    title: 'Thoughtful treatment spaces',
    category: 'TREATMENT ROOMS',
    description: 'Modern rooms designed with comfort in mind.',
    imageUrl:
      'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=1400&q=85',
    imageAlt: 'Dentist providing attentive care in a bright treatment room',
  },
  {
    title: 'Care starts with a conversation',
    category: 'CONSULTATIONS',
    description: 'Time to talk through questions and care options.',
    imageUrl:
      'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=1400&q=85',
    imageAlt: 'Dental professional reviewing information with a patient',
  },
  {
    title: 'Details for considered care',
    category: 'DENTAL EQUIPMENT',
    description: 'A closer look at the tools used during an examination.',
    imageUrl:
      'https://images.pexels.com/photos/3845653/pexels-photo-3845653.jpeg?auto=compress&cs=tinysrgb&w=1400',
    imageAlt: 'Dental examination mirror and instrument in use',
  },
];
