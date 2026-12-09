import { Link } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";

const NotFound = () => (
  <div className="min-h-screen pt-24 pb-12">
    <div className="container text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
        404
      </p>
      <h1 className="text-4xl font-bold font-display mb-4">Page Not Found</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">
        The page you're looking for doesn't exist or has moved.
      </p>
      <Link to="/" className="btn-primary inline-flex items-center gap-2">
        <FiArrowLeft /> Back to Home
      </Link>
    </div>
  </div>
);

export default NotFound;
