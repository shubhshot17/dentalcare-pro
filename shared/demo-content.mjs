/**
 * DentalCare Pro — demonstration content (single source of truth).
 *
 * This module is plain ES module JavaScript with no dependencies, a JSDoc
 * type surface, and valid JSON literals. It is imported directly by:
 *
 *   - the frontend (`frontend/src/data/*.ts`) for the public site, and
 *   - the backend (`backend/src/seeds/*`) for database seeding,
 *
 * so the doctors, services, and clinic details are authored once instead of
 * being duplicated between the two applications.
 *
 * Everything here is fictional demonstration data. No real people, contact
 * details, or clinical claims are represented; sample records are explicitly
 * labelled as demonstration data in their content.
 */

/** Prefix used to identify demonstration records stored in the database. */
export const DEMO_DATA_REFERENCE_PREFIX = "DEMO-";

/** Label embedded in the name/notes of sample records that have no reference field. */
export const DEMO_RECORD_LABEL = "Sample demo";

/**
 * Name of the Lucide icon used for each service. The service records store the
 * icon as a string (instead of a component reference) so the same data is
 * serialisable and safe to store in the database.
 *
 * @typedef {'Activity'|'Baby'|'Braces'|'CirclePlus'|'HeartPulse'|'Layers'|'ShieldCheck'|'Siren'|'Sparkles'|'Sun'} DemoServiceIconName
 */

/**
 * @typedef {{
 *   slug: string,
 *   name: string,
 *   imageUrl: string,
 *   imageAlt: string,
 *   qualification: string,
 *   specialization: string,
 *   introduction: string,
 *   biography: string,
 *   clinicalInterests: string[],
 *   consultationInfo: string,
 * }} DemoDoctor
 */

/**
 * @typedef {{
 *   days: string,
 *   hours: string,
 * }} DemoOpeningHoursEntry
 */

/**
 * @typedef {{
 *   phone: string,
 *   email: string,
 *   address: string,
 *   openingHours: DemoOpeningHoursEntry[],
 * }} DemoClinicDetails
 */

