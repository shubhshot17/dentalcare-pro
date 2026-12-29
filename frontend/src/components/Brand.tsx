import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

type BrandProps = {
  to?: string;
};

export default function Brand({ to = '/' }: BrandProps) {
  return (
    <Link className="brand" to={to} aria-label="DentalCare Pro home">
      <span className="brand-mark" aria-hidden="true">
        <Sparkles size={19} strokeWidth={1.8} />
      </span>
      <span className="brand-name">
        DentalCare<span>Pro</span>
      </span>
    </Link>
  );
}
