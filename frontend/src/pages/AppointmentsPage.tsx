import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  Check,
  Clock3,
  UserRound,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { useForm, useWatch, type UseFormRegisterReturn } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { FaqAccordion } from '../components/ui/FaqAccordion';
import { FormInput } from '../components/ui/FormFields';
import { Reveal } from '../components/motion/Reveal';
import { dentalServices } from '../data/dentalServices';
import { featuredDoctors } from '../data/featuredDoctors';
import { submitAppointmentRequest } from '../services/appointmentApi';

const timeSlots = [
  { value: '09:00', label: '9:00 AM' },
  { value: '10:30', label: '10:30 AM' },
  { value: '13:00', label: '1:00 PM' },
  { value: '14:30', label: '2:30 PM' },
  { value: '16:00', label: '4:00 PM' },
];

const stepFields: (keyof AppointmentFormValues)[][] = [
  ['fullName', 'email', 'phone'],
  ['serviceSlug', 'doctorSlug', 'preferredDate', 'preferredTime'],
];

const stepLabels = ['Patient information', 'Appointment details', 'Review & confirm'];

function getLocalDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const appointmentFormSchema = z.object({
  fullName: z.string()
    .trim()
    .min(2, 'Enter your full name.')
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
  serviceSlug: z.string()
    .refine((slug) => dentalServices.some((service) => service.slug === slug), 'Choose a dental service.'),
  doctorSlug: z.string()
    .refine((slug) => featuredDoctors.some((doctor) => doctor.slug === slug), 'Choose a preferred doctor.'),
  preferredDate: z.string()
    .min(1, 'Choose a preferred date.')
    .refine((date) => !date || date >= getLocalDateString(), 'Choose today or a future date.'),
  preferredTime: z.string()
    .refine((time) => timeSlots.some((slot) => slot.value === time), 'Choose a preferred time.'),
});

type AppointmentFormValues = z.infer<typeof appointmentFormSchema>;

function formatPreferredDate(value: string) {
  if (!value) {
    return 'Not selected';
  }

  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(year, month - 1, day));
}

function SelectField({
  id,
  label,
  error,
  registration,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  registration: UseFormRegisterReturn;
  children: ReactNode;
}) {
  return (
    <div className={`ui-form-control${error ? ' has-error' : ''}`}>
      <label className="ui-form-label" htmlFor={id}>{label}</label>
      <select
        {...registration}
        id={id}
        className="ui-form-input appointment-select"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      >
        {children}
      </select>
      {error && <span className="ui-form-error" id={`${id}-error`}>{error}</span>}
    </div>
  );
}

