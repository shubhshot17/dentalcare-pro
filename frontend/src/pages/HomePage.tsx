import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarDays,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from 'lucide-react';
import { motion, useReducedMotion, type Variants } from 'motion/react';
import { Link } from 'react-router-dom';
import { StaggerGroup, StaggerItem } from '../components/motion/Stagger';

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
    </>
  );
}
