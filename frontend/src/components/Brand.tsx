import { Link } from 'react-router-dom';

type BrandProps = {
  to?: string;
};

export default function Brand({ to = '/' }: BrandProps) {
  return (
    <Link className="brand" to={to} aria-label="DentalCare Pro home">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
          <path
            d="M12 3.25c-1.42 0-2.38.72-3.7.72-2.3 0-3.8 1.75-3.8 4.45 0 3.04 1.4 5.76 2.75 8.93.5 1.18.96 2.4 2.06 2.4 1.14 0 1.23-3.65 2.69-3.65s1.55 3.65 2.69 3.65c1.1 0 1.56-1.22 2.06-2.4 1.35-3.17 2.75-5.89 2.75-8.93 0-2.7-1.5-4.45-3.8-4.45-1.32 0-2.28-.72-3.7-.72Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="brand-name">
        DentalCare<span> Pro</span>
      </span>
    </Link>
  );
}
