import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { HoverSurface } from '../components/motion/HoverSurface';
import { Reveal } from '../components/motion/Reveal';
import { StaggerGroup, StaggerItem } from '../components/motion/Stagger';

const motionExamples = [
  {
    number: '01',
    title: 'Fade in',
    description: 'A gentle opacity change for quiet emphasis.',
  },
  {
    number: '02',
    title: 'Slide up',
    description: 'A short lift that gives content a natural entrance.',
  },
  {
    number: '03',
    title: 'Soft scale',
    description: 'A restrained scale-in for focused moments.',
  },
];

export default function AnimationShowcase() {
  const [replayKey, setReplayKey] = useState(0);

  return (
    <div className="motion-page">
      <header className="motion-header container">
        <Link className="motion-back-link" to="/design-system">
          <ArrowLeft size={16} aria-hidden="true" />
          Design system
        </Link>
        <span className="motion-header-label"><Sparkles size={15} aria-hidden="true" /> MOTION STUDY</span>
      </header>

      <main className="container motion-content">
        <Reveal className="motion-intro" animation="fade">
          <p className="eyebrow"><span className="eyebrow-dot" /> 04 / A considered motion system</p>
          <h1>Motion, with a<br /><em>softer touch.</em></h1>
          <p className="motion-intro-copy">
            Small, purposeful movements help the experience feel composed and clear.
            No looping effects—just a little motion when it helps.
          </p>
        </Reveal>

        <div className="motion-toolbar">
          <p>Scroll to bring the examples into view. Hover the cards for a restrained lift.</p>
          <button
            className="button button--outline motion-replay"
            type="button"
            onClick={() => setReplayKey((key) => key + 1)}
          >
            Replay examples <ArrowUpRight size={15} aria-hidden="true" />
          </button>
        </div>

        <div className="motion-examples" key={replayKey}>
          <section aria-labelledby="entrance-title">
            <div className="motion-section-heading">
              <p className="eyebrow">01 / Entrance</p>
              <h2 id="entrance-title">A considered arrival.</h2>
            </div>
            <div className="motion-demo-grid">
              <Reveal className="motion-demo-card" animation="fade">
                <span className="motion-demo-number">01</span>
                <span className="motion-demo-kind">FADE IN</span>
                <h3>Quiet clarity</h3>
                <p>Opacity only. A light touch when the layout needs it.</p>
              </Reveal>
              <Reveal className="motion-demo-card" animation="slide-up">
                <span className="motion-demo-number">02</span>
                <span className="motion-demo-kind">SLIDE UP</span>
                <h3>Natural rhythm</h3>
                <p>A short, subtle lift that helps content find its place.</p>
              </Reveal>
              <Reveal className="motion-demo-card" animation="scale">
                <span className="motion-demo-number">03</span>
                <span className="motion-demo-kind">SOFT SCALE</span>
                <h3>Focused detail</h3>
                <p>A barely-there scale for selected visual moments.</p>
              </Reveal>
            </div>
          </section>

          <section className="motion-stagger-section" aria-labelledby="stagger-title">
            <div className="motion-section-heading">
              <p className="eyebrow">02 / Stagger</p>
              <h2 id="stagger-title">One thing at a time.</h2>
            </div>
            <StaggerGroup className="motion-stagger-list">
              {motionExamples.map((example) => (
                <StaggerItem className="motion-stagger-item" key={example.number}>
                  <span>{example.number}</span>
                  <div><strong>{example.title}</strong><p>{example.description}</p></div>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </StaggerItem>
              ))}
            </StaggerGroup>
          </section>

          <section className="motion-hover-section" aria-labelledby="hover-title">
            <div className="motion-section-heading">
              <p className="eyebrow">03 / Interaction</p>
              <h2 id="hover-title">A little lift, not a leap.</h2>
            </div>
            <div className="motion-hover-grid">
              <HoverSurface className="motion-hover-card">
                <span className="motion-hover-symbol"><Sparkles size={19} aria-hidden="true" /></span>
                <strong>Thoughtful by nature</strong>
                <span>Hover or focus to explore</span>
              </HoverSurface>
              <HoverSurface className="motion-hover-card motion-hover-card--teal">
                <span className="motion-hover-symbol"><Sparkles size={19} aria-hidden="true" /></span>
                <strong>Steady and assured</strong>
                <span>Reduced motion is respected</span>
              </HoverSurface>
            </div>
          </section>

          <Reveal className="motion-scroll-note" animation="slide-up">
            <span className="motion-scroll-mark"><Sparkles size={18} aria-hidden="true" /></span>
            <div>
              <p className="eyebrow">04 / Viewport reveal</p>
              <h2>Only when it comes into view.</h2>
              <p>Reveal elements animate once as they enter the viewport, then stay still.</p>
            </div>
          </Reveal>
        </div>
      </main>

      <footer className="container motion-footer">
        <span>Natural easing · Consistent timing · Reduced-motion aware</span>
        <Link to="/design-system">Back to design system <ArrowLeft size={15} aria-hidden="true" /></Link>
      </footer>
    </div>
  );
}
