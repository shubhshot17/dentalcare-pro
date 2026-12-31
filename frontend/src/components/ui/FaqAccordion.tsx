import { ChevronDown } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { StaggerGroup, StaggerItem } from '../motion/Stagger';
import { frequentlyAskedQuestions, type FrequentlyAskedQuestion } from '../../data/frequentlyAskedQuestions';

interface FaqAccordionProps {
  items?: readonly FrequentlyAskedQuestion[];
  title?: string;
  description?: string;
  eyebrow?: string;
  className?: string;
}

export function FaqAccordion({
  items = frequentlyAskedQuestions,
  title = 'Frequently asked questions',
  description = 'A few helpful details to make planning your dental visit easier.',
  eyebrow = 'HERE TO HELP',
  className = '',
}: FaqAccordionProps) {
  const componentId = useId();
  const [openQuestionId, setOpenQuestionId] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const duration = shouldReduceMotion ? 0 : 0.28;

  return (
    <section className={`faq-section ${className}`.trim()} aria-labelledby={`${componentId}-title`}>
      <div className="container faq-section-inner">
        <div className="faq-section-heading">
          <p className="eyebrow"><span className="eyebrow-dot" /> {eyebrow}</p>
          <h2 id={`${componentId}-title`}>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        <StaggerGroup className="faq-accordion-list" amount={0.12}>
          {items.map((item) => {
            const isOpen = openQuestionId === item.id;
            const questionId = `${componentId}-question-${item.id}`;
            const panelId = `${componentId}-panel-${item.id}`;

            return (
              <StaggerItem className="faq-accordion-item" key={item.id}>
                <h3 className="faq-accordion-heading">
                  <button
                    className="faq-accordion-trigger"
                    id={questionId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenQuestionId(isOpen ? null : item.id)}
                  >
                    <span>{item.question}</span>
                    <motion.span
                      className="faq-accordion-icon"
                      aria-hidden="true"
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration }}
                    >
                      <ChevronDown size={19} />
                    </motion.span>
                  </button>
                </h3>
                <motion.div
                  className="faq-accordion-panel"
                  id={panelId}
                  role="region"
                  aria-labelledby={questionId}
                  aria-hidden={!isOpen}
                  inert={!isOpen}
                  initial={false}
                  animate={{
                    height: isOpen ? 'auto' : 0,
                    opacity: isOpen ? 1 : 0,
                  }}
                  transition={{
                    height: { duration, ease: 'easeInOut' },
                    opacity: { duration: shouldReduceMotion ? 0 : 0.18 },
                  }}
                >
                  <div className="faq-accordion-answer">
                    <p>{item.answer}</p>
                    {item.link && (
                      <Link className="faq-accordion-link" to={item.link.to}>
                        {item.link.label}
                      </Link>
                    )}
                  </div>
                </motion.div>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}
