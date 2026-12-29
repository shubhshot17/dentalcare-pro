import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="placeholder-page container not-found-page">
      <div className="placeholder-copy">
        <p className="eyebrow"><span className="eyebrow-dot" /> 404 / PAGE NOT FOUND</p>
        <h1>This page isn’t here.</h1>
        <p className="placeholder-description">
          The address may have changed, or the page may not exist yet.
        </p>
        <Link className="button button--primary placeholder-action" to="/">
          Return home <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
