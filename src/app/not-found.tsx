import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-xs font-semibold tracking-[0.14em] text-[#8B1E2D] uppercase">404</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-[#333333]">Page Not Found</h1>
      <p className="mt-3 text-sm text-[#5F5A54]">
        The cookware or page you looked for may have moved. Explore our full showroom catalog instead.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-full bg-[#8B1E2D] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#6B1622]"
      >
        Back to Home
      </Link>
    </div>
  );
}