export default function AppointmentsPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const shouldReduceMotion = useReducedMotion();
  const {
    register,
    trigger,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentFormSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      serviceSlug: '',
      doctorSlug: '',
      preferredDate: '',
      preferredTime: '',
    },
  });
  const formValues = useWatch({ control });
  const selectedService = dentalServices.find((service) => service.slug === formValues.serviceSlug);
  const selectedDoctor = featuredDoctors.find((doctor) => doctor.slug === formValues.doctorSlug);
  const selectedTime = timeSlots.find((slot) => slot.value === formValues.preferredTime);

  const goToNextStep = async () => {
    const isStepValid = await trigger(stepFields[currentStep], { shouldFocus: true });
    if (isStepValid) {
      setSubmitError('');
      setCurrentStep((step) => Math.min(step + 1, stepLabels.length - 1));
    }
  };

  const goToPreviousStep = () => {
    setSubmitError('');
    setCurrentStep((step) => Math.max(step - 1, 0));
  };

  const submitRequest = handleSubmit(async (values) => {
    setSubmitError('');
    try {
      await submitAppointmentRequest(values);
      setIsConfirmed(true);
    } catch {
      setSubmitError(
        'We couldn’t send your appointment request. The appointment service may be unavailable; your information has not been confirmed or booked. Please try again later.',
      );
    }
  });

  if (isConfirmed) {
    return (
      <div className="appointment-page">
        <section className="appointment-confirmation-section">
          <Reveal className="container appointment-confirmation">
            <span className="appointment-confirmation-icon"><Check size={30} aria-hidden="true" /></span>
            <p className="eyebrow"><span className="eyebrow-dot" /> REQUEST RECEIVED</p>
            <h1>Thank you, {formValues.fullName}.</h1>
            <p>
              Your appointment request was sent successfully. This is a request
              only—not a confirmed booking. The clinic will follow up using the
              contact information you provided.
            </p>
            <div className="appointment-confirmation-summary">
              <span>{selectedService?.title}</span>
              <span>{formatPreferredDate(formValues.preferredDate ?? '')} · {selectedTime?.label}</span>
            </div>
            <Link className="button button--primary" to="/">
              Return to home <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </Reveal>
        </section>
      </div>
    );
  }

  return (
    <div className="appointment-page">
      <section className="appointment-hero" aria-labelledby="appointment-title">
        <div className="container appointment-hero-inner">
          <Breadcrumbs
            className="appointment-breadcrumbs"
            items={[
              { label: 'Home', to: '/' },
              { label: 'Appointments' },
            ]}
          />
          <div className="appointment-hero-grid">
            <Reveal className="appointment-hero-copy">
              <p className="eyebrow"><span className="eyebrow-dot" /> A GOOD PLACE TO BEGIN</p>
              <h1 id="appointment-title">Let’s find a time to <em>talk.</em></h1>
              <p>
                Share a few details and your preferred appointment time. The
                clinic team can follow up to discuss availability and next steps.
              </p>
              <div className="appointment-demo-note" role="note">
                Demonstration form: clinic, provider and time-slot details are
                illustrative. A request is not a confirmed appointment.
              </div>
            </Reveal>
            <Reveal className="appointment-hero-aside" animation="fade">
              <span className="appointment-aside-icon"><CalendarCheck size={21} aria-hidden="true" /></span>
              <p className="appointment-aside-label">WHAT HAPPENS NEXT</p>
              <h2>A request, then a conversation.</h2>
              <p>
                Choose a preferred time, send your request and the clinic can
                follow up to confirm availability.
              </p>
              <span className="appointment-aside-footnote">No appointment is reserved until confirmed.</span>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="appointment-form-section" aria-label="Appointment request form">
        <div className="container appointment-form-layout">
          <div className="appointment-form-heading">
            <p className="eyebrow"><span className="eyebrow-dot" /> REQUEST AN APPOINTMENT</p>
            <h2>A few details to get started.</h2>
            <p>Complete each step. You can review and edit everything before submitting.</p>
          </div>

          <div className="appointment-form-card">
            <ol className="appointment-progress" aria-label="Appointment request steps">
              {stepLabels.map((label, index) => {
                const isComplete = index < currentStep;
                const isCurrent = index === currentStep;
                return (
                  <li
                    className={`appointment-progress-step${isComplete ? ' is-complete' : ''}${isCurrent ? ' is-current' : ''}`}
                    key={label}
                    aria-current={isCurrent ? 'step' : undefined}
                  >
                    <span className="appointment-progress-marker">
                      {isComplete ? <Check size={14} aria-hidden="true" /> : index + 1}
                    </span>
                    <span className="appointment-progress-label">{label}</span>
                  </li>
                );
              })}
            </ol>

            <form noValidate onSubmit={submitRequest}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={currentStep}
                  className="appointment-step-content"
                  initial={shouldReduceMotion ? false : { opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, x: -12 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: 'easeOut' }}
                >
                  {currentStep === 0 && (
                    <section aria-labelledby="patient-step-title">
                      <p className="appointment-step-count">STEP 01 / 03</p>
                      <h3 id="patient-step-title">Patient information</h3>
                      <p className="appointment-step-description">
                        How can the clinic reach you about your request?
                      </p>
                      <div className="appointment-fields">
                        <FormInput
                          label="Full name"
                          autoComplete="name"
                          placeholder="e.g. Alex Morgan"
                          error={errors.fullName?.message}
                          {...register('fullName')}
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
                      </div>
                    </section>
                  )}

                  {currentStep === 1 && (
                    <section aria-labelledby="details-step-title">
                      <p className="appointment-step-count">STEP 02 / 03</p>
                      <h3 id="details-step-title">Appointment details</h3>
                      <p className="appointment-step-description">
                        Choose a service and share a preferred date and time.
                      </p>
                      <div className="appointment-fields">
                        <SelectField
                          id="serviceSlug"
                          label="Dental service"
                          error={errors.serviceSlug?.message}
                          registration={register('serviceSlug')}
                        >
                          <option value="">Select a service</option>
                          {dentalServices.map((service) => (
                            <option value={service.slug} key={service.slug}>{service.title}</option>
                          ))}
                        </SelectField>

                        <SelectField
                          id="doctorSlug"
                          label="Preferred doctor"
                          error={errors.doctorSlug?.message}
                          registration={register('doctorSlug')}
                        >
                          <option value="">Select a fictional demo doctor</option>
                          {featuredDoctors.map((doctor) => (
                            <option value={doctor.slug} key={doctor.slug}>
                              {doctor.name} — fictional sample
                            </option>
                          ))}
                        </SelectField>

                        <FormInput
                          label="Preferred date"
                          type="date"
                          min={getLocalDateString()}
                          hint="This is a preferred date, not a confirmed booking."
                          error={errors.preferredDate?.message}
                          {...register('preferredDate')}
                        />

                        <SelectField
                          id="preferredTime"
                          label="Preferred time"
                          error={errors.preferredTime?.message}
                          registration={register('preferredTime')}
                        >
                          <option value="">Select a demonstration time</option>
                          {timeSlots.map((slot) => (
                            <option value={slot.value} key={slot.value}>{slot.label}</option>
                          ))}
                        </SelectField>
                      </div>
                    </section>
                  )}

                  {currentStep === 2 && (
                    <section aria-labelledby="review-step-title">
                      <p className="appointment-step-count">STEP 03 / 03</p>
                      <h3 id="review-step-title">Review your request</h3>
                      <p className="appointment-step-description">
                        Check your details before sending the appointment request.
                      </p>
                      <div className="appointment-review">
                        <section className="appointment-review-group" aria-labelledby="review-patient-title">
                          <div className="appointment-review-heading">
                            <h4 id="review-patient-title"><UserRound size={16} aria-hidden="true" /> Patient information</h4>
                            <button type="button" className="appointment-edit-button" onClick={() => setCurrentStep(0)}>
                              Edit
                            </button>
                          </div>
                          <dl>
                            <div><dt>Full name</dt><dd>{formValues.fullName}</dd></div>
                            <div><dt>Email</dt><dd>{formValues.email}</dd></div>
                            <div><dt>Phone</dt><dd>{formValues.phone}</dd></div>
                          </dl>
                        </section>
                        <section className="appointment-review-group" aria-labelledby="review-details-title">
                          <div className="appointment-review-heading">
                            <h4 id="review-details-title"><Clock3 size={16} aria-hidden="true" /> Appointment details</h4>
                            <button type="button" className="appointment-edit-button" onClick={() => setCurrentStep(1)}>
                              Edit
                            </button>
                          </div>
                          <dl>
                            <div><dt>Service</dt><dd>{selectedService?.title}</dd></div>
                            <div><dt>Preferred doctor</dt><dd>{selectedDoctor?.name} <span>(fictional demo profile)</span></dd></div>
                            <div><dt>Preferred date</dt><dd>{formatPreferredDate(formValues.preferredDate ?? '')}</dd></div>
                            <div><dt>Preferred time</dt><dd>{selectedTime?.label}</dd></div>
                          </dl>
                        </section>
                      </div>
                      <p className="appointment-review-note">
                        Your preferred date and time are requests only. The clinic
                        must confirm availability before an appointment is booked.
                      </p>
                      {submitError && <p className="appointment-submit-error" role="alert">{submitError}</p>}
                    </section>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="appointment-form-navigation">
                {currentStep > 0 ? (
                  <button
                    className="button button--outline"
                    type="button"
                    onClick={goToPreviousStep}
                    disabled={isSubmitting}
                  >
                    <ArrowLeft size={15} aria-hidden="true" /> Back
                  </button>
                ) : (
                  <span className="appointment-navigation-spacer" />
                )}
                {currentStep < stepLabels.length - 1 ? (
                  <button
                    className="button button--primary"
                    type="button"
                    onClick={goToNextStep}
                  >
                    Continue <ArrowRight size={16} aria-hidden="true" />
                  </button>
                ) : (
                  <button className="button button--primary" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <span className="appointment-submit-spinner" aria-hidden="true" />
                        Sending request…
                      </>
                    ) : (
                      <>
                        Submit Appointment Request <ArrowUpRight size={16} aria-hidden="true" />
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>

            <p className="appointment-privacy-note">
              Your information is sent to the appointment API when you submit.
              It is not stored in this browser.
            </p>
          </div>
        </div>
      </section>

      <FaqAccordion
        title="Questions before you request a visit?"
        description="A few answers about booking, preparing for your first visit, and choosing a dentist."
        eyebrow="APPOINTMENT QUESTIONS"
      />
    </div>
  );
}
