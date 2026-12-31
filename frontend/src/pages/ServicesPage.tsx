import { ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react';
import { motion, useReducedMotion, type Variants } from 'motion/react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { Reveal } from '../components/motion/Reveal';
import { StaggerGroup, StaggerItem } from '../components/motion/Stagger';
import { dentalServices } from '../data/dentalServices';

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

export default function ServicesPage() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="services-page">
      <section className="services-hero" aria-labelledby="services-title">
        <div className="container services-hero-inner">
          <div className="services-hero-copy">
            <Breadcrumbs
              className="services-breadcrumbs"
              items={[
                { label: 'Home', to: '/' },
                { label: 'Services' },
              ]}
            />
            <motion.div
              variants={heroVariants}
              initial={shouldReduceMotion ? 'visible' : 'hidden'}
              animate="visible"
            >
              <motion.p className="eyebrow" variants={heroItemVariants}>
                <span className="eyebrow-dot" />
                CARE THAT MEETS YOU WHERE YOU ARE
              </motion.p>
              <motion.h1 id="services-title" variants={heroItemVariants}>
                Thoughtful care for <em>every smile.</em>
              </motion.h1>
              <motion.p className="services-hero-description" variants={heroItemVariants}>
                From everyday check-ups to exploring treatment options, find a
                place to start — and a team ready to listen.
              </motion.p>
              <motion.div className="services-hero-note" variants={heroItemVariants}>
                <span><Sparkles size={16} aria-hidden="true" /></span>
                Clear conversations. Care at your pace.
              </motion.div>
            </motion.div>
          </div>
          <Reveal className="services-hero-card" animation="scale" amount={0.2}>
            <span className="services-hero-card-overline">A GOOD PLACE TO BEGIN</span>
            <p>Every care journey starts with a conversation.</p>
            <Link to="/appointments" aria-label="Book an appointment to talk about your dental care">
              Let’s talk about your care <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
            <div className="services-hero-orbit services-hero-orbit--outer" aria-hidden="true" />
            <div className="services-hero-orbit services-hero-orbit--inner" aria-hidden="true" />
            <span className="services-hero-card-mark" aria-hidden="true"><Sparkles size={25} /></span>
          </Reveal>
        </div>
      </section>

      <section className="services-catalog-section" aria-labelledby="services-catalog-title">
        <div className="container services-catalog">
          <Reveal className="services-intro">
            <div>
              <p className="eyebrow"><span className="eyebrow-dot" /> OUR SERVICES</p>
              <h2 id="services-catalog-title">A little more clarity, whatever brings you in.</h2>
            </div>
            <p>
              Explore our range of dental services below. Each visit is an
              opportunity to ask questions, understand your options and decide
              on a next step that feels right for you.
            </p>
          </Reveal>

          <StaggerGroup className="services-grid" amount={0.08}>
            {dentalServices.map(({ slug, title, category, description, icon: Icon }, index) => (
              <StaggerItem className="service-card" key={slug}>
                <div className="service-card-visual" aria-hidden="true">
                  <span className="service-card-category">{category}</span>
                  <Icon size={38} strokeWidth={1.45} />
                  <span className="service-card-number">{String(index + 1).padStart(2, '0')}</span>
                </div>
                <div className="service-card-content">
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <Link className="service-card-link" to={`/services/${slug}`}>
                    Learn More <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <p className="services-demo-note" role="note">
            Service descriptions are general information for demonstration and
            are not a substitute for personalized dental advice.
          </p>
        </div>
      </section>

      <section className="services-cta-section" aria-labelledby="services-cta-title">
        <Reveal className="container services-cta">
          <div className="services-cta-mark"><Sparkles size={22} aria-hidden="true" /></div>
          <div className="services-cta-copy">
            <p className="eyebrow">YOUR NEXT STEP</p>
            <h2 id="services-cta-title">Have a question about your care?</h2>
            <p>We’re happy to help you find a good place to begin.</p>
          </div>
          <Link className="button button--light" to="/appointments">
            Explore appointments <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </Reveal>
      </section>
    </div>
  );
}
