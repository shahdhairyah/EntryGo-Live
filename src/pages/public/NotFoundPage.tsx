import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <p className="font-display text-6xl font-bold text-sky-400">404</p>
      <h1 className="mt-2 font-display text-2xl font-bold text-white">Page Not Found</h1>
      <p className="mt-2 text-sm text-slate-400">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500"
      >
        Return Home
      </Link>
    </div>
  );
}
