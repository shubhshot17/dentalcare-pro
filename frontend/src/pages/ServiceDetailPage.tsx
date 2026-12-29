import { useParams } from 'react-router-dom';
import PlaceholderPage from '../components/PlaceholderPage';

function formatSlug(slug: string | undefined) {
  if (!slug) {
    return 'Service details';
  }

  return slug
    .split('-')
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(' ');
}

export default function ServiceDetailPage() {
  const { slug } = useParams();

  return (
    <PlaceholderPage
      title={formatSlug(slug)}
      path="/services/:slug"
      description="A dedicated treatment overview will explain the service, what to expect, and how to get started."
    />
  );
}
