// src/pages/NotFound.jsx
import { Link } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';

const NotFound = () => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
    <p className="rounded-2xl bg-[#09090B] px-5 py-2 text-5xl font-black text-[#FACC15] shadow-md">
      404
    </p>
    <h1 className="mt-5 text-xl font-extrabold text-[#111113]">Page not found</h1>
    <p className="mt-1.5 max-w-sm text-sm text-stone-500">
      The page you're looking for doesn't exist or has moved.
    </p>
    <Link to="/" className="mt-6">
      <Button>Back to home →</Button>
    </Link>
  </div>
);

export default NotFound;
