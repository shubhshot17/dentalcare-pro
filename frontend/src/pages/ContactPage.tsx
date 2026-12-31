import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowUpRight,
  Check,
  Clock3,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { Reveal } from '../components/motion/Reveal';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { FaqAccordion } from '../components/ui/FaqAccordion';
import { FormInput, Textarea } from '../components/ui/FormFields';
import { submitContactEnquiry } from '../services/contactApi';

const openingHours = [
  { days: 'Monday – Friday', hours: '9:00 am – 5:00 pm' },
  { days: 'Saturday', hours: '9:00 am – 1:00 pm' },
  { days: 'Sunday', hours: 'Closed' },
];

const contactFormSchema = z.object({
  name: z.string()
    .trim()
    .min(2, 'Enter your name.')
    .max(100, 'Name must be 100 characters or fewer.'),
  email: z.string()
    .trim()
    .email('Enter a valid email address.')
    .max(254, 'Email address is too long.'),
  phone: z.string()
    .trim()
    .min(7, 'Enter a phone number with at least 7 digits.')
    .max(25, 'Phone number must be 25 characters or fewer.')
    .regex(/^[+()\d.\-\s]+$/, 'Use digits and standard phone punctuation only.')
    .refine((value) => (value.match(/\d/g)?.length ?? 0) >= 7, 'Enter a phone number with at least 7 digits.'),
  message: z.string()
    .trim()
    .min(10, 'Please share a little more detail (at least 10 characters).')
    .max(2000, 'Message must be 2,000 characters or fewer.'),
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

export default function ContactPage() {
  const [submitError, setSubmitError] = useState('');
  const [isSent, setIsSent] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      message: '',
    },
  });

  const submitEnquiry = handleSubmit(async (values) => {
    setSubmitError('');
    try {
      await submitContactEnquiry(values);
      setIsSent(true);
    } catch {
      setSubmitError(
        'We couldn’t send your message. The contact service may be unavailable. Your enquiry has not been received; please try again later.',
      );
    }
  });

  const sendAnotherMessage = () => {
    reset();
    setSubmitError('');
    setIsSent(false);
  };

  return (
    <div className="contact-page">
      <section className="contact-hero" aria-labelledby="contact-title">
        <div className="container contact-hero-inner">
          <Breadcrumbs
            className="contact-breadcrumbs"
            items={[
              { label: 'Home', to: '/' },
              { label: 'Contact' },
            ]}
          />
          <Reveal className="contact-hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> WE’RE HERE TO LISTEN</p>
            <h1 id="contact-title">Let’s make getting in touch <em>easy.</em></h1>
            <p>
              Questions about a visit or our services? Send us a note or use
              the demonstration contact details below. We’ll be glad to help
              you find the right next step.
            </p>
            <span className="contact-demo-label">All clinic details on this page are fictional demonstration information.</span>
          </Reveal>
        </div>
      </section>

      <section className="contact-main-section" aria-label="Contact details and enquiry form">
        <div className="container contact-main-grid">
          <Reveal className="contact-details-column">
            <div className="contact-section-heading">
              <p className="eyebrow"><span className="eyebrow-dot" /> CONTACT DETAILS</p>
              <h2>We’d love to hear from you.</h2>
              <p>These sample details are for demonstration only and do not identify a real clinic.</p>
            </div>

            <div className="contact-info-list">
              <a className="contact-info-card" href="tel:+15550100140">
                <span className="contact-info-icon"><Phone size={19} aria-hidden="true" /></span>
                <span className="contact-info-copy">
                  <span className="contact-info-label">Call our sample desk</span>
                  <span className="contact-info-value">+1 (555) 010-0140</span>
                  <span className="contact-info-note">Fictional demonstration number</span>
                </span>
              </a>
              <a className="contact-info-card" href="mailto:hello@example.com">
                <span className="contact-info-icon"><Mail size={19} aria-hidden="true" /></span>
                <span className="contact-info-copy">
                  <span className="contact-info-label">Email the sample clinic</span>
                  <span className="contact-info-value">hello@example.com</span>
                  <span className="contact-info-note">Fictional demonstration email</span>
                </span>
              </a>
              <div className="contact-info-card contact-address-card">
                <span className="contact-info-icon"><MapPin size={19} aria-hidden="true" /></span>
                <span className="contact-info-copy">
                  <span className="contact-info-label">Demonstration address</span>
                  <span className="contact-info-value">123 Example Avenue<br />Sample City, ST 00000</span>
                  <span className="contact-info-note">Fictional location · not a real clinic address</span>
                </span>
              </div>
            </div>

            <section className="contact-hours-card" aria-labelledby="contact-hours-title">
              <div className="contact-hours-heading">
                <span className="contact-hours-icon"><Clock3 size={17} aria-hidden="true" /></span>
                <h3 id="contact-hours-title">Sample opening hours</h3>
              </div>
              <p>Illustrative hours only; not live clinic availability.</p>
              <dl>
                {openingHours.map((row) => (
                  <div key={row.days}>
                    <dt>{row.days}</dt>
                    <dd>{row.hours}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </Reveal>

          <Reveal className="contact-form-card" animation="scale">
            {isSent ? (
              <div className="contact-success" role="status">
                <span className="contact-success-icon"><Check size={25} aria-hidden="true" /></span>
                <p className="eyebrow"><span className="eyebrow-dot" /> MESSAGE SENT</p>
                <h2>Thanks for reaching out.</h2>
                <p>
                  Your enquiry was successfully sent to the contact service.
                  The clinic team can follow up using the details you provided.
                </p>
                <button className="button button--outline" type="button" onClick={sendAnotherMessage}>
                  Send another message
                </button>
              </div>
            ) : (
              <>
                <div className="contact-form-heading">
                  <p className="eyebrow"><span className="eyebrow-dot" /> SEND AN ENQUIRY</p>
                  <h2>What can we help with?</h2>
                  <p>Leave a message and we’ll be in touch using your preferred contact details.</p>
                </div>
                <form className="contact-form" noValidate onSubmit={submitEnquiry}>
                  {submitError && <p className="contact-form-error" role="alert">{submitError}</p>}
                  <div className="contact-form-fields">
                    <FormInput
                      label="Name"
                      autoComplete="name"
                      placeholder="Your full name"
                      error={errors.name?.message}
                      {...register('name')}
                    />
                    <FormInput
                      label="Email address"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      error={errors.email?.message}
                      {...register('email')}
                    />
                    <FormInput
                      label="Phone number"
                      type="tel"
                      autoComplete="tel"
                      inputMode="tel"
                      placeholder="+1 (555) 010-0140"
                      error={errors.phone?.message}
                      {...register('phone')}
                    />
                    <Textarea
                      label="Message"
                      rows={5}
                      placeholder="Tell us what you’d like to know..."
                      hint="Please don’t include urgent medical concerns or sensitive health information."
                      error={errors.message?.message}
                      {...register('message')}
                    />
                  </div>
                  <button className="button button--primary contact-submit-button" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <span className="contact-submit-spinner" aria-hidden="true" />
                        Sending message…
                      </>
                    ) : (
                      <>
                        Send message <Send size={15} aria-hidden="true" />
                      </>
                    )}
                  </button>
                  <p className="contact-form-disclaimer">
                    Your message is sent to the contact API when submitted. It is not saved in this browser.
                  </p>
                </form>
              </>
            )}
          </Reveal>
        </div>
      </section>

      <section className="contact-location-section" aria-labelledby="contact-location-title">
        <div className="container contact-location-layout">
          <Reveal className="contact-location-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> FIND OUR SAMPLE CLINIC</p>
            <h2 id="contact-location-title">A location, for demonstration.</h2>
            <p>
              No real clinic location has been supplied. This illustration
              represents no real street, city, map pin, or route.
            </p>
            <div className="contact-location-address">
              <MapPin size={17} aria-hidden="true" />
              <span>123 Example Avenue, Sample City, ST 00000<br /><strong>Fictional demonstration location — not for navigation</strong></span>
            </div>
          </Reveal>
          <Reveal className="contact-map-panel" animation="fade">
            <div
              className="contact-map-illustration"
              role="img"
              aria-label="Abstract fictional map illustration. It does not show a real clinic or geographic location."
            >
              <span className="contact-map-road contact-map-road-one" aria-hidden="true" />
              <span className="contact-map-road contact-map-road-two" aria-hidden="true" />
              <span className="contact-map-road contact-map-road-three" aria-hidden="true" />
              <span className="contact-map-road contact-map-road-four" aria-hidden="true" />
              <span className="contact-map-block contact-map-block-one" aria-hidden="true" />
              <span className="contact-map-block contact-map-block-two" aria-hidden="true" />
              <span className="contact-map-block contact-map-block-three" aria-hidden="true" />
              <span className="contact-map-block contact-map-block-four" aria-hidden="true" />
              <span className="contact-map-pin"><MapPin size={20} aria-hidden="true" /></span>
              <span className="contact-map-caption">FICTIONAL DEMO LOCATION</span>
            </div>
            <p className="contact-map-disclaimer">Illustrative graphic only · no map provider or real geographic coordinates used</p>
          </Reveal>
        </div>
      </section>

      <FaqAccordion
        title="A few helpful things to know."
        description="Answers to common questions about contacting the clinic and planning a visit."
        eyebrow="COMMON QUESTIONS"
      />

      <section className="contact-cta-section">
        <Reveal className="container contact-cta-card">
          <div>
            <p className="eyebrow"><span className="eyebrow-dot" /> READY WHEN YOU ARE</p>
            <h2>Prefer to request a visit?</h2>
            <p>Share your preferred appointment details and the clinic can follow up to discuss availability.</p>
          </div>
          <Link className="button button--light" to="/appointments">
            Book an appointment <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </Reveal>
      </section>
    </div>
  );
}
