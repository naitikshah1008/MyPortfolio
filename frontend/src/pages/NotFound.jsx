import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="container page max-w-3xl">
    <p className="eyebrow">404</p>
    <h1 className="page-title mt-3">Page not found</h1>
    <p className="page-lead">
      The page you&apos;re looking for doesn&apos;t exist or has moved.
    </p>
    <div className="mt-8 flex flex-wrap gap-3">
      <Link to="/" className="btn-primary">
        Go home
      </Link>
      <Link to="/projects" className="btn-secondary">
        See projects
      </Link>
    </div>
  </div>
);

export default NotFound;
