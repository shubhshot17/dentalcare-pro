import { ArrowRight, Award, Clock3, ShieldCheck, Smile } from 'lucide-react';
import {
  Badge,
  Breadcrumbs,
  Container,
  DoctorProfileCard,
  FormInput,
  LoadingSpinner,
  OutlineButton,
  PageLoader,
  PrimaryButton,
  SectionHeading,
  SecondaryButton,
  ServiceCard,
  StatisticsCard,
  TestimonialCard,
  Textarea,
} from '../components/ui';

export default function ComponentShowcasePage() {
  return (
    <Container className="ui-showcase-page">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Components' },
        ]}
      />

      <SectionHeading
        className="ui-showcase-heading"
        eyebrow="DENTALCARE PRO / UI LIBRARY"
        title={<>Small details, <em>thoughtfully made.</em></>}
        description="A practical set of accessible, reusable building blocks, ready for the pages to come."
        level="h1"
      />

      <section className="ui-showcase-section" aria-labelledby="buttons-heading">
        <SectionHeading id="buttons-heading" eyebrow="01 / Actions" title="Buttons & badges" />
        <div className="ui-showcase-panel ui-action-samples">
          <PrimaryButton icon={<ArrowRight size={16} />}>Primary action</PrimaryButton>
          <SecondaryButton icon={<ArrowRight size={16} />}>Secondary action</SecondaryButton>
          <OutlineButton>Outline action</OutlineButton>
          <Badge variant="teal" icon={<ShieldCheck size={14} />}>Thoughtful care</Badge>
          <Badge variant="success">Available</Badge>
          <Badge variant="warning">Coming soon</Badge>
        </div>
      </section>

      <section className="ui-showcase-section" aria-labelledby="structure-heading">
        <SectionHeading id="structure-heading" eyebrow="02 / Structure" title="Section headings & containers" />
        <div className="ui-showcase-panel ui-layout-sample">
          <div className="ui-layout-demo">
            <SectionHeading
              eyebrow="A LITTLE MORE ROOM TO BREATHE"
              title={<>Care, made <em>personal.</em></>}
              description="Use a clear heading, a short supporting sentence, and a consistent content width."
            />
          </div>
          <div className="ui-container-sizes" aria-label="Container widths">
            <span className="ui-width-sample ui-width-sample--narrow">Narrow</span>
            <span className="ui-width-sample ui-width-sample--default">Default</span>
            <span className="ui-width-sample ui-width-sample--wide">Wide</span>
          </div>
        </div>
      </section>

      <section className="ui-showcase-section" aria-labelledby="cards-heading">
        <SectionHeading id="cards-heading" eyebrow="03 / Content" title="Cards" />
        <div className="ui-card-grid ui-card-grid--services">
          <ServiceCard
            title="Preventive care"
            description="Gentle, routine care designed to help maintain a healthy smile."
            icon={ShieldCheck}
            badge="FOUNDATION"
            to="/services/general-dentistry"
          />
          <ServiceCard
            title="Restorative care"
            description="Personal guidance and thoughtful options for your next step."
            icon={Smile}
            to="/services/dental-crowns-and-bridges"
          />
        </div>
        <div className="ui-card-grid ui-card-grid--details">
          <DoctorProfileCard
            name="Dr. Maya Bennett"
            specialty="General & preventive dentistry"
            bio="A steady, patient-first approach with time to listen and explain."
          />
          <TestimonialCard
            quote="The whole visit felt calm and considered. I knew what to expect at every step."
            author="Jordan M."
            detail="Patient"
            rating={5}
          />
          <StatisticsCard
            value="4.9 / 5"
            label="Patient experience"
            detail="Thoughtful care, every visit"
            icon={Award}
          />
          <StatisticsCard
            value="15 min"
            label="A little extra time"
            detail="For questions and conversation"
            icon={Clock3}
          />
        </div>
      </section>

      <section className="ui-showcase-section" aria-labelledby="forms-heading">
        <SectionHeading id="forms-heading" eyebrow="04 / Forms" title="Inputs & textarea" />
        <div className="ui-showcase-panel ui-form-sample">
          <FormInput
            label="Email address"
            type="email"
            placeholder="you@example.com"
            hint="We’ll only use this to respond to your request."
          />
          <Textarea
            label="How can we help?"
            placeholder="Share a little about what you need."
            rows={4}
            hint="A few details help us prepare for your visit."
          />
          <FormInput
            label="Phone number"
            type="tel"
            value="(555) 010-2040"
            readOnly
            error="This is an example of an accessible validation message."
          />
        </div>
      </section>

      <section className="ui-showcase-section" aria-labelledby="loading-heading">
        <SectionHeading id="loading-heading" eyebrow="05 / Feedback" title="Loading states" />
        <div className="ui-loader-grid">
          <div className="ui-showcase-panel ui-loader-example">
            <LoadingSpinner label="Checking availability…" />
          </div>
          <div className="ui-showcase-panel ui-loader-example">
            <PageLoader label="Loading your details…" />
          </div>
        </div>
      </section>

      <section className="ui-showcase-section ui-breadcrumb-section" aria-labelledby="breadcrumb-heading">
        <SectionHeading id="breadcrumb-heading" eyebrow="06 / Wayfinding" title="Breadcrumb navigation" />
        <div className="ui-showcase-panel">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Services', to: '/services' },
              { label: 'Preventive care' },
            ]}
          />
        </div>
      </section>
    </Container>
  );
}
