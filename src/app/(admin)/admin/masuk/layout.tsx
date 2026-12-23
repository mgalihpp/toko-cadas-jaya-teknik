export default function AdminLoginLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 flex-col lg:mx-auto lg:my-10 lg:w-full lg:max-w-[440px] lg:flex-none lg:overflow-hidden lg:rounded-2xl lg:bg-ink-50 lg:shadow-[0_8px_40px_rgba(10,40,70,.14)]">
      {children}
    </main>
  );
}
