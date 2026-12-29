import { useEffect, useRef } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Clock3,
  Heart,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
} from 'lucide-react';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import AnimationShowcase from './pages/AnimationShowcase';
import { PageTransition } from './components/motion/PageTransition';

const palette = [
  { name: 'Midnight', value: '#142f3a', className: 'swatch--midnight' },
  { name: 'Tidal', value: '#267b76', className: 'swatch--tidal' },
  { name: 'Sea glass', value: '#dcece7', className: 'swatch--glass' },
  { name: 'Porcelain', value: '#fbfaf7', className: 'swatch--porcelain' },
  { name: 'Linen', value: '#f0eee8', className: 'swatch--linen' },
  { name: 'Slate', value: '#64737a', className: 'swatch--slate' },
];

function Brand() {
  return (
    <Link className="brand" to="/" aria-label="DentalCare Pro home">
      <span className="brand-mark" aria-hidden="true">
        <Sparkles size={19} strokeWidth={1.8} />
      </span>
      <span className="brand-name">
        DentalCare<span>Pro</span>
      </span>
    </Link>
  );
}

function DesignSystemPage() {
  return (
    <div className="site-shell" id="top">
      <header className="site-header">
        <div className="container header-content">
          <Brand />
          <nav className="main-nav" aria-label="Design system sections">
            <a href="#foundations">Foundations</a>
            <a href="#type">Typography</a>
            <a href="#components">Components</a>
          </nav>
          <Link className="button button--nav" to="/animations">
            Motion preview <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main>
        <section className="hero container" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> A considered design system</p>
            <h1 id="hero-title">A calmer kind<br />of <em>dental care.</em></h1>
            <p className="hero-description">
              Thoughtful details, warm expertise, and a little more room to feel at ease.
              A visual foundation for care that feels personal.
            </p>
            <div className="hero-actions">
              <a className="button button--primary" href="#foundations">
                Explore the system <ArrowRight size={17} aria-hidden="true" />
              </a>
              <a className="button button--quiet" href="#components">See the components</a>
            </div>
            <div className="hero-proof">
              <span className="proof-icon"><Heart size={16} aria-hidden="true" /></span>
              <span>Designed around people, not procedures.</span>
            </div>
          </div>

          <div className="hero-visual" aria-label="Visual motif for considered dental care">
            <div className="visual-topline">
              <span>THE DENTALCARE STANDARD</span>
              <span>01 — 06</span>
            </div>
            <div className="visual-orbit visual-orbit--outer" />
            <div className="visual-orbit visual-orbit--inner" />
            <div className="visual-core">
              <Sparkles size={48} strokeWidth={1.25} aria-hidden="true" />
            </div>
            <div className="visual-caption">
              <span className="caption-icon"><BadgeCheck size={18} aria-hidden="true" /></span>
              <span><strong>Care, considered.</strong><small>Confidence starts here.</small></span>
              <ArrowUpRight className="caption-arrow" size={18} aria-hidden="true" />
            </div>
            <span className="visual-index" aria-hidden="true">dcp.</span>
          </div>
        </section>

        <section className="foundation-section" id="foundations" aria-labelledby="foundations-title">
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="eyebrow">01 / Foundations</p>
                <h2 id="foundations-title">Quietly confident, <em>by design.</em></h2>
              </div>
              <p className="section-intro">
                A balanced palette and an intentional rhythm make every interaction feel
                clear, calm, and unmistakably cared for.
              </p>
            </div>

            <div className="palette-grid" aria-label="Brand color palette">
              {palette.map((color) => (
                <article className="swatch-card" key={color.name}>
                  <div className={`swatch ${color.className}`} />
                  <div className="swatch-info">
                    <span>{color.name}</span>
                    <code>{color.value}</code>
                  </div>
                </article>
              ))}
            </div>

            <div className="token-notes">
              <div className="token-note">
                <span className="note-number">A</span>
                <div><strong>Soft contrast</strong><p>Deep ink and gentle surfaces stay easy on the eyes.</p></div>
              </div>
              <div className="token-note">
                <span className="note-number">B</span>
                <div><strong>Natural warmth</strong><p>Porcelain and linen bring a human touch to every space.</p></div>
              </div>
              <div className="token-note">
                <span className="note-number">C</span>
                <div><strong>Measured rhythm</strong><p>Consistent spacing gives each detail room to breathe.</p></div>
              </div>
            </div>
          </div>
        </section>

        <section className="type-section container" id="type" aria-labelledby="type-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">02 / Typography</p>
              <h2 id="type-title">A voice that feels <em>like us.</em></h2>
            </div>
            <p className="section-intro">
              Editorial character meets everyday readability. Two complementary faces,
              one reassuring voice.
            </p>
          </div>

          <div className="type-specimens">
            <article className="type-display">
              <div className="specimen-label"><span>DISPLAY</span><span>DM Serif Display · Regular</span></div>
              <p className="display-sample">Small details.<br /><em>Lasting confidence.</em></p>
              <p className="specimen-footnote">For moments that deserve a little more feeling.</p>
            </article>
            <article className="type-ui">
              <div className="specimen-label"><span>EVERYDAY</span><span>DM Sans · 400 / 500 / 600</span></div>
              <h3>Clear words. A lighter visit.</h3>
              <p>Friendly, direct and easy to read. A familiar voice that helps every patient feel informed and at ease.</p>
              <span className="label-sample">PATIENT INFORMATION <span>· 12px / 600</span></span>
            </article>
          </div>
        </section>

        <section className="component-section" id="components" aria-labelledby="components-title">
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="eyebrow">03 / UI essentials</p>
                <h2 id="components-title">Made to feel <em>effortless.</em></h2>
              </div>
              <p className="section-intro">
                A small set of useful, consistent building blocks—designed to be as
                reassuring as they are easy to use.
              </p>
            </div>

            <div className="component-grid">
              <article className="showcase-card button-showcase">
                <div className="card-kicker"><span>01</span> BUTTONS</div>
                <h3>Clear next steps.</h3>
                <p>Confident actions, quiet alternatives, and focus states that are easy to find.</p>
                <div className="button-samples">
                  <a className="button button--primary" href="#top">
                    Primary action <ArrowRight size={16} aria-hidden="true" />
                  </a>
                  <a className="button button--outline" href="#type">Secondary action</a>
                  <button className="button button--text" type="button">
                    Text action <ArrowUpRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </article>

              <article className="showcase-card service-card">
                <div className="card-kicker"><span>02</span> SERVICE CARD</div>
                <div className="service-icon"><Stethoscope size={21} strokeWidth={1.7} aria-hidden="true" /></div>
                <div className="service-title-row">
                  <h3>Thoughtful care</h3>
                  <span className="service-tag">PERSONAL</span>
                </div>
                <p>A considered experience at every step, in a space designed around you.</p>
                <a className="card-link" href="#foundations">Discover our approach <ArrowRight size={16} aria-hidden="true" /></a>
              </article>

              <article className="showcase-card detail-card">
                <div className="card-kicker"><span>03</span> DETAILS</div>
                <div className="detail-row">
                  <span className="detail-icon"><ShieldCheck size={18} aria-hidden="true" /></span>
                  <span><strong>Considered, always</strong><small>Care that starts with listening.</small></span>
                  <BadgeCheck className="detail-check" size={18} aria-hidden="true" />
                </div>
                <div className="detail-row">
                  <span className="detail-icon detail-icon--warm"><Clock3 size={18} aria-hidden="true" /></span>
                  <span><strong>Time well spent</strong><small>Every visit, at your pace.</small></span>
                  <ArrowUpRight className="detail-check" size={18} aria-hidden="true" />
                </div>
                <div className="rating-row" aria-label="Five out of five stars">
                  <span className="stars" aria-hidden="true"><Star /><Star /><Star /><Star /><Star /></span>
                  <span>Made for peace of mind</span>
                </div>
              </article>

              <article className="showcase-card form-card">
                <div className="card-kicker"><span>04</span> FORM ELEMENT</div>
                <label className="field-label" htmlFor="preview-email">Email address</label>
                <input
                  className="text-field"
                  id="preview-email"
                  type="email"
                  value="hello@example.com"
                  readOnly
                  aria-describedby="field-help"
                />
                <p className="field-help" id="field-help">A quiet, clear field with a visible focus ring.</p>
                <span className="field-state"><span /> FOCUS READY</span>
              </article>
            </div>
          </div>
        </section>

        <section className="closing-band container" aria-label="Design system note">
          <div className="closing-icon"><Sparkles size={20} aria-hidden="true" /></div>
          <p>Good design feels like <em>being in good hands.</em></p>
          <a className="button button--light" href="#top">Back to top <ArrowUpRight size={16} aria-hidden="true" /></a>
        </section>
      </main>

      <footer className="site-footer container">
        <Brand />
        <p>Design system preview <span>·</span> DentalCare Pro</p>
        <span className="footer-note">Care, considered.</span>
      </footer>
    </div>
  );
}

function App() {
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const previousPath = useRef(location.pathname);

  useEffect(() => {
    if (previousPath.current === location.pathname) {
      return;
    }

    previousPath.current = location.pathname;
    if (shouldReduceMotion) {
      window.scrollTo(0, 0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.pathname, shouldReduceMotion]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <PageTransition key={location.pathname}>
        <Routes location={location}>
          <Route path="/" element={<DesignSystemPage />} />
          <Route path="/animations" element={<AnimationShowcase />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </PageTransition>
    </AnimatePresence>
  );
}

export default App;
