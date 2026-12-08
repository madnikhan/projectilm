export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-10">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(212,175,55,0.18),_transparent_55%),radial-gradient(ellipse_at_bottom,_rgba(46,204,113,0.08),_transparent_50%)]"
      />
      <div className="relative z-10 w-full max-w-md">{children}</div>
    </div>
  );
}