const clinicImage = (photoId) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1400&q=85`;

/** @type {DemoDoctor[]} */
export const demoDoctors = [
  {
    slug: "maya-chen",
    name: "Dr. Maya Chen",
    imageUrl:
      "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=900&q=85",
    imageAlt:
      "Demonstration portrait for fictional doctor profile Dr. Maya Chen",
    qualification: "Dental degree (fictional sample)",
    specialization: "Family & preventive dentistry (fictional sample)",
    introduction:
      "A fictional sample bio centered on thoughtful conversations and preventive care.",
    biography:
      "In this fictional profile, Dr. Chen enjoys helping patients feel comfortable asking questions and learning about everyday oral health. Her sample approach centers on listening first and sharing information in clear, approachable language.",
    clinicalInterests: [
      "Preventive care conversations",
      "Family dental visits",
      "Patient education",
    ],
    consultationInfo:
      "Illustrative schedule only: Monday–Thursday, 9:00 am–3:00 pm. No real appointments or practitioner availability are represented.",
  },
  {
    slug: "julian-patel",
    name: "Dr. Julian Patel",
    imageUrl:
      "https://images.pexels.com/photos/8460157/pexels-photo-8460157.jpeg?auto=compress&cs=tinysrgb&w=900",
    imageAlt:
      "Demonstration portrait for fictional doctor profile Dr. Julian Patel",
    qualification: "Postgraduate dental study (fictional sample)",
    specialization: "Restorative dentistry (fictional sample)",
    introduction:
      "A fictional sample bio about making treatment options easier to understand.",
    biography:
      "This fictional demonstration bio describes Dr. Patel as someone who takes time to explain restorative options and answer questions. The sample profile reflects a calm, collaborative style of patient communication.",
    clinicalInterests: [
      "Restorative care discussions",
      "Treatment planning conversations",
      "Clear patient guidance",
    ],
    consultationInfo:
      "Illustrative schedule only: Tuesday–Friday, 10:00 am–4:00 pm. No real appointments or practitioner availability are represented.",
  },
  {
    slug: "sofia-alvarez",
    name: "Dr. Sofia Alvarez",
    imageUrl:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=900&q=85",
    imageAlt:
      "Demonstration portrait for fictional doctor profile Dr. Sofia Alvarez",
    qualification: "Clinical dental training (fictional sample)",
    specialization: "Cosmetic dentistry (fictional sample)",
    introduction:
      "A fictional sample bio focused on attentive care shaped around each person.",
    biography:
      "In this fictional profile, Dr. Alvarez is interested in learning what matters most to each patient before discussing smile-care options. Her sample biography emphasizes thoughtful listening and realistic, individualized conversations.",
    clinicalInterests: [
      "Cosmetic care discussions",
      "Smile goals and preferences",
      "Patient-centered planning",
    ],
    consultationInfo:
      "Illustrative schedule only: Monday, Wednesday and Friday, 9:30 am–2:30 pm. No real appointments or practitioner availability are represented.",
  },
  {
    slug: "elise-morgan",
    name: "Dr. Elise Morgan",
    imageUrl:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Fictional demonstration portrait for Dr. Elise Morgan",
    qualification: "Dental studies (fictional sample)",
    specialization: "Pediatric dentistry (fictional sample)",
    introduction:
      "A fictional sample bio about helping younger patients feel welcome and heard.",
    biography:
      "This fictional sample profile describes Dr. Morgan as taking a gentle, age-aware approach to conversations with children and their families. The biography is demonstration content and does not describe a real practitioner.",
    clinicalInterests: [
      "Child-friendly dental visits",
      "Family oral-health conversations",
      "Building comfortable routines",
    ],
    consultationInfo:
      "Illustrative schedule only: Monday–Thursday, 8:30 am–2:00 pm. No real appointments or practitioner availability are represented.",
  },
  {
    slug: "noah-williams",
    name: "Dr. Noah Williams",
    imageUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Fictional demonstration portrait for Dr. Noah Williams",
    qualification: "Dental degree (fictional sample)",
    specialization: "Orthodontics (fictional sample)",
    introduction:
      "A fictional sample bio focused on clear explanations and considered planning.",
    biography:
      "In this fictional profile, Dr. Williams enjoys helping patients understand alignment options and what an assessment may involve. His sample biography highlights clear explanations and time for questions.",
    clinicalInterests: [
      "Orthodontic options discussions",
      "Bite and alignment education",
      "Collaborative care planning",
    ],
    consultationInfo:
      "Illustrative schedule only: Tuesday–Saturday, 9:00 am–1:00 pm. No real appointments or practitioner availability are represented.",
  },
  {
    slug: "aisha-rahman",
    name: "Dr. Aisha Rahman",
    imageUrl:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Fictional demonstration portrait for Dr. Aisha Rahman",
    qualification: "Advanced dental education (fictional sample)",
    specialization: "Gum care (fictional sample)",
    introduction:
      "A fictional sample bio about taking time to listen and talk through care options.",
    biography:
      "This fictional demonstration bio presents Dr. Rahman as attentive to patients’ questions about gum health and daily care. The sample narrative focuses on listening and discussing information in a supportive way.",
    clinicalInterests: [
      "Gum-health education",
      "Preventive oral care",
      "Patient questions and guidance",
    ],
    consultationInfo:
      "Illustrative schedule only: Monday–Friday, 10:00 am–3:00 pm. No real appointments or practitioner availability are represented.",
  },
];

/** @type {Array<{slug: string, title: string, category: string, description: string, icon: DemoServiceIconName, heroImage: string, heroImageAlt: string, introduction: string, whatToExpect: string, whenToConsider: string, process: Array<{title: string, description: string}>, faqs: Array<{question: string, answer: string}>, relatedSlugs: string[]}>} */
export const demoServices = [
  {
    slug: "general-dentistry",
    title: "General Dentistry",
    category: "EVERYDAY CARE",
    description:
      "Routine exams, cleanings and preventive care, with time to talk through your questions.",
    icon: "ShieldCheck",
    heroImage: clinicImage("photo-1606811971618-4486d14f3f99"),
    heroImageAlt:
      "Dental professional talking with a patient during a routine visit",
    introduction:
      "General dental visits are a chance to check in on your oral health, ask questions and talk about everyday care. The right schedule and recommendations can vary from person to person.",
    whatToExpect:
      "A visit may include a conversation about your health and concerns, an examination of your teeth and gums, and a cleaning when appropriate. Your dentist can explain any findings and discuss whether further assessment may be useful.",
    whenToConsider:
      "Consider arranging a check-up if you are due for a visit, have a change you would like checked, or want guidance on caring for your teeth and gums. A dental professional can suggest an interval that suits your circumstances.",
    process: [
      {
        title: "Talk it through",
        description:
          "Share your questions, health history and what you would like help with.",
      },
      {
        title: "Have an assessment",
        description:
          "Your dental professional checks your teeth and gums and explains what they observe.",
      },
      {
        title: "Plan next steps together",
        description:
          "Discuss preventive care, cleaning or any follow-up that may be appropriate.",
      },
    ],
    faqs: [
      {
        question: "How often should I have a check-up?",
        answer:
          "There is no single schedule that suits everyone. Your dental professional can recommend a review interval based on your oral health and individual needs.",
      },
      {
        question: "Will every visit include X-rays?",
        answer:
          "Not necessarily. Imaging is considered based on your history and clinical assessment, and your dental team can explain why it may or may not be recommended.",
      },
    ],
    relatedSlugs: ["gum-care", "pediatric-dentistry", "emergency-dental-care"],
  },
  {
    slug: "cosmetic-dentistry",
    title: "Cosmetic Dentistry",
    category: "SMILE OPTIONS",
    description:
      "Explore ways to refresh your smile and discuss options that fit your preferences.",
    icon: "Sparkles",
    heroImage: clinicImage("photo-1606811841689-23dfddce3e95"),
    heroImageAlt:
      "Patient and dental professional discussing smile care options",
    introduction:
      "Cosmetic dentistry covers a range of options that may change the appearance of teeth or a smile. A conversation can help you understand what is available and what may fit your priorities.",
    whatToExpect:
      "Depending on your goals and oral health, a dentist may discuss options such as whitening, tooth-colored bonding or other restorative approaches. Each option has different considerations, and not every treatment is suitable for every person.",
    whenToConsider:
      "You may wish to ask about cosmetic options if you have a particular concern about the appearance of your teeth. A dental assessment helps put those preferences in context with tooth and gum health.",
    process: [
      {
        title: "Share your priorities",
        description:
          "Talk about what you would like to explore and any questions you have.",
      },
      {
        title: "Review suitable options",
        description:
          "Your dentist assesses your oral health and explains relevant approaches and trade-offs.",
      },
      {
        title: "Choose a plan together",
        description:
          "Take time to consider the information before deciding whether to proceed.",
      },
    ],
    faqs: [
      {
        question: "Which cosmetic option is right for me?",
        answer:
          "That depends on your goals, dental health and the specific concern. A dentist can describe possible choices and their limitations after an assessment.",
      },
      {
        question: "Can cosmetic care be discussed at a check-up?",
        answer:
          "Yes. You can raise your questions at a regular visit and your dental team can help you understand whether a separate consultation may be useful.",
      },
    ],
    relatedSlugs: [
      "teeth-whitening",
      "dental-crowns-and-bridges",
      "general-dentistry",
    ],
  },
  {
    slug: "dental-implants",
    title: "Dental Implants",
    category: "TOOTH REPLACEMENT",
    description:
      "Learn about implant-supported tooth replacement and the considerations involved.",
    icon: "CirclePlus",
    heroImage: clinicImage("photo-1629909613654-28e377c37b09"),
    heroImageAlt:
      "Modern dental treatment room where tooth replacement options can be discussed",
    introduction:
      "Dental implants are one approach to replacing a missing tooth or supporting a dental restoration. Whether they are an option depends on an individual assessment and treatment discussion.",
    whatToExpect:
      "Care can involve planning, placement of an implant by an appropriately qualified dental professional, a healing period and fitting a restoration. The sequence and timing vary, and alternatives may also be discussed.",
    whenToConsider:
      "If you are missing a tooth or expect to lose one, you can ask a dentist about replacement choices. They can review your oral health, relevant medical history and preferences before discussing suitability.",
    process: [
      {
        title: "Assessment and planning",
        description:
          "Discuss your goals and have your mouth and relevant health information assessed.",
      },
      {
        title: "Review options and timing",
        description:
          "Your clinician explains possible approaches, stages, limitations and alternatives.",
      },
      {
        title: "Follow an individual care plan",
        description:
          "If you choose to proceed, the care team will explain each stage and follow-up.",
      },
    ],
    faqs: [
      {
        question: "Are implants suitable for everyone?",
        answer:
          "No single tooth-replacement option is right for everyone. Suitability depends on factors a dental professional needs to assess with you.",
      },
      {
        question: "Are there alternatives to implants?",
        answer:
          "Depending on your situation, other options may include a bridge or a removable partial denture. Your dentist can explain the differences for your needs.",
      },
    ],
    relatedSlugs: [
      "dental-crowns-and-bridges",
      "general-dentistry",
      "gum-care",
    ],
  },
  {
    slug: "root-canal-treatment",
    title: "Root Canal Treatment",
    category: "RESTORATIVE CARE",
    description:
      "Understand care for the inside of a tooth and what your visit may involve.",
    icon: "Activity",
    heroImage: clinicImage("photo-1609840114035-3c981b782dfe"),
    heroImageAlt:
      "Dental instruments prepared for a conversation about restorative care",
    introduction:
      "Root canal treatment is a way of treating the soft tissue inside a tooth when it is affected by damage or disease. A dentist can assess the tooth and explain whether this or another option may be appropriate.",
    whatToExpect:
      "The treatment involves accessing and cleaning the inside of the tooth, then sealing it. A restoration may be discussed to help protect the tooth. The exact approach depends on the tooth and your clinical assessment.",
    whenToConsider:
      "A dentist may discuss this treatment when the inside of a tooth is affected, for example following deep decay or an injury. Tooth discomfort can have different causes, so an examination is needed to understand what is happening.",
    process: [
      {
        title: "Examination and discussion",
        description:
          "Your dentist assesses the tooth and explains what they find and what options may be considered.",
      },
      {
        title: "Treatment planning",
        description:
          "If root canal care is discussed, your clinician outlines the steps, alternatives and restoration needs.",
      },
      {
        title: "Care and follow-up",
        description:
          "The tooth is treated and sealed, with follow-up or a protective restoration discussed as appropriate.",
      },
    ],
    faqs: [
      {
        question: "Will I need a dental assessment first?",
        answer:
          "Yes. An examination helps identify the cause of the concern and whether root canal treatment or another approach should be discussed.",
      },
      {
        question: "Will the tooth need a restoration afterward?",
        answer:
          "That can depend on the tooth and how much of it is affected. Your dentist can explain whether a filling, crown or other restoration may be considered.",
      },
    ],
    relatedSlugs: [
      "dental-crowns-and-bridges",
      "general-dentistry",
      "emergency-dental-care",
    ],
  },
  {
    slug: "orthodontics",
    title: "Orthodontics",
    category: "ALIGNMENT OPTIONS",
    description:
      "Talk through teeth-straightening approaches and what may suit your smile.",
    icon: "Braces",
    heroImage: clinicImage("photo-1606811841689-23dfddce3e95"),
    heroImageAlt: "Dental team member reviewing a patient care plan",
    introduction:
      "Orthodontic care focuses on the position of teeth and how they meet. An assessment can help clarify whether treatment is worth exploring and which approaches may be relevant.",
    whatToExpect:
      "Options may include fixed braces or removable aligners, depending on the individual case. Treatment planning includes an assessment, a discussion of expected steps and regular reviews if you decide to proceed.",
    whenToConsider:
      "You may want to ask about orthodontics if you have concerns about the alignment of your teeth or bite. A dental professional can assess your needs and explain whether specialist input may be helpful.",
    process: [
      {
        title: "Discuss your goals",
        description:
          "Talk about what you have noticed and what you hope to understand.",
      },
      {
        title: "Assessment and options",
        description:
          "A clinician reviews your teeth and bite, then discusses possible approaches and considerations.",
      },
      {
        title: "Review and follow-up",
        description:
          "If you choose treatment, your team explains the plan and how progress will be reviewed.",
      },
    ],
    faqs: [
      {
        question: "Are there different types of orthodontic treatment?",
        answer:
          "Yes. Fixed braces and removable aligners are examples, but availability and suitability depend on an individual assessment.",
      },
      {
        question: "How long does orthodontic treatment take?",
        answer:
          "Timing varies with the treatment plan and individual factors. Your clinician can discuss a personalized estimate after an assessment.",
      },
    ],
    relatedSlugs: [
      "general-dentistry",
      "cosmetic-dentistry",
      "teeth-whitening",
    ],
  },
  {
    slug: "teeth-whitening",
    title: "Teeth Whitening",
    category: "COSMETIC CARE",
    description:
      "Ask about professional whitening options and whether they may be right for you.",
    icon: "Sun",
    heroImage: clinicImage("photo-1606811971618-4486d14f3f99"),
    heroImageAlt: "Dental professional discussing options with a patient",
    introduction:
      "Teeth whitening is a cosmetic option some people explore when they want to change the shade of their natural teeth. A dental professional can explain available options and relevant considerations.",
    whatToExpect:
      "Before whitening is considered, a dentist may check your teeth and gums and discuss the cause of discoloration. Whitening products and approaches differ, and existing restorations may not change shade in the same way as natural teeth.",
    whenToConsider:
      "If you are interested in changing tooth shade, ask a dental professional before starting a whitening approach. They can help identify whether an underlying issue should be addressed first and discuss what may be suitable.",
    process: [
      {
        title: "Discuss your question",
        description:
          "Share what you would like to change and whether you have tried any products before.",
      },
      {
        title: "Check oral health",
        description:
          "A dental professional assesses your teeth and gums and explains relevant considerations.",
      },
      {
        title: "Review appropriate options",
        description:
          "If whitening is suitable, discuss the available approach and how to use it as directed.",
      },
    ],
    faqs: [
      {
        question: "Can whitening change the shade of fillings or crowns?",
        answer:
          "Whitening products generally affect natural tooth structure differently from restorations. Ask your dentist how this may apply to your teeth.",
      },
      {
        question: "Should I have my teeth checked first?",
        answer:
          "It is sensible to discuss whitening with a dental professional first, particularly if you have tooth sensitivity, gum concerns or existing dental work.",
      },
    ],
    relatedSlugs: [
      "cosmetic-dentistry",
      "general-dentistry",
      "dental-crowns-and-bridges",
    ],
  },
  {
    slug: "dental-crowns-and-bridges",
    title: "Dental Crowns and Bridges",
    category: "RESTORATIVE OPTIONS",
    description:
      "Explore crowns and bridges as options for restoring or replacing teeth.",
    icon: "Layers",
    heroImage: clinicImage("photo-1588776814546-1ffcf47267a5"),
    heroImageAlt:
      "Dental professional discussing restorative care with a patient",
    introduction:
      "Crowns and bridges are fixed restorations that may be discussed to restore a tooth or replace one or more missing teeth. A dentist can explain whether either option is relevant to your situation.",
    whatToExpect:
      "A crown covers a tooth, while a bridge uses neighboring teeth or other supports to replace a gap. Planning can include assessing the teeth, discussing materials and taking records needed to make the restoration.",
    whenToConsider:
      "A dentist may discuss a crown when a tooth needs more coverage than a filling can provide, or a bridge as one possible way to replace a missing tooth. Recommendations depend on an examination and individual factors.",
    process: [
      {
        title: "Assessment",
        description:
          "Your dentist examines the area and discusses your goals and relevant options.",
      },
      {
        title: "Plan and prepare",
        description:
          "If a restoration is chosen, the tooth or supporting area is prepared and records are taken.",
      },
      {
        title: "Fit and review",
        description:
          "The restoration is fitted and checked, with advice on care and review.",
      },
    ],
    faqs: [
      {
        question: "What is the difference between a crown and a bridge?",
        answer:
          "A crown covers a tooth; a bridge can replace a gap using support from neighboring teeth or another design. A dentist can explain which options are appropriate.",
      },
      {
        question: "Are there alternatives to a bridge?",
        answer:
          "Depending on the situation, an implant-supported restoration or removable denture may also be discussed. Your dentist can compare relevant options.",
      },
    ],
    relatedSlugs: [
      "dental-implants",
      "root-canal-treatment",
      "general-dentistry",
    ],
  },
  {
    slug: "pediatric-dentistry",
    title: "Pediatric Dentistry",
    category: "CARE FOR FAMILIES",
    description:
      "A welcoming space for children to get comfortable with dental visits and care.",
    icon: "Baby",
    heroImage: clinicImage("photo-1606811841689-23dfddce3e95"),
    heroImageAlt: "Dental professional helping a young patient feel at ease",
    introduction:
      "Children’s dental visits can help families talk about growing teeth, daily routines and questions as they arise. The dental team can adapt explanations and care to a child’s age and needs.",
    whatToExpect:
      "A visit may include a conversation with a parent or guardian, an age-appropriate examination and guidance on caring for a child’s teeth. The team can explain each step and make room for questions.",
    whenToConsider:
      "Families can ask a dental professional when to arrange a child’s first visit and how often to return. You can also book if you have a concern about a child’s teeth, gums or dental development.",
    process: [
      {
        title: "Get to know the child",
        description:
          "The team talks with the child and parent or guardian about questions and comfort needs.",
      },
      {
        title: "Explain and assess",
        description:
          "The dental professional explains what they are doing and checks the child’s teeth as appropriate.",
      },
      {
        title: "Share practical guidance",
        description:
          "Discuss home care and any next steps in a way that suits the family.",
      },
    ],
    faqs: [
      {
        question: "Can a parent or guardian stay with the child?",
        answer:
          "The team can talk through what helps your child feel comfortable and explain the clinic’s arrangements for visits.",
      },
      {
        question: "What if my child feels nervous?",
        answer:
          "Let the dental team know beforehand. They can explain the visit in simple steps and discuss ways to support your child.",
      },
    ],
    relatedSlugs: ["general-dentistry", "orthodontics", "gum-care"],
  },
  {
    slug: "gum-care",
    title: "Gum Care",
    category: "ORAL HEALTH",
    description:
      "Learn about gum health, routine assessments and ways to care for your gums.",
    icon: "HeartPulse",
    heroImage: clinicImage("photo-1609840114035-3c981b782dfe"),
    heroImageAlt: "Dental professional preparing for an oral health assessment",
    introduction:
      "Gums are part of your oral health, and changes such as tenderness or bleeding are worth discussing with a dental professional. They can assess your gums and explain care options.",
    whatToExpect:
      "An assessment may include looking at the gums and discussing your daily cleaning routine and health history. Any recommended cleaning or follow-up depends on what the clinician finds.",
    whenToConsider:
      "Consider booking a check if you have noticed a change in your gums, have questions about cleaning between teeth, or want to discuss gum health at a routine visit.",
    process: [
      {
        title: "Talk about what you have noticed",
        description:
          "Share any changes, questions and details of your usual oral care routine.",
      },
      {
        title: "Have your gums assessed",
        description:
          "A dental professional checks your gums and explains their observations.",
      },
      {
        title: "Discuss a care approach",
        description:
          "Review home-care guidance and any cleaning or follow-up that may be appropriate.",
      },
    ],
    faqs: [
      {
        question: "Should I mention bleeding gums?",
        answer:
          "Yes. Tell your dental professional about bleeding or other changes so they can assess what may be contributing.",
      },
      {
        question: "Can a hygienist help with gum care?",
        answer:
          "A dental hygienist may provide cleaning and oral-care guidance as part of a plan recommended by your dental team.",
      },
    ],
    relatedSlugs: [
      "general-dentistry",
      "pediatric-dentistry",
      "emergency-dental-care",
    ],
  },
  {
    slug: "emergency-dental-care",
    title: "Emergency Dental Care",
    category: "TIMELY SUPPORT",
    description:
      "For sudden dental concerns, contact us to discuss the next available step.",
    icon: "Siren",
    heroImage: clinicImage("photo-1606811971618-4486d14f3f99"),
    heroImageAlt:
      "Dental professional ready to discuss a patient’s urgent dental concern",
    introduction:
      "Sudden dental problems can be worrying. Contact a dental clinic as soon as you can to describe what has happened and ask about an appropriate next step.",
    whatToExpect:
      "The clinic may ask about your symptoms and arrange an assessment based on availability and the information you share. The clinician will examine the concern and explain possible care options.",
    whenToConsider:
      "Get in touch promptly about a sudden tooth injury, swelling, persistent discomfort or another urgent dental concern. If you have difficulty breathing or swallowing, heavy bleeding, or a serious facial injury, seek emergency medical help now.",
    process: [
      {
        title: "Contact the clinic",
        description:
          "Explain what happened, when it began and any changes you have noticed.",
      },
      {
        title: "Arrange an assessment",
        description:
          "The team will advise about availability and the next step based on your situation.",
      },
      {
        title: "Review care options",
        description:
          "A clinician assesses the concern and discusses appropriate options and follow-up.",
      },
    ],
    faqs: [
      {
        question: "What should I do if I have a sudden dental concern?",
        answer:
          "Contact a dental clinic promptly and describe what is happening. They can advise on an appropriate next step based on the information you provide.",
      },
      {
        question: "When should I seek emergency medical help?",
        answer:
          "Difficulty breathing or swallowing, heavy bleeding, or a serious facial injury needs emergency medical attention rather than waiting for a dental appointment.",
      },
    ],
    relatedSlugs: ["general-dentistry", "root-canal-treatment", "gum-care"],
  },
];

/** @type {DemoClinicDetails} */
export const demoClinicDetails = {
  phone: "+1 (555) 010-0140",
  email: "hello@example.com",
  address: "123 Example Avenue, Sample City, ST 00000",
  openingHours: [
    { days: "Monday – Friday", hours: "9:00 am – 5:00 pm" },
    { days: "Saturday", hours: "9:00 am – 1:00 pm" },
    { days: "Sunday", hours: "Closed" },
  ],
};
