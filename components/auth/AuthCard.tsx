import Link from "next/link";

interface AuthCardProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footerText: string;
  footerLinkText: string;
  footerHref: string;
}

export default function AuthCard({
  title,
  subtitle,
  children,
  footerText,
  footerLinkText,
  footerHref,
}: AuthCardProps) {
  return (
    <div className="w-full max-w-md mx-auto">
      <div className="glass-panel rounded-3xl p-6 md:p-8">
        <h1 className="text-2xl md:text-3xl font-bold text-white">{title}</h1>
        <p className="mt-2 text-sm text-blue-100/75">{subtitle}</p>

        <div className="mt-6">{children}</div>

        <p className="mt-6 text-sm text-blue-100/75">
          {footerText}{" "}
          <Link className="text-cyan-300 hover:text-cyan-200" href={footerHref}>
            {footerLinkText}
          </Link>
        </p>
      </div>
    </div>
  );
}
