import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div className="min-h-screen flex items-center justify-center bg-white dark:bg-dark-950 p-4">
    <div className="text-center">
      <h1 className="text-8xl font-bold bg-gradient-to-r from-primary-500 to-violet-600 bg-clip-text text-transparent mb-4">404</h1>
      <h2 className="text-2xl font-semibold text-dark-800 dark:text-dark-200 mb-2">Page Not Found</h2>
      <p className="text-dark-500 mb-8">The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn-primary inline-flex items-center gap-2">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
        Back to Chat
      </Link>
    </div>
  </div>
);

export default NotFoundPage;
