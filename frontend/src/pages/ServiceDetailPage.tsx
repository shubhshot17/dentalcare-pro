import { ArrowRight, ArrowUpRight, ChevronDown, CircleHelp } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Reveal } from '../components/motion/Reveal';
import { StaggerGroup, StaggerItem } from '../components/motion/Stagger';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { dentalServices } from '../data/dentalServices';

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const service = dentalServices.find((item) => item.slug === slug);

  if (!service) {
    return (
      <div className="service-detail-page">
        <section className="service-not-found">
          <div className="container service-not-found-inner">
            <Breadcrumbs
              className="service-detail-breadcrumbs"
              items={[
                { label: 'Home', to: '/' },
                { label: 'Services', to: '/services' },
                { label: 'Not found' },
              ]}
            />
            <Reveal className="service-not-found-content">
              <span className="service-not-found-icon"><CircleHelp size={28} aria-hidden="true" /></span>
              <p className="eyebrow"><span className="eyebrow-dot" /> SERVICE NOT FOUND</p>
              <h1 id="service-not-found-title">We couldn’t find that service.</h1>
              <p>
                The link may be out of date, or that service may not be listed.
                Browse the services we currently describe or get in touch with
                a question.
              </p>
              <div className="service-detail-actions">
                <Link className="button button--primary" to="/services">
                  Browse all services <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link className="service-detail-back" to="/appointments">
                  Ask us a question <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </div>
    );
  }

  const relatedServices = service.relatedSlugs
    .map((relatedSlug) => dentalServices.find((item) => item.slug === relatedSlug))
    .filter((relatedService) => relatedService !== undefined);
  const ServiceIcon = service.icon;

  return (
    <div className="service-detail-page">
      <section className="service-detail-hero" aria-labelledby="service-detail-title">
        <div className="container service-detail-inner">
          <Breadcrumbs
            className="service-detail-breadcrumbs"
            items={[
              { label: 'Home', to: '/' },
              { label: 'Services', to: '/services' },
              { label: service.title },
            ]}
          />
          <div className="service-detail-hero-grid">
            <Reveal className="service-detail-copy">
              <p className="eyebrow"><span className="eyebrow-dot" /> {service.category}</p>
              <h1 id="service-detail-title">{service.title}</h1>
              <p className="service-detail-lead">{service.description}</p>
              <p className="service-detail-hero-note">
                Your dental professional can help you understand which options
                may be appropriate for your situation.
              </p>
              <Link className="button button--primary" to="/appointments">
                Book an appointment <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </Reveal>
            <Reveal className="service-detail-image" animation="scale">
              <img src={service.heroImage} alt={service.heroImageAlt} fetchPriority="high" />
              <span className="service-detail-image-caption">
                <ServiceIcon size={17} aria-hidden="true" />
                {service.category}
              </span>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="service-detail-introduction" aria-labelledby="service-introduction-title">
        <Reveal className="container service-detail-introduction-inner">
          <p className="eyebrow"><span className="eyebrow-dot" /> AN INTRODUCTION</p>
          <h2 id="service-introduction-title">A little about {service.title.toLowerCase()}.</h2>
          <p>{service.introduction}</p>
        </Reveal>
      </section>

      <section className="service-detail-information" aria-label="Treatment information">
        <div className="container service-detail-information-grid">
          <Reveal className="service-information-card">
            <span className="service-information-number">01</span>
            <p className="eyebrow">WHAT TO EXPECT</p>
            <h2>What the treatment involves</h2>
            <p>{service.whatToExpect}</p>
          </Reveal>
          <Reveal className="service-information-card service-information-card--tinted">
            <span className="service-information-number">02</span>
            <p className="eyebrow">WHEN TO ASK</p>
            <h2>When might it be considered?</h2>
            <p>{service.whenToConsider}</p>
          </Reveal>
        </div>
      </section>

      <section className="service-detail-process" aria-labelledby="service-process-title">
        <div className="container">
          <Reveal className="service-detail-section-heading">
            <p className="eyebrow"><span className="eyebrow-dot" /> A GENERAL GUIDE</p>
            <h2 id="service-process-title">A process built around a conversation.</h2>
            <p>
              Your exact care plan can differ. These steps offer a general idea
              of how a discussion may begin.
            </p>
          </Reveal>
          <StaggerGroup className="service-process-grid" amount={0.14}>
            {service.process.map(({ title, description }, index) => (
              <StaggerItem className="service-process-step" key={title}>
                <span className="service-process-number">{String(index + 1).padStart(2, '0')}</span>
                <span className="service-process-rule" />
                <h3>{title}</h3>
                <p>{description}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section className="service-detail-faq" aria-labelledby="service-faq-title">
        <div className="container service-faq-layout">
          <Reveal className="service-faq-heading">
            <p className="eyebrow"><span className="eyebrow-dot" /> GOOD TO KNOW</p>
            <h2 id="service-faq-title">A few common questions.</h2>
            <p>
              Have another question? Bring it to your appointment and your
              dental team can talk it through with you.
            </p>
            <Link to="/appointments" className="service-faq-link">
              Ask about an appointment <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </Reveal>
          <StaggerGroup className="service-faq-list" amount={0.12}>
            {service.faqs.map(({ question, answer }) => (
              <StaggerItem className="service-faq-item" key={question}>
                <details>
                  <summary>
                    <span>{question}</span>
                    <ChevronDown size={18} aria-hidden="true" />
                  </summary>
                  <p>{answer}</p>
                </details>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section className="service-related-section" aria-labelledby="service-related-title">
        <div className="container">
          <Reveal className="service-related-heading">
            <p className="eyebrow"><span className="eyebrow-dot" /> KEEP EXPLORING</p>
            <h2 id="service-related-title">Related services</h2>
          </Reveal>
          <StaggerGroup className="service-related-grid" amount={0.15}>
            {relatedServices.map(({ slug: relatedSlug, title, description, icon: RelatedIcon }) => (
              <StaggerItem className="service-related-card" key={relatedSlug}>
                <span className="service-related-icon"><RelatedIcon size={20} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{description}</p>
                <Link to={`/services/${relatedSlug}`}>
                  Learn more <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section className="service-detail-cta-section">
        <Reveal className="container service-detail-cta">
          <div>
            <p className="eyebrow">HERE WHEN YOU’RE READY</p>
            <h2>Talk with us about {service.title.toLowerCase()}.</h2>
            <p>
              Ask questions and explore next steps with a dental professional.
              Recommendations depend on your individual assessment.
            </p>
          </div>
          <Link className="button button--light" to="/appointments">
            Book Appointment <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </Reveal>
      </section>

      <p className="service-detail-disclaimer container">
        This page provides general educational information, not a diagnosis or
        personalized treatment recommendation. A dental professional can advise
        based on an examination and your circumstances.
      </p>
    </div>
  );
}
