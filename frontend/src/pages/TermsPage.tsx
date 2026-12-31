import { ArrowLeft, FileText, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Reveal } from '../components/motion/Reveal';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';

const termsSections = [
  { id: 'introduction', label: 'Introduction' },
  { id: 'website-use', label: 'Website usage' },
  { id: 'appointment-requests', label: 'Appointment requests' },
  { id: 'confirmation-cancellation', label: 'Confirmation and cancellation' },
  { id: 'website-information', label: 'Website information disclaimer' },
  { id: 'intellectual-property', label: 'Intellectual property' },
  { id: 'external-links', label: 'External links' },
  { id: 'liability', label: 'Limitation of liability' },
  { id: 'changes', label: 'Changes to these terms' },
  { id: 'contact-information', label: 'Contact information' },
];

export default function TermsPage() {
  return (
    <div className="privacy-policy-page terms-page">
      <section className="privacy-policy-hero" aria-labelledby="terms-title">
        <div className="container privacy-policy-hero-inner">
          <Breadcrumbs
            className="privacy-policy-breadcrumbs"
            items={[
              { label: 'Home', to: '/' },
              { label: 'Terms and Conditions' },
            ]}
          />
          <Reveal className="privacy-policy-hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> WEBSITE INFORMATION</p>
            <h1 id="terms-title">Terms and Conditions</h1>
            <p>
              Please review these demonstration terms for general information
              about using a dental clinic website and submitting appointment requests.
            </p>
            <div className="privacy-policy-updated">
              <FileText size={16} aria-hidden="true" />
              <span>Last updated: December 31, 2026</span>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="privacy-policy-main" aria-label="Terms and conditions document">
        <div className="container privacy-policy-layout">
          <Reveal className="privacy-policy-toc" animation="fade">
            <p className="privacy-policy-toc-title">On this page</p>
            <nav aria-label="Terms and conditions sections">
              <ul>
                {termsSections.map((section) => (
                  <li key={section.id}><a href={`#${section.id}`}>{section.label}</a></li>
                ))}
              </ul>
            </nav>
          </Reveal>

          <Reveal className="privacy-policy-document">
            <p className="privacy-policy-intro">
              This is a demonstration legal-content template for DentalCare Pro.
              It is not legal advice, and it does not establish final terms for
              an operating clinic. Have qualified counsel review and approve
              customized terms for the clinic and its applicable jurisdiction
              before commercial use.
            </p>

            <aside className="privacy-policy-placeholder-notice" role="note">
              <span className="privacy-policy-notice-icon"><ShieldAlert size={19} aria-hidden="true" /></span>
              <div>
                <h2>Demonstration terms — review required</h2>
                <p>
                  Replace all placeholders with verified clinic details,
                  jurisdiction-specific provisions, and actual operating
                  practices. Required details include <strong>[CLINIC LEGAL
                  NAME]</strong>, <strong>[APPLICABLE JURISDICTION]</strong>,
                  <strong> [EFFECTIVE DATE]</strong>, and
                  <strong> [MONITORED CLINIC CONTACT DETAILS]</strong>.
                </p>
              </div>
            </aside>

            <div className="privacy-policy-sections">
              <section id="introduction" className="privacy-policy-section">
                <h2>1. Introduction</h2>
                <p>
                  These draft terms are intended to describe use of the website
                  operated by <strong>[CLINIC LEGAL NAME]</strong> (the
                  “Clinic”), located at <strong>[CLINIC LEGAL ADDRESS]</strong>.
                  Replace these details and confirm when the terms take effect
                  before publication.
                </p>
                <p>
                  By using the website, visitors may be subject to terms
                  approved by the Clinic. The final scope, governing law, and
                  enforceability of any terms must be reviewed for
                  <strong> [APPLICABLE JURISDICTION]</strong>. This demonstration
                  page is not a binding or jurisdiction-reviewed agreement.
                </p>
              </section>

              <section id="website-use" className="privacy-policy-section">
                <h2>2. Website usage</h2>
                <p>
                  Use the website lawfully and do not interfere with its
                  operation, attempt unauthorized access, or misuse its forms
                  or content. The Clinic should adapt these expectations to its
                  actual website, accessibility commitments, and applicable law.
                </p>
                <p className="privacy-policy-inline-placeholder">
                  Complete before launch: [ADD ANY CLINIC-SPECIFIC ELIGIBILITY,
                  ACCEPTABLE-USE, ACCESSIBILITY, OR ACCOUNT TERMS AFTER LEGAL
                  REVIEW.]
                </p>
              </section>

              <section id="appointment-requests" className="privacy-policy-section">
                <h2>3. Appointment requests</h2>
                <p>
                  An online appointment form may be used to send a request with
                  preferred service, provider, date, and time information.
                  Submitting a request does not, by itself, mean an appointment
                  has been accepted or reserved. The Clinic should describe its
                  actual booking and communication process.
                </p>
                <p>
                  Visitors should provide accurate details and avoid sending
                  urgent concerns or sensitive health information through a
                  general website form. Do not rely on a website request for
                  urgent assistance.
                </p>
              </section>

              <section id="confirmation-cancellation" className="privacy-policy-section">
                <h2>4. Appointment confirmation and cancellation</h2>
                <p>
                  Treat a request as unconfirmed until the Clinic communicates
                  acceptance through its stated process. Availability, provider
                  schedules, and appointment details should be verified directly
                  with the Clinic.
                </p>
                <p className="privacy-policy-inline-placeholder">
                  Complete before launch: [INSERT THE CLINIC’S ACTUAL
                  CONFIRMATION METHOD, RESCHEDULING PROCESS, CANCELLATION
                  DEADLINES, NO-SHOW TERMS, AND ANY FEES. Obtain jurisdiction-
                  specific legal approval; do not imply fees or policies that
                  have not been adopted.]
                </p>
              </section>

              <section id="website-information" className="privacy-policy-section">
                <h2>5. General website information disclaimer</h2>
                <p>
                  Website content is provided for general informational
                  purposes. It is not a diagnosis, individualized dental
                  recommendation, or substitute for advice from a qualified
                  professional who has considered an individual’s circumstances.
                  Service availability and suitability may vary.
                </p>
                <p>
                  If a person has urgent symptoms, they should contact an
                  appropriate local professional or emergency service rather
                  than rely on website information or an online form.
                </p>
              </section>

              <section id="intellectual-property" className="privacy-policy-section">
                <h2>6. Intellectual property</h2>
                <p>
                  Identify the owner of the website’s text, branding, graphics,
                  and other materials as <strong>[VERIFY RIGHTS HOLDER]</strong>.
                  Rights in third-party materials remain with their respective
                  owners. Any permissions, restrictions, and required notices
                  must be confirmed before launch.
                </p>
                <p className="privacy-policy-inline-placeholder">
                  Complete before launch: [CONFIRM OWNERSHIP AND LICENSES FOR
                  ALL WEBSITE CONTENT AND STATE THE PERMITTED USE OF MATERIALS,
                  SUBJECT TO APPLICABLE LAW.]
                </p>
              </section>

              <section id="external-links" className="privacy-policy-section">
                <h2>7. External links</h2>
                <p>
                  The website may link to third-party websites or services.
                  Unless verified otherwise, the Clinic does not control their
                  content, privacy practices, availability, or terms. A link
                  should not be read as an endorsement. Visitors should review
                  the applicable third-party information before using those
                  services.
                </p>
              </section>

              <section id="liability" className="privacy-policy-section">
                <h2>8. Limitation of liability</h2>
                <p>
                  Any limitation or exclusion of liability must be drafted for
                  the Clinic’s actual services and reviewed under the laws that
                  apply. Nothing in this template is a representation that a
                  particular limitation is valid or enforceable.
                </p>
                <p className="privacy-policy-inline-placeholder">
                  Complete before launch: [INSERT COUNSEL-APPROVED TERMS FOR
                  [JURISDICTION], INCLUDING REQUIRED CONSUMER RIGHTS AND
                  NON-EXCLUDABLE LIABILITY. Do not publish unreviewed exclusions.]
                </p>
              </section>

              <section id="changes" className="privacy-policy-section">
                <h2>9. Changes to these terms</h2>
                <p>
                  State how the Clinic will communicate material changes, when
                  revised terms take effect, and how the “Last updated” date
                  will be maintained. The Clinic should follow any notice or
                  consent requirements that apply.
                </p>
                <p className="privacy-policy-inline-placeholder">
                  Complete before launch: [DESCRIBE THE CLINIC’S ACTUAL TERMS
                  UPDATE AND NOTICE PROCESS.]
                </p>
              </section>

              <section id="contact-information" className="privacy-policy-section">
                <h2>10. Contact information</h2>
                <p>
                  Questions about these terms should be directed to
                  <strong> [CLINIC LEGAL NAME]</strong> at
                  <strong> [MONITORED EMAIL ADDRESS]</strong> or
                  <strong> [POSTAL ADDRESS]</strong>.
                </p>
                <p>
                  The contact details currently displayed elsewhere on this
                  demonstration website are fictional placeholders, not actual
                  clinic contact information. Replace them with verified details
                  before launch.
                </p>
              </section>
            </div>

            <div className="privacy-policy-document-footer">
              <p>
                Demonstration legal content only. Clinic-specific terms and
                jurisdictional requirements require qualified legal review.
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
