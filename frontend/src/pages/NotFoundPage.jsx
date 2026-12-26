import { Link } from 'react-router-dom';
import { ArrowLeft, FileQuestion } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader.jsx';

function NotFoundPage() {
  return (
    <section>
      <PageHeader
        title="Page Not Found"
        description="The requested MediResource route does not exist or has been moved."
      />
      <div className="module-placeholder">
        <div className="module-placeholder__icon" aria-hidden="true">
          <FileQuestion size={22} strokeWidth={1.9} />
        </div>
        <h3 className="module-placeholder__title">404 — Route unavailable</h3>
        <p className="module-placeholder__text">
          Check the URL or return to the Dashboard to continue navigating the
          MediResource workspace.
        </p>
        <Link to="/" className="btn-primary-link">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Dashboard</span>
        </Link>
      </div>
    </section>
  );
}

export default NotFoundPage;
