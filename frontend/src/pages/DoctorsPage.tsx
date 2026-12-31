import { ArrowRight, ArrowUpRight, CalendarDays, UsersRound } from 'lucide-react';
import { motion, useReducedMotion, type Variants } from 'motion/react';
import { Link } from 'react-router-dom';
import { Reveal } from '../components/motion/Reveal';
import { StaggerGroup, StaggerItem } from '../components/motion/Stagger';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { featuredDoctors } from '../data/featuredDoctors';

const heroVariants: Variants = {
  hidden: {},
  visible: {
    transition: { delayChildren: 0.08, staggerChildren: 0.12 },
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

export default function DoctorsPage() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="doctors-page">
      <section className="doctors-hero" aria-labelledby="doctors-title">
        <div className="container doctors-hero-inner">
          <div className="doctors-hero-copy">
            <Breadcrumbs
              className="doctors-breadcrumbs"
              items={[
                { label: 'Home', to: '/' },
                { label: 'Our doctors' },
              ]}
            />
            <motion.div
              variants={heroVariants}
              initial={shouldReduceMotion ? 'visible' : 'hidden'}
              animate="visible"
            >
              <motion.p className="eyebrow" variants={heroItemVariants}>
                <span className="eyebrow-dot" />
                A TEAM THAT TAKES TIME
              </motion.p>
              <motion.h1 id="doctors-title" variants={heroItemVariants}>
                Good care starts with a <em>conversation.</em>
              </motion.h1>
              <motion.p className="doctors-hero-description" variants={heroItemVariants}>
                Get to know the people behind our thoughtful, patient-first
                approach to dentistry.
              </motion.p>
              <motion.div className="doctors-hero-actions" variants={heroItemVariants}>
                <Link className="button button--primary" to="/appointments">
                  Book an appointment <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
                <a className="doctors-scroll-link" href="#meet-the-team">
                  Meet the team <ArrowRight size={15} aria-hidden="true" />
                </a>
              </motion.div>
            </motion.div>
          </div>
          <Reveal className="doctors-hero-card" animation="scale">
            <span className="doctors-hero-card-icon"><UsersRound size={21} aria-hidden="true" /></span>
            <p className="doctors-hero-card-label">MEET THE PEOPLE</p>
            <p className="doctors-hero-card-title">A little more about the faces behind your care.</p>
            <span className="doctors-hero-card-count">06 <small>FICTIONAL DEMO PROFILES</small></span>
            <span className="doctors-hero-decoration" aria-hidden="true" />
          </Reveal>
        </div>
      </section>

      <section className="doctors-introduction" id="meet-the-team" aria-labelledby="doctors-intro-title">
        <div className="container doctors-intro-inner">
          <Reveal className="doctors-intro-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> OUR DENTAL TEAM</p>
            <h2 id="doctors-intro-title">A thoughtful team, with room for your questions.</h2>
            <p>
              The best care conversations feel personal. Our sample team
              profiles reflect a practice built around listening, clear
              explanations and helping patients feel at ease.
            </p>
          </Reveal>
          <Reveal className="doctors-demo-notice" animation="fade">
            <span>FICTIONAL DEMONSTRATION CONTENT</span>
            <p>
              All six names, portraits, biographies, qualifications and
              specializations on this page are fictional samples. They do not
              represent real practitioners or licensed professionals.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="doctors-directory-section" aria-labelledby="doctors-directory-title">
        <div className="container doctors-directory">
          <Reveal className="doctors-directory-heading">
            <p className="eyebrow"><span className="eyebrow-dot" /> FICTIONAL SAMPLE PROFILES</p>
            <h2 id="doctors-directory-title">Meet our doctors.</h2>
            <p>These demonstration profiles are here to introduce the care team experience.</p>
          </Reveal>

          <StaggerGroup className="doctors-grid" amount={0.1}>
            {featuredDoctors.map((doctor) => (
              <StaggerItem
                className="doctor-profile-card"
                id={`doctor-${doctor.slug}`}
                key={doctor.slug}
              >
                <div className="doctor-profile-portrait">
                  <img src={doctor.imageUrl} alt={doctor.imageAlt} loading="lazy" />
                  <span className="doctor-profile-demo-tag">FICTIONAL DEMO</span>
                </div>
                <div className="doctor-profile-copy">
                  <h3>{doctor.name}</h3>
                  <div className="doctor-profile-detail">
                    <span>Fictional sample qualification</span>
                    <strong>{doctor.qualification}</strong>
                  </div>
                  <div className="doctor-profile-detail">
                    <span>Fictional sample specialization</span>
                    <strong>{doctor.specialization}</strong>
                  </div>
                  <p>{doctor.introduction}</p>
                  <Link
                    className="doctor-profile-link"
                    to={`/doctors#doctor-${doctor.slug}`}
                    aria-label={`View fictional demonstration profile for ${doctor.name}`}
                  >
                    View Profile <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section className="doctors-cta-section" aria-labelledby="doctors-cta-title">
        <Reveal className="container doctors-cta">
          <span className="doctors-cta-icon"><CalendarDays size={21} aria-hidden="true" /></span>
          <div className="doctors-cta-copy">
            <p className="eyebrow">YOUR NEXT STEP</p>
            <h2 id="doctors-cta-title">Ready to start a conversation?</h2>
            <p>We’re here to help you find a time to talk about your dental care.</p>
          </div>
          <Link className="button button--light" to="/appointments">
            Book an appointment <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </Reveal>
      </section>
    </div>
  );
}
