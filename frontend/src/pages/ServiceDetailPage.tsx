import { ArrowLeft, ArrowUpRight, MessageCircle, Stethoscope } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { Reveal } from '../components/motion/Reveal';
import { dentalServices } from '../data/dentalServices';

function formatSlug(slug: string | undefined) {
  if (!slug) {
    return 'Dental care';
  }

  return slug
    .split('-')
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(' ');
}

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const service = dentalServices.find((item) => item.slug === slug);
  const title = service?.title ?? formatSlug(slug);
  const Icon = service?.icon ?? Stethoscope;

  return (
    <div className="service-detail-page">
      <section className="service-detail-hero" aria-labelledby="service-detail-title">
        <div className="container service-detail-inner">
          <Breadcrumbs
            className="service-detail-breadcrumbs"
            items={[
              { label: 'Home', to: '/' },
              { label: 'Services', to: '/services' },
              { label: title },
            ]}
          />
          <div className="service-detail-content">
            <Reveal className="service-detail-copy">
              <p className="eyebrow"><span className="eyebrow-dot" /> {service?.category ?? 'OUR SERVICES'}</p>
              <h1 id="service-detail-title">{title}</h1>
              <p className="service-detail-description">
                {service?.description
                  ?? 'Explore care options with a team that takes time to listen and answer your questions.'}
              </p>
              <p className="service-detail-note">
                Every smile and situation is different. A conversation with
                your dental team can help you understand what options may suit you.
              </p>
              <div className="service-detail-actions">
                <Link className="button button--primary" to="/appointments">
                  Ask us about this service <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
                <Link className="service-detail-back" to="/services">
                  <ArrowLeft size={15} aria-hidden="true" /> All services
                </Link>
              </div>
            </Reveal>
            <Reveal className="service-detail-visual" animation="scale">
              <span className="service-detail-visual-label">A CONVERSATION, NOT A COMMITMENT</span>
              <span className="service-detail-icon"><Icon size={44} strokeWidth={1.45} aria-hidden="true" /></span>
              <p>Clear answers. Care at your pace.</p>
              <MessageCircle className="service-detail-watermark" size={130} strokeWidth={0.7} aria-hidden="true" />
            </Reveal>
          </div>
        </div>
      </section>
      <section className="service-detail-footer">
        <div className="container service-detail-footer-inner">
          <p>Service information is general and does not replace personalized dental advice.</p>
          <Link to="/appointments">Start a conversation <ArrowUpRight size={15} aria-hidden="true" /></Link>
        </div>
      </section>
    </div>
  );
}
