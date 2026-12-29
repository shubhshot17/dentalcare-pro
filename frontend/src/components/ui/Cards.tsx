import {
  ArrowRight,
  BadgeCheck,
  Heart,
  Sparkles,
  Star,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { HoverSurface } from '../motion/HoverSurface';

export interface ServiceCardProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  badge?: string;
  to?: string;
  actionLabel?: string;
}

export function ServiceCard({
  title,
  description,
  icon: Icon = Sparkles,
  badge,
  to,
  actionLabel = 'Explore service',
}: ServiceCardProps) {
  return (
    <HoverSurface className="ui-card-motion">
      <article className="ui-card ui-service-card">
        <span className="ui-card-icon"><Icon size={21} strokeWidth={1.7} aria-hidden="true" /></span>
        {badge && <span className="ui-service-badge">{badge}</span>}
        <h3>{title}</h3>
        <p>{description}</p>
        {to && (
          <Link className="ui-card-link" to={to}>
            {actionLabel} <ArrowRight size={15} aria-hidden="true" />
          </Link>
        )}
      </article>
    </HoverSurface>
  );
}

export interface DoctorProfileCardProps {
  name: string;
  specialty: string;
  bio: string;
  imageUrl?: string;
  imageAlt?: string;
  initials?: string;
  to?: string;
}

export function DoctorProfileCard({
  name,
  specialty,
  bio,
  imageUrl,
  imageAlt = `${name} portrait`,
  initials,
  to,
}: DoctorProfileCardProps) {
  const avatarText = initials ?? name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <HoverSurface className="ui-card-motion">
      <article className="ui-card ui-doctor-card">
        {imageUrl ? (
          <img className="ui-doctor-image" src={imageUrl} alt={imageAlt} loading="lazy" />
        ) : (
          <div className="ui-doctor-avatar" aria-hidden="true">{avatarText}</div>
        )}
        <div className="ui-doctor-copy">
          <p className="ui-card-overline">YOUR CARE TEAM</p>
          <h3>{name}</h3>
          <p className="ui-doctor-specialty">{specialty}</p>
          <p>{bio}</p>
          {to && <Link className="ui-card-link" to={to}>View profile <ArrowRight size={15} aria-hidden="true" /></Link>}
        </div>
      </article>
    </HoverSurface>
  );
}

export interface TestimonialCardProps {
  quote: string;
  author: string;
  detail?: string;
  rating?: number;
  icon?: ReactNode;
}

export function TestimonialCard({
  quote,
  author,
  detail,
  rating = 5,
  icon = <Heart size={17} aria-hidden="true" />,
}: TestimonialCardProps) {
  const safeRating = Math.max(0, Math.min(5, Math.round(rating)));

  return (
    <HoverSurface className="ui-card-motion">
      <article className="ui-card ui-testimonial-card">
        <div className="ui-testimonial-top">
          <span className="ui-card-icon">{icon}</span>
          <span className="ui-stars" role="img" aria-label={`${safeRating} out of 5 stars`}>
            {Array.from({ length: 5 }, (_, index) => (
              <Star className={index < safeRating ? 'is-filled' : ''} key={index} size={14} aria-hidden="true" />
            ))}
          </span>
        </div>
        <blockquote>“{quote}”</blockquote>
        <div className="ui-testimonial-author">
          <strong>{author}</strong>
          {detail && <span>{detail}</span>}
        </div>
      </article>
    </HoverSurface>
  );
}

export interface StatisticsCardProps {
  value: string | number;
  label: string;
  detail?: string;
  icon?: LucideIcon;
}

export function StatisticsCard({
  value,
  label,
  detail,
  icon: Icon = TrendingUp,
}: StatisticsCardProps) {
  return (
    <HoverSurface className="ui-card-motion">
      <article className="ui-card ui-statistics-card">
        <span className="ui-card-icon"><Icon size={19} aria-hidden="true" /></span>
        <strong className="ui-statistics-value">{value}</strong>
        <span className="ui-statistics-label">{label}</span>
        {detail && <span className="ui-statistics-detail">{detail}</span>}
        <BadgeCheck className="ui-statistics-mark" size={17} aria-hidden="true" />
      </article>
    </HoverSurface>
  );
}
