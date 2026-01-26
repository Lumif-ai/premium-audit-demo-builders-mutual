import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="text-center py-12">
      <h1 className="text-4xl font-semibold text-text-primary mb-4">404</h1>
      <p className="text-h2 text-text-muted mb-6">Page not found</p>
      <Link
        to="/dashboard"
        className="inline-block px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-hover font-medium text-body transition-colors"
      >
        Go to Dashboard
      </Link>
    </div>
  );
}
