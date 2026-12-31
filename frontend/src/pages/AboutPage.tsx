import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  HeartHandshake,
  Lightbulb,
  MessageCircleHeart,
  ScanLine,
  Shield,
  Sparkles,
  UsersRound,
} from 'lucide-react';
import { motion, useReducedMotion, type Variants } from 'motion/react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { Reveal } from '../components/motion/Reveal';
import { StaggerGroup, StaggerItem } from '../components/motion/Stagger';

const values = [
  {
    icon: HeartHandshake,
    title: 'Kindness, always',
    description:
      'We meet every question with patience and every visit with the warmth we would want for our own families.',
  },
  {
    icon: MessageCircleHeart,
    title: 'Clarity over complexity',
    description:
      'We make space for conversation, explain your options in everyday language and respect your decisions.',
  },
  {
    icon: Shield,
    title: 'Thoughtful by nature',
    description:
      'We take a considered, personal approach so your care feels as individual as the smile you bring.',
  },
];

const technology = [
  {
    icon: ScanLine,
    title: 'Digital imaging',
    description: 'A clear view to support conversations about your care.',
  },
  {
    icon: Sparkles,
    title: 'Considered treatment rooms',
    description: 'Bright, calm spaces with comfort in mind.',
  },
  {
    icon: Lightbulb,
    title: 'Tools for clear conversations',
    description: 'Helpful visuals to make options easier to understand.',
  },
];

const heroVariants: Variants = {
  hidden: {},
  visible: {
    transition: { delayChildren: 0.1, staggerChildren: 0.12 },
  },
};

const heroItemVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function AboutPage() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="about-page">
      <section className="about-hero" aria-labelledby="about-title">
        <div className="container about-hero-inner">
          <div className="about-hero-copy">
            <Breadcrumbs
              className="about-breadcrumbs"
              items={[
                { label: 'Home', to: '/' },
                { label: 'About our clinic' },
              ]}
            />
            <motion.div
              variants={heroVariants}
              initial={shouldReduceMotion ? 'visible' : 'hidden'}
              animate="visible"
            >
              <motion.p className="eyebrow" variants={heroItemVariants}>
                <span className="eyebrow-dot" />
                A LITTLE ABOUT US
              </motion.p>
              <motion.h1 id="about-title" variants={heroItemVariants}>
                Care that feels <em>like you.</em>
              </motion.h1>
              <motion.p className="about-hero-description" variants={heroItemVariants}>
                Good dental care starts with feeling heard. We’re here to make
                every visit a little more comfortable, clear and personal.
              </motion.p>
              <motion.div className="about-hero-actions" variants={heroItemVariants}>
                <Link className="button button--primary" to="/appointments">
                  Make an appointment <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
                <a className="about-scroll-link" href="#our-story">
                  Get to know us <ArrowDown size={15} aria-hidden="true" />
                </a>
              </motion.div>
            </motion.div>
            <p className="about-demo-note">
              DentalCare Pro is a fictional clinic created for demonstration.
            </p>
          </div>
          <Reveal className="about-hero-visual" animation="scale" amount={0.2}>
            <img
              src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1400&q=85"
              alt="Bright, modern dental clinic interior with a treatment chair and equipment"
              fetchPriority="high"
            />
            <div className="about-hero-caption">
              <span className="about-caption-mark"><HeartHandshake size={18} aria-hidden="true" /></span>
              <span>
                <strong>A softer side of dentistry</strong>
                <small>Comfort is part of the experience.</small>
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="about-story-section" id="our-story" aria-labelledby="about-story-title">
        <div className="container about-story">
          <Reveal className="about-story-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> OUR STORY</p>
            <h2 id="about-story-title">A dental visit should feel like a conversation.</h2>
            <p>
              At DentalCare Pro, we believe feeling at ease matters just as much
              as knowing what comes next. That’s why we begin by listening —
              learning what brings you in, what you’re wondering about and what
              would help you feel comfortable.
            </p>
            <p>
              From a first check-up to exploring a treatment option, we make
              room for unhurried conversations and clear explanations. You’ll
              always be invited to ask questions and take the time you need.
            </p>
            <p className="about-inline-note">
              Our clinic story and services on this page are fictional
              demonstration content.
            </p>
          </Reveal>
          <Reveal className="about-story-aside" animation="fade">
            <span className="about-aside-icon"><UsersRound size={21} aria-hidden="true" /></span>
            <p>“A little more listening can make a big difference to how care feels.”</p>
            <span className="about-aside-rule" />
            <small>THE DENTALCARE PRO APPROACH</small>
          </Reveal>
        </div>
      </section>

      <section className="about-purpose-section" aria-label="Our mission and vision">
        <div className="container about-purpose">
          <Reveal className="about-purpose-heading">
            <p className="eyebrow"><span className="eyebrow-dot" /> WHAT GUIDES US</p>
            <h2>Care with a little more <em>care.</em></h2>
          </Reveal>
          <StaggerGroup className="about-purpose-grid" amount={0.18}>
            <StaggerItem className="about-purpose-card">
              <span className="about-purpose-number">01</span>
              <p className="about-card-label">OUR MISSION</p>
              <h3>Make thoughtful dentistry feel approachable.</h3>
              <p>
                To create a welcoming place where people can understand their
                options, feel respected and take their next step with confidence.
              </p>
            </StaggerItem>
            <StaggerItem className="about-purpose-card about-purpose-card--vision">
              <span className="about-purpose-number">02</span>
              <p className="about-card-label">OUR VISION</p>
              <h3>A brighter kind of care, for every visit.</h3>
              <p>
                To be a familiar, trusted part of our community — known for
                thoughtful conversations and a genuinely welcoming experience.
              </p>
            </StaggerItem>
          </StaggerGroup>
        </div>
      </section>

      <section className="about-values-section" aria-labelledby="about-values-title">
        <div className="container about-values">
          <Reveal className="about-section-heading">
            <p className="eyebrow"><span className="eyebrow-dot" /> THE WAY WE CARE</p>
            <h2 id="about-values-title">A few things we’ll never compromise on.</h2>
            <p>
              The small things — how we listen, explain and welcome you — shape
              the whole experience.
            </p>
          </Reveal>
          <StaggerGroup className="about-values-grid" amount={0.16}>
            {values.map(({ icon: Icon, title, description }, index) => (
              <StaggerItem className="about-value-card" key={title}>
                <span className="about-value-icon"><Icon size={22} strokeWidth={1.7} aria-hidden="true" /></span>
                <span className="about-value-number">{String(index + 1).padStart(2, '0')}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section className="about-facilities-section" aria-labelledby="about-facilities-title">
        <div className="container about-facilities">
          <Reveal className="about-facilities-image" animation="scale" amount={0.18}>
            <img
              src="https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=1400&q=85"
              alt="Dental professional talking with a patient in a contemporary clinic"
              loading="lazy"
            />
            <span className="about-image-label">A SPACE MADE FOR COMFORT</span>
          </Reveal>
          <div className="about-facilities-copy">
            <Reveal>
              <p className="eyebrow"><span className="eyebrow-dot" /> OUR SPACE & TOOLS</p>
              <h2 id="about-facilities-title">Modern touches. A more human feel.</h2>
              <p className="about-facilities-intro">
                Thoughtful spaces and useful technology can help make dental
                conversations clearer. We bring them together with the personal
                attention that makes you feel at home.
              </p>
            </Reveal>
            <StaggerGroup className="about-technology-list" amount={0.14}>
              {technology.map(({ icon: Icon, title, description }) => (
                <StaggerItem className="about-technology-item" key={title}>
                  <span className="about-technology-icon"><Icon size={19} strokeWidth={1.7} aria-hidden="true" /></span>
                  <span>
                    <strong>{title}</strong>
                    <small>{description}</small>
                  </span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </StaggerItem>
              ))}
            </StaggerGroup>
            <p className="about-inline-note">
              Illustrative facilities and technology only; equipment may vary
              by clinic.
            </p>
          </div>
        </div>
      </section>

      <section className="about-philosophy-section" aria-labelledby="about-philosophy-title">
        <div className="container about-philosophy">
          <Reveal className="about-philosophy-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> YOUR CARE, YOUR PACE</p>
            <h2 id="about-philosophy-title">You’re a person first. Always.</h2>
            <p>
              No two people arrive with the same questions or priorities. We
              make time to hear yours, walk through what we find and talk about
              possible next steps together — without rushing the conversation.
            </p>
            <p>
              You stay part of every decision. Our role is to offer thoughtful
              guidance, answer honestly and help you feel comfortable choosing
              what’s right for you.
            </p>
            <Link className="about-philosophy-link" to="/doctors">
              Meet our doctors <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </Reveal>
          <StaggerGroup className="about-care-points" amount={0.16}>
            <StaggerItem className="about-care-point">
              <span>01</span><strong>We listen before we recommend.</strong>
            </StaggerItem>
            <StaggerItem className="about-care-point">
              <span>02</span><strong>We make time for your questions.</strong>
            </StaggerItem>
            <StaggerItem className="about-care-point">
              <span>03</span><strong>We decide on next steps together.</strong>
            </StaggerItem>
          </StaggerGroup>
        </div>
      </section>

      <section className="about-cta-section" aria-label="Take the next step">
        <Reveal className="container about-cta">
          <div className="about-cta-mark"><HeartHandshake size={23} aria-hidden="true" /></div>
          <div className="about-cta-copy">
            <p className="eyebrow">WHEN YOU’RE READY</p>
            <h2>Let’s make your next visit feel different.</h2>
            <p>Meet the people behind our approach or find a time to talk with us.</p>
          </div>
          <div className="about-cta-actions">
            <Link className="button button--light" to="/doctors">
              Meet Our Doctors <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link className="about-cta-secondary" to="/appointments">
              Book an appointment <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
