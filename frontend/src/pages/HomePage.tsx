import {
  ArrowRight,
  ArrowUpRight,
  Activity,
  BadgeCheck,
  Braces,
  Building2,
  CalendarDays,
  CirclePlus,
  HeartHandshake,
  MessageCircle,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  Sun,
  UsersRound,
} from 'lucide-react';
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type Variants,
} from 'motion/react';
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Reveal } from '../components/motion/Reveal';
import { StaggerGroup, StaggerItem } from '../components/motion/Stagger';
import { ClinicGallery } from '../components/ClinicGallery';
import { featuredDoctors } from '../data/featuredDoctors';
import { sampleTestimonials } from '../data/sampleTestimonials';

const clinicHighlights = [
  {
    icon: UsersRound,
    title: 'Experienced professionals',
    description: 'A thoughtful dental team that takes time to listen and explain your options.',
  },
  {
    icon: Building2,
    title: 'Modern facilities',
    description: 'A welcoming, well-equipped space designed to make every visit feel easier.',
  },
  {
    icon: HeartHandshake,
    title: 'Patient-focused care',
    description: 'Your comfort, questions and personal goals guide every step of your care.',
  },
  {
    icon: CalendarDays,
    title: 'Convenient appointments',
    description: 'Straightforward scheduling makes it easier to plan care around your routine.',
  },
];

const homeServices = [
  {
    icon: Stethoscope,
    title: 'General Dentistry',
    slug: 'general-dentistry',
    category: 'EVERYDAY CARE',
    description: 'Routine exams, cleanings and preventive care for your everyday oral health.',
  },
  {
    icon: Sparkles,
    title: 'Cosmetic Dentistry',
    slug: 'cosmetic-dentistry',
    category: 'SMILE ENHANCEMENTS',
    description: 'Explore thoughtful options to refresh your smile, with a plan made for you.',
  },
  {
    icon: CirclePlus,
    title: 'Dental Implants',
    slug: 'dental-implants',
    category: 'TOOTH REPLACEMENT',
    description: 'Learn about implant-supported tooth replacement and how treatment is planned.',
  },
  {
    icon: Activity,
    title: 'Root Canal Treatment',
    slug: 'root-canal-treatment',
    category: 'RESTORATIVE CARE',
    description: 'We will talk you through care for the inside of a tooth and what to expect.',
  },
  {
    icon: Braces,
    title: 'Orthodontics',
    slug: 'orthodontics',
    category: 'ALIGNMENT OPTIONS',
    description: 'Discover teeth-straightening options suited to your bite and preferences.',
  },
  {
    icon: Sun,
    title: 'Teeth Whitening',
    slug: 'teeth-whitening',
    category: 'COSMETIC CARE',
    description: 'Ask about professional whitening options and what may suit your smile.',
  },
];

const clinicValues = [
  {
    icon: HeartHandshake,
    title: 'Care, with compassion',
    description: 'A warm welcome and time to understand what matters to you.',
  },
  {
    icon: Building2,
    title: 'Modern by design',
    description: 'Thoughtfully equipped spaces support a considered care experience.',
  },
  {
    icon: MessageCircle,
    title: 'Clear, personal guidance',
    description: 'We explain your options and help you decide on a comfortable next step.',
  },
];

const clinicStats = [
  {
    icon: Stethoscope,
    title: 'Featured services',
    value: 6,
    description: 'Explore a range of care options on this page.',
  },
  {
    icon: HeartHandshake,
    title: 'Care approach',
    value: 3,
    description: 'Compassion, modern spaces and clear guidance.',
  },
  {
    icon: CalendarDays,
    title: 'Appointment availability',
    value: 'Ask us',
    description: 'Contact the clinic to discuss available times.',
  },
  {
    icon: MessageCircle,
    title: 'Patient support',
    value: 'Here to help',
    description: 'Friendly guidance to help you understand your options.',
  },
];

