import { Link } from 'react-router-dom';
export default function NotFoundPage() { return <div className="empty-page"><p className="eyebrow">ZOESOMA</p><h1>Page not found</h1><p>That mobile workspace is not available for this account.</p><Link to="/" className="primary-button">Back to dashboard</Link></div>; }
