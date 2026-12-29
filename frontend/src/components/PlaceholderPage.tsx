import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

type PlaceholderPageProps = {
  title: string;
  path: string;
  description: string;
  actionTo?: string;
  actionLabel?: string;
};

export default function PlaceholderPage({
  title,
  path,
  description,
  actionTo = '/appointments',
  actionLabel = 'Explore appointments',
}: PlaceholderPageProps) {
  return (
    <section className="placeholder-page container">
      <div className="placeholder-copy">
        <p className="eyebrow"><span className="eyebrow-dot" /> PAGE PREVIEW / {path}</p>
        <h1>{title}</h1>
        <p className="placeholder-description">{description}</p>
        <span className="placeholder-status">Placeholder — final page design to come</span>
        <Link className="button button--primary placeholder-action" to={actionTo}>
          {actionLabel} <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <div className="placeholder-panel" aria-hidden="true">
        <span className="placeholder-panel-mark" />
        <span className="placeholder-panel-line placeholder-panel-line--long" />
        <span className="placeholder-panel-line" />
        <span className="placeholder-panel-line placeholder-panel-line--short" />
        <span className="placeholder-panel-block" />
      </div>
    </section>
  );
}