function CountUpValue({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.65 });
  const count = useMotionValue(0);
  const displayValue = useTransform(count, (current) => Math.round(current).toString());
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isInView) {
      return;
    }

    const controls = animate(count, value, {
      duration: shouldReduceMotion ? 0 : 1.2,
      ease: 'easeOut',
    });

    return () => controls.stop();
  }, [count, isInView, shouldReduceMotion, value]);

  return <motion.span ref={ref} aria-label={`${value} (illustrative)`}>{displayValue}</motion.span>;
}

const copyVariants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.12,
      staggerChildren: 0.13,
    },
  },
} satisfies Variants;

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
} satisfies Variants;

export default function HomePage() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <>
      <section className="home-hero-section">
        <div className="container home-hero">
          <motion.div
            className="home-hero-copy"
            variants={copyVariants}
            initial={shouldReduceMotion ? 'visible' : 'hidden'}
            animate="visible"
          >
            <motion.p className="home-trust-badge" variants={itemVariants}>
              <BadgeCheck size={16} aria-hidden="true" />
              A more thoughtful kind of dental care
            </motion.p>

            <motion.h1 variants={itemVariants}>
              A healthier smile <em>starts here.</em>
            </motion.h1>

            <motion.p className="home-hero-description" variants={itemVariants}>
              Expert care, a gentler touch, and a team that truly listens. Feel
              at ease at every visit—and leave ready to smile.
            </motion.p>

            <motion.div className="home-hero-actions" variants={itemVariants}>
              <Link className="button button--primary home-primary-cta" to="/appointments">
                Book an Appointment <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link className="button button--outline home-secondary-cta" to="/services">
                Explore Our Services
              </Link>
            </motion.div>

            <motion.div className="home-hero-note" variants={itemVariants}>
              <span className="home-note-icon"><Sparkles size={16} aria-hidden="true" /></span>
              <span>Personalized care. No judgment. Just better dentistry.</span>
            </motion.div>
          </motion.div>

          <motion.div
            className="home-hero-media"
            initial={shouldReduceMotion ? false : { opacity: 0, x: 24, scale: 0.985 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: shouldReduceMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.img
              className="home-hero-image"
              src="https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=1400&q=85"
              alt="A dentist explaining a treatment plan to a patient in a bright clinic"
              fetchPriority="high"
              whileHover={shouldReduceMotion ? undefined : { scale: 1.035 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            />

            <motion.aside
              className="home-care-card"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: shouldReduceMotion ? 0 : 0.75, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Our approach to care"
            >
              <span className="home-care-icon"><ShieldCheck size={21} aria-hidden="true" /></span>
              <span className="home-care-copy">
                <strong>Care that puts you first</strong>
                <small>Comfort comes standard, always.</small>
              </span>
            </motion.aside>
          </motion.div>
        </div>
      </section>

      <section className="home-highlights-section" aria-labelledby="home-highlights-title">
        <div className="container home-highlights">
          <div className="home-highlights-heading">
            <p className="eyebrow"><span className="eyebrow-dot" /> THE DENTALCARE DIFFERENCE</p>
            <h2 id="home-highlights-title">Good care goes beyond the chair.</h2>
            <p>
              From your first hello to your next visit, every detail is considered
              with you in mind.
            </p>
          </div>

          <StaggerGroup className="home-highlights-grid" amount={0.15}>
            {clinicHighlights.map(({ icon: Icon, title, description }) => (
              <StaggerItem className="home-highlight-card" key={title}>
                <span className="home-highlight-icon">
                  <Icon size={22} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section className="home-services-section" aria-labelledby="home-services-title">
        <div className="container home-services">
          <div className="home-services-heading">
            <p className="eyebrow"><span className="eyebrow-dot" /> OUR SERVICES</p>
            <h2 id="home-services-title">Care for every kind of smile.</h2>
            <p>
              From routine checkups to more focused treatments, explore your
              options with a team that puts your comfort first.
            </p>
          </div>

          <StaggerGroup className="home-services-grid" amount={0.12}>
            {homeServices.map(({ icon: Icon, title, slug, category, description }, index) => (
              <StaggerItem className="home-service-card" key={slug}>
                <div className="home-service-visual" aria-hidden="true">
                  <span className="home-service-category">{category}</span>
                  <Icon size={38} strokeWidth={1.45} />
                  <span className="home-service-number">{String(index + 1).padStart(2, '0')}</span>
                </div>
                <div className="home-service-copy">
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <Link className="home-service-link" to={`/services/${slug}`}>
                    Learn More <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <div className="home-services-action">
            <Link className="button button--outline" to="/services">
              View All Services <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="home-about-section" aria-labelledby="home-about-title">
        <div className="container home-about">
          <Reveal className="home-about-photo" animation="scale" amount={0.18}>
            <img
              src="https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=1400&q=85"
              alt="A dental professional reviewing imaging with a patient in a modern clinic"
              loading="lazy"
            />
            <div className="home-about-photo-note">
              <span className="home-about-photo-mark"><HeartHandshake size={18} aria-hidden="true" /></span>
              <span>Thoughtful care starts with listening.</span>
            </div>
          </Reveal>

          <StaggerGroup className="home-about-copy" amount={0.18}>
            <StaggerItem className="home-about-label">
              <p className="eyebrow"><span className="eyebrow-dot" /> ABOUT OUR CLINIC</p>
            </StaggerItem>
            <StaggerItem className="home-about-title">
              <h2 id="home-about-title">Dental care that sees the whole person.</h2>
            </StaggerItem>
            <StaggerItem className="home-about-description">
              <p>
                We pair professional dental services with a compassionate,
                patient-first approach. From our modern spaces to the way we
                explain every option, your comfort is part of the care.
              </p>
            </StaggerItem>

            {clinicValues.map(({ icon: Icon, title, description }) => (
              <StaggerItem className="home-about-value" key={title}>
                <span className="home-about-value-icon">
                  <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span>
                  <strong>{title}</strong>
                  <small>{description}</small>
                </span>
              </StaggerItem>
            ))}

            <StaggerItem className="home-about-action">
              <Link className="button button--primary" to="/about">
                Meet Our Clinic <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </StaggerItem>
          </StaggerGroup>
        </div>
      </section>

      <section className="home-doctors-section" aria-labelledby="home-doctors-title">
        <div className="container home-doctors">
          <div className="home-doctors-heading">
            <p className="eyebrow"><span className="eyebrow-dot" /> MEET THE TEAM</p>
            <h2 id="home-doctors-title">A little more about your care team.</h2>
            <p>
              Get to know the people behind our thoughtful, patient-first
              approach to dentistry.
            </p>
            <p className="home-doctors-disclaimer" role="note">
              Demonstration content only: all names, portraits, qualifications and
              biographies are fictional samples and do not represent licensed practitioners.
            </p>
          </div>

          <StaggerGroup className="home-doctors-grid" amount={0.12}>
            {featuredDoctors.map((doctor) => (
              <StaggerItem className="home-doctor-card" key={doctor.name}>
                <div className="home-doctor-portrait">
                  <img src={doctor.imageUrl} alt={doctor.imageAlt} loading="lazy" />
                  <span className="home-doctor-demo-tag">DEMO PROFILE</span>
                </div>
                <div className="home-doctor-copy">
                  <h3>{doctor.name}</h3>
                  <div className="home-doctor-detail">
                    <span>Sample qualification</span>
                    <strong>{doctor.qualification}</strong>
                  </div>
                  <div className="home-doctor-detail">
                    <span>Sample specialization</span>
                    <strong>{doctor.specialization}</strong>
                  </div>
                  <p>{doctor.introduction}</p>
                  <Link
                    className="home-doctor-link"
                    to="/doctors"
                    aria-label={`View profile for ${doctor.name} (demonstration profile)`}
                  >
                    View Profile <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <div className="home-doctors-action">
            <Link className="button button--primary" to="/doctors">
              View All Doctors <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="home-stats-section" aria-labelledby="home-stats-title">
        <div className="container home-stats">
          <div className="home-stats-heading">
            <p className="home-stats-eyebrow">A THOUGHTFUL APPROACH</p>
            <h2 id="home-stats-title">The details behind better care.</h2>
            <p>
              A few ways we make it easier to explore dental care with clarity
              and confidence.
            </p>
            <p className="home-stats-disclaimer" role="note">
              Illustrative demonstration values, not clinic performance metrics or live availability.
            </p>
          </div>

          <StaggerGroup className="home-stats-grid" amount={0.15}>
            {clinicStats.map(({ icon: Icon, title, value, description }) => (
              <StaggerItem className="home-stats-card" key={title}>
                <span className="home-stats-icon"><Icon size={20} strokeWidth={1.7} aria-hidden="true" /></span>
                <p className="home-stats-card-label">ILLUSTRATIVE VALUE</p>
                <strong className="home-stats-value">
                  {typeof value === 'number' ? <CountUpValue value={value} /> : value}
                </strong>
                <h3>{title}</h3>
                <p className="home-stats-description">{description}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section className="home-testimonials-section" aria-labelledby="home-testimonials-title">
        <div className="container home-testimonials">
          <div className="home-testimonials-heading">
            <p className="eyebrow"><span className="eyebrow-dot" /> A FEEL FOR OUR APPROACH</p>
            <h2 id="home-testimonials-title">Care is personal. It should feel that way.</h2>
            <p>
              These fictional examples show the kind of thoughtful experience
              we hope every patient can expect.
            </p>
            <p className="home-testimonials-disclaimer" role="note">
              Demonstration content only: these fictional quotes and star visuals are not genuine patient reviews or ratings.
            </p>
          </div>

          <StaggerGroup className="home-testimonials-grid" amount={0.12}>
            {sampleTestimonials.map(({ name, initials, quote }) => (
              <StaggerItem className="home-testimonial-card" key={name}>
                <div className="home-testimonial-top">
                  <span className="home-testimonial-quote-icon"><Quote size={25} aria-hidden="true" /></span>
                  <div className="home-testimonial-rating">
                    <span>ILLUSTRATIVE STARS</span>
                    <span
                      className="home-testimonial-stars"
                      role="img"
                      aria-label="Illustrative star visual only, not a genuine patient rating"
                    >
                      {Array.from({ length: 5 }, (_, index) => (
                        <Star key={index} size={13} fill="currentColor" aria-hidden="true" />
                      ))}
                    </span>
                  </div>
                </div>
                <span className="home-testimonial-demo-tag">FICTIONAL SAMPLE</span>
                <blockquote>“{quote}”</blockquote>
                <div className="home-testimonial-author">
                  <span className="home-testimonial-initials" aria-hidden="true">{initials}</span>
                  <span>
                    <strong>{name}</strong>
                    <small>Fictional sample name</small>
                  </span>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <ClinicGallery />

      <section className="home-appointment-section" aria-labelledby="home-appointment-title">
        <div className="container">
          <StaggerGroup className="home-appointment-panel" amount={0.25}>
            <StaggerItem className="home-appointment-copy">
              <p className="home-appointment-eyebrow">
                <CalendarDays size={15} strokeWidth={1.8} aria-hidden="true" />
                YOUR NEXT VISIT
              </p>
              <h2 id="home-appointment-title">Let’s make your next visit feel easier.</h2>
              <p className="home-appointment-description">
                Whether you’re due for a checkup or exploring your options,
                take the first step toward care that feels right for you.
              </p>
            </StaggerItem>

            <StaggerItem className="home-appointment-action">
              <Link className="button button--primary home-appointment-button" to="/appointments">
                Book Your Appointment <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <p>Thoughtful care starts with a conversation.</p>
            </StaggerItem>
          </StaggerGroup>
        </div>
      </section>
    </>
  );
}
