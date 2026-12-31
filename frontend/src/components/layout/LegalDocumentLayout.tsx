import { ArrowLeft, FileText, ShieldAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Reveal } from '../motion/Reveal';
import { Breadcrumbs } from '../ui/Breadcrumbs';

export interface LegalDocumentSectionLink {
  id: string;
  label: string;
}

interface LegalDocumentLayoutProps {
  title: string;
  eyebrow: string;
  summary: string;
  lastUpdated: string;
  documentLabel: string;
  sectionNavLabel: string;
  sectionLinks: readonly LegalDocumentSectionLink[];
  introduction: string;
  noticeTitle: string;
  notice: ReactNode;
  footerNote: string;
  children: ReactNode;
}

export function LegalDocumentLayout({
  title,
  eyebrow,
  summary,
  lastUpdated,
  documentLabel,
  sectionNavLabel,
  sectionLinks,
  introduction,
  noticeTitle,
  notice,
  footerNote,
  children,
}: LegalDocumentLayoutProps) {
  return (
    <div className="legal-document-page">
      <section className="legal-document-hero" aria-labelledby="legal-document-title">
        <div className="container legal-document-hero-inner">
          <Breadcrumbs
            className="legal-document-breadcrumbs"
            items={[
              { label: 'Home', to: '/' },
              { label: title },
            ]}
          />
          <Reveal className="legal-document-hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> {eyebrow}</p>
            <h1 id="legal-document-title">{title}</h1>
            <p>{summary}</p>
            <div className="legal-document-updated">
              <FileText size={16} aria-hidden="true" />
              <span>Last updated: {lastUpdated}</span>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="legal-document-main" aria-label={documentLabel}>
        <div className="container legal-document-layout">
          <Reveal className="legal-document-toc" animation="fade">
            <p className="legal-document-toc-title">On this page</p>
            <nav aria-label={sectionNavLabel}>
              <ul>
                {sectionLinks.map((section) => (
                  <li key={section.id}><a href={`#${section.id}`}>{section.label}</a></li>
                ))}
              </ul>
            </nav>
          </Reveal>

          <Reveal className="legal-document-content">
            <p className="legal-document-intro">{introduction}</p>
            <aside className="legal-document-notice" role="note">
              <span className="legal-document-notice-icon">
                <ShieldAlert size={19} aria-hidden="true" />
              </span>
              <div>
                <h2>{noticeTitle}</h2>
                <p>{notice}</p>
              </div>
            </aside>
            <div className="legal-document-sections">{children}</div>
            <div className="legal-document-footer">
              <p>{footerNote}</p>
              <Link to="/">
                <ArrowLeft size={15} aria-hidden="true" />
                Back to home
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
