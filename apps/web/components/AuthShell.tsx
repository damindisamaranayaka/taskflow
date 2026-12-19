import Logo from '@/components/Logo';
import ThemeToggle from '@/components/ThemeToggle';

interface Props {
  title: string;
  subtitle: string;
  footer: React.ReactNode;
  children: React.ReactNode;
}

export default function AuthShell({ title, subtitle, footer, children }: Props) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-10">
      <div className="flex items-center justify-between">
        <Logo size={36} />
        <ThemeToggle />
      </div>
      <div className="mt-6 rounded-xl border border-line bg-panel p-6 sm:p-7">
        <h1 className="font-display text-xl font-semibold">{title}</h1>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>
        {children}
      </div>
      <p className="mt-5 text-center text-sm text-muted">{footer}</p>
    </main>
  );
}