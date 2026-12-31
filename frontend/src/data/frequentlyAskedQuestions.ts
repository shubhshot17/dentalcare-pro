export interface FrequentlyAskedQuestion {
  id: string;
  question: string;
  answer: string;
  link?: {
    label: string;
    to: string;
  };
}

export const frequentlyAskedQuestions: FrequentlyAskedQuestion[] = [
  {
    id: 'book-appointment',
    question: 'How can I book an appointment?',
    answer: 'Send an appointment request with your preferred service, dentist, date, and time. The clinic needs to confirm availability; sending a request does not reserve a time.',
    link: { label: 'Request an appointment', to: '/appointments' },
  },
  {
    id: 'first-visit',
    question: 'What should I bring to my first visit?',
    answer: 'You may want to bring photo identification, insurance or payment information if applicable, a list of current medicines and allergies, and any relevant dental records you have. Check with your clinic beforehand for its specific requirements.',
  },
  {
    id: 'reschedule',
    question: 'How can I reschedule an appointment?',
    answer: 'Contact the clinic as soon as you can and share your name and current appointment details. Rescheduling and cancellation policies vary, so ask the clinic what applies to your visit.',
    link: { label: 'Contact the clinic', to: '/contact' },
  },
  {
    id: 'available-services',
    question: 'Which dental services are available?',
    answer: 'The demonstration service list includes general, cosmetic, restorative, orthodontic, pediatric, and gum-care options. A dental professional can discuss which services may be relevant to your needs.',
    link: { label: 'Explore services', to: '/services' },
  },
  {
    id: 'contact-clinic',
    question: 'How can I contact the clinic?',
    answer: 'Use the phone, email, or enquiry form shown on the contact page. The details currently displayed are fictional demonstration information, not live clinic contact details.',
    link: { label: 'View contact details', to: '/contact' },
  },
  {
    id: 'dental-emergency',
    question: 'What should I do if I have a dental emergency?',
    answer: 'For urgent dental concerns, contact a local dental professional or urgent care service promptly rather than using an online form. If you have difficulty breathing or swallowing, uncontrolled bleeding, or a serious facial injury, contact local emergency services immediately.',
  },
  {
    id: 'treatment-costs',
    question: 'How can I learn about treatment costs?',
    answer: 'Costs depend on the care discussed and your individual circumstances. Ask the clinic for an estimate after an assessment, and confirm any insurance coverage, payment options, or out-of-pocket costs before proceeding. No specific price can be guaranteed here.',
  },
  {
    id: 'request-dentist',
    question: 'Can I request a particular dentist?',
    answer: 'You can share a dentist preference when you send an appointment request. The clinic can let you know whether that person is available; requests are subject to scheduling and are not guaranteed.',
    link: { label: 'Meet the demonstration team', to: '/doctors' },
  },
];
