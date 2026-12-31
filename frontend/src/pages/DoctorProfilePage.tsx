import { ArrowLeft, ArrowUpRight, CalendarClock, HeartHandshake, UserRound } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Reveal } from '../components/motion/Reveal';
import { StaggerGroup, StaggerItem } from '../components/motion/Stagger';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { featuredDoctors } from '../data/featuredDoctors';

export default function DoctorProfilePage() {
  const { slug } = useParams();
  const doctor = featuredDoctors.find((profile) => profile.slug === slug);

  if (!doctor) {
    return (
      <div className="doctor-detail-page">
        <section className="doctor-not-found">
          <div className="container doctor-not-found-inner">
            <Breadcrumbs
              className="doctor-detail-breadcrumbs"
              items={[
                { label: 'Home', to: '/' },
                { label: 'Doctors', to: '/doctors' },
                { label: 'Profile not found' },
              ]}
            />
            <Reveal className="doctor-not-found-copy">
              <span className="doctor-not-found-icon"><UserRound size={25} aria-hidden="true" /></span>
              <p className="eyebrow"><span className="eyebrow-dot" /> PROFILE NOT FOUND</p>
              <h1 id="doctor-not-found-title">We couldn’t find that profile.</h1>
              <p>
                This demonstration profile may have moved or may not exist.
                Browse the fictional sample team to explore the available profiles.
              </p>
              <Link className="button button--primary" to="/doctors">
                Meet the doctors <ArrowLeft size={16} aria-hidden="true" />
              </Link>
            </Reveal>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="doctor-detail-page">
      <section className="doctor-detail-hero" aria-labelledby="doctor-detail-title">
        <div className="container doctor-detail-inner">
          <Breadcrumbs
            className="doctor-detail-breadcrumbs"
            items={[
              { label: 'Home', to: '/' },
              { label: 'Doctors', to: '/doctors' },
              { label: doctor.name },
            ]}
          />
          <div className="doctor-detail-hero-grid">
            <Reveal className="doctor-detail-copy">
              <span className="doctor-detail-demo-label">FICTIONAL DEMONSTRATION PROFILE</span>
              <h1 id="doctor-detail-title">{doctor.name}</h1>
              <div className="doctor-detail-credential">
                <span>Fictional sample qualification</span>
                <strong>{doctor.qualification}</strong>
              </div>
              <div className="doctor-detail-credential">
                <span>Fictional sample specialization</span>
                <strong>{doctor.specialization}</strong>
              </div>
              <p className="doctor-detail-intro">{doctor.introduction}</p>
              <div className="doctor-detail-actions">
                <Link className="button button--primary" to="/appointments">
                  Book Appointment <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
                <Link className="doctor-detail-directory-link" to="/doctors">
                  <ArrowLeft size={15} aria-hidden="true" /> Meet all doctors
                </Link>
              </div>
            </Reveal>
            <Reveal className="doctor-detail-portrait" animation="scale">
              <img src={doctor.imageUrl} alt={doctor.imageAlt} fetchPriority="high" />
              <span className="doctor-detail-portrait-label">
                <HeartHandshake size={16} aria-hidden="true" />
                FICTIONAL SAMPLE PORTRAIT
              </span>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="doctor-detail-about" aria-label="Profile information">
        <div className="container doctor-detail-about-grid">
          <Reveal className="doctor-biography">
            <p className="eyebrow"><span className="eyebrow-dot" /> SAMPLE BIOGRAPHY</p>
            <h2>A little more about {doctor.name}.</h2>
            <p>{doctor.biography}</p>
            <p className="doctor-demo-caption">
              This biography is fictional demonstration content and does not
              describe a real practitioner.
            </p>
          </Reveal>
          <div className="doctor-profile-sidebar">
            <Reveal className="doctor-interests-card">
              <p className="eyebrow"><span className="eyebrow-dot" /> AREAS OF INTEREST</p>
              <h2>Clinical interests</h2>
              <p className="doctor-interest-disclaimer">Fictional sample interests</p>
              <StaggerGroup className="doctor-interest-list" amount={0.15}>
                {doctor.clinicalInterests.map((interest) => (
                  <StaggerItem className="doctor-interest-item" key={interest}>
                    <span><HeartHandshake size={16} aria-hidden="true" /></span>
                    {interest}
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </Reveal>
            <Reveal className="doctor-consultation-card" animation="fade">
              <span className="doctor-consultation-icon"><CalendarClock size={20} aria-hidden="true" /></span>
              <p className="doctor-consultation-label">DEMONSTRATION CONSULTATION INFO</p>
              <h2>Illustrative availability</h2>
              <p>{doctor.consultationInfo}</p>
              <small>Fictional schedule only. No real practitioners or appointment slots are represented.</small>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="doctor-detail-cta-section">
        <Reveal className="container doctor-detail-cta">
          <div>
            <p className="eyebrow">YOUR NEXT STEP</p>
            <h2>Have questions about dental care?</h2>
            <p>
              Use the appointment page to explore the demonstration booking
              flow. This fictional profile is not a real provider listing.
            </p>
          </div>
          <Link className="button button--light" to="/appointments">
            Book Appointment <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </Reveal>
      </section>
    </div>
  );
}
