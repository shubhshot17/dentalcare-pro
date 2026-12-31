import { ArrowLeft, FileText, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Reveal } from '../components/motion/Reveal';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';

const policySections = [
  { id: 'information-collected', label: 'Information we collect' },
  { id: 'appointment-information', label: 'Appointment information' },
  { id: 'contact-enquiries', label: 'Contact enquiries' },
  { id: 'how-information-is-used', label: 'How information is used' },
  { id: 'data-protection', label: 'Data protection' },
  { id: 'data-retention', label: 'Data retention' },
  { id: 'third-party-services', label: 'Third-party services' },
  { id: 'your-rights', label: 'Your rights' },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="privacy-policy-page">
      <section className="privacy-policy-hero" aria-labelledby="privacy-policy-title">
        <div className="container privacy-policy-hero-inner">
          <Breadcrumbs
            className="privacy-policy-breadcrumbs"
            items={[
              { label: 'Home', to: '/' },
              { label: 'Privacy Policy' },
            ]}
          />
          <Reveal className="privacy-policy-hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> YOUR INFORMATION</p>
            <h1 id="privacy-policy-title">Privacy Policy</h1>
            <p>
              A clear starting point for understanding how information may be
              handled when using a dental clinic website.
            </p>
            <div className="privacy-policy-updated">
              <FileText size={16} aria-hidden="true" />
              <span>Last updated: December 31, 2026</span>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="privacy-policy-main" aria-label="Privacy policy document">
        <div className="container privacy-policy-layout">
          <Reveal className="privacy-policy-toc" animation="fade">
            <p className="privacy-policy-toc-title">On this page</p>
            <nav aria-label="Privacy policy sections">
              <ul>
                {policySections.map((section) => (
                  <li key={section.id}><a href={`#${section.id}`}>{section.label}</a></li>
                ))}
              </ul>
            </nav>
          </Reveal>

          <Reveal className="privacy-policy-document">
            <p className="privacy-policy-intro">
              This is a demonstration privacy policy template for DentalCare Pro.
              It is not a statement of an operating clinic’s actual practices.
              Replace the placeholders below with verified information and have
              the completed policy reviewed before using it commercially.
            </p>

            <aside className="privacy-policy-placeholder-notice" role="note">
              <span className="privacy-policy-notice-icon"><ShieldAlert size={19} aria-hidden="true" /></span>
              <div>
                <h2>Template — not legal advice</h2>
                <p>
                  Before launch, supply the clinic’s legal name
                  (<strong>[CLINIC LEGAL NAME]</strong>), applicable jurisdiction
                  (<strong>[JURISDICTION]</strong>), actual privacy practices, and
                  privacy contact details (<strong>[PRIVACY CONTACT EMAIL AND POSTAL ADDRESS]</strong>).
                  Obtain review from a qualified privacy professional.
                </p>
              </div>
            </aside>

            <div className="privacy-policy-sections">
              <section id="information-collected" className="privacy-policy-section">
                <h2>1. Information we collect</h2>
                <p>
                  A clinic website may receive information that a visitor chooses
                  to provide, such as a name, email address, telephone number,
                  appointment preferences, and the contents of a message. The
                  information actually collected by this clinic must be confirmed
                  and listed here.
                </p>
                <p>
                  If the website or its providers collect technical information
                  (for example, log data, device details, or cookie data), describe
                  the specific information, collection method, and purpose here:
                  <strong> [DESCRIBE ACTUAL TECHNICAL DATA AND COOKIES, OR REMOVE THIS TEXT IF NOT APPLICABLE]</strong>.
                </p>
              </section>

              <section id="appointment-information" className="privacy-policy-section">
                <h2>2. Appointment information</h2>
                <p>
                  Appointment request forms may ask for contact details and
                  preferred services, practitioners, dates, or times. A request
                  is not necessarily a confirmed booking. The live clinic must
                  explain where submitted information is sent, who can access it,
                  whether it becomes part of a patient record, and how the clinic
                  responds to requests.
                </p>
                <p className="privacy-policy-inline-placeholder">
                  Complete before launch: [DESCRIBE THE ACTUAL APPOINTMENT
                  REQUEST PROCESS, RECIPIENTS, AND ANY HEALTH INFORMATION
                  COLLECTED. Do not collect sensitive health details through a
                  form unless the process is designed and approved for that purpose.]
                </p>
              </section>

              <section id="contact-enquiries" className="privacy-policy-section">
                <h2>3. Contact enquiries</h2>
                <p>
                  When someone submits an enquiry, the website may process the
                  name, email, telephone number, and message entered in the form
                  so the clinic can review and respond. Replace this description
                  with the actual enquiry workflow, including the systems and
                  people that receive the message.
                </p>
                <p className="privacy-policy-inline-placeholder">
                  Complete before launch: [STATE WHETHER ENQUIRIES ARE STORED,
                  WHERE THEY ARE STORED, WHO CAN ACCESS THEM, AND HOW A PERSON
                  CAN FOLLOW UP.]
                </p>
              </section>

              <section id="how-information-is-used" className="privacy-policy-section">
                <h2>4. How information is used</h2>
                <p>
                  Depending on the clinic’s actual practices, information may be
                  used to respond to questions, handle appointment requests,
                  communicate about care, operate and protect the website, or
                  meet legal obligations. Only include purposes that genuinely
                  apply.
                </p>
                <p className="privacy-policy-inline-placeholder">
                  Complete before launch: [LIST ACTUAL PURPOSES, APPLICABLE
                  LEGAL BASES OR CONSENTS, AND ANY OPTIONAL COMMUNICATIONS.]
                </p>
              </section>

              <section id="data-protection" className="privacy-policy-section">
                <h2>5. Data protection</h2>
                <p>
                  The clinic should describe the administrative, technical, and
                  physical safeguards it actually uses to protect personal
                  information, as well as any relevant limits or incident
                  response process. No website or transmission method can be
                  described as completely secure without a verified basis.
                </p>
                <p className="privacy-policy-inline-placeholder">
                  Complete before launch: [DESCRIBE VERIFIED SAFEGUARDS AND
                  SECURITY CONTACT OR INCIDENT PROCESS. Avoid unsupported
                  guarantees.]
                </p>
              </section>

              <section id="data-retention" className="privacy-policy-section">
                <h2>6. Data retention</h2>
                <p>
                  Explain how long each category of information is kept and the
                  criteria used to determine deletion or archival. Retention may
                  depend on the purpose of processing and applicable recordkeeping
                  requirements.
                </p>
                <p className="privacy-policy-inline-placeholder">
                  Complete before launch: [INSERT THE CLINIC’S ACTUAL RETENTION
                  PERIODS OR CRITERIA AND ANY RECORDKEEPING REQUIREMENTS.]
                </p>
              </section>

              <section id="third-party-services" className="privacy-policy-section">
                <h2>7. Third-party services</h2>
                <p>
                  Websites may rely on third parties for hosting, form handling,
                  appointment scheduling, analytics, communications, or other
                  functions. Identify only providers that the clinic actually
                  uses, describe what information they receive, and link their
                  relevant notices where appropriate.
                </p>
                <p className="privacy-policy-inline-placeholder">
                  Complete before launch: [LIST ACTUAL SERVICE PROVIDERS,
                  THEIR PURPOSES, AND ANY CROSS-BORDER DATA TRANSFERS. Remove
                  services that are not used.]
                </p>
              </section>

              <section id="your-rights" className="privacy-policy-section">
                <h2>8. Your rights</h2>
                <p>
                  Depending on the applicable law, individuals may have rights
                  relating to access, correction, deletion, restriction,
                  objection, data portability, or withdrawal of consent, and
                  may be able to contact a regulator. The rights and exceptions
                  vary by jurisdiction and situation.
                </p>
                <p className="privacy-policy-inline-placeholder">
                  Complete before launch: [IDENTIFY THE APPLICABLE JURISDICTION,
                  AVAILABLE RIGHTS, HOW TO MAKE A REQUEST, RESPONSE TIMELINES,
                  AND THE RELEVANT REGULATOR.]
                </p>
                <p>
                  Privacy requests should be directed to
                  <strong> [PRIVACY CONTACT EMAIL]</strong> or
                  <strong> [POSTAL ADDRESS FOR PRIVACY REQUESTS]</strong>.
                  Replace these placeholders with monitored, verified contact
                  details before publication.
                </p>
              </section>
            </div>

            <div className="privacy-policy-document-footer">
              <p>
                This demonstration template is informational only and does not
                create legal advice or describe verified clinic practices.
              </p>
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
