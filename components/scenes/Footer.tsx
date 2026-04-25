import { ExternalLink } from 'lucide-react';

const GITHUB_URL = 'https://github.com/bomardchavit/WebDevFinal-Parley';
// TODO: fill in after production deploy.
const DEPLOY_URL = '#';

function FooterLink({
  href,
  children,
  external = true,
}: {
  href: string;
  children: React.ReactNode;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="group inline-flex items-center gap-1.5 font-sans text-[14px] text-paper/80 hover:text-paper transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent rounded-sm"
    >
      <span className="underline underline-offset-2 decoration-hairline group-hover:decoration-accent decoration-1">
        {children}
      </span>
      {external && (
        <ExternalLink size={12} className="text-muted shrink-0" aria-hidden />
      )}
    </a>
  );
}

export default function Footer() {
  return (
    <footer className="relative text-paper border-t border-muted/30 py-16 px-6" id="footer">
      <div className="mx-auto max-w-[1100px]">
        <div className="grid grid-cols-1 md:grid-cols-[280px_1fr_240px] gap-10 md:gap-12">
          {/* Column 1 — brand */}
          <div>
            <p className="font-serif text-[24px] text-paper leading-none mb-3">PARLEY</p>
            <p className="font-sans text-[13px] text-muted leading-[1.55]">
              An interactive showcase of a conceptual AI co-pilot for legal negotiations.
            </p>
          </div>

          {/* Column 2 — stack */}
          <div>
            <p className="font-sans text-[12px] uppercase tracking-[0.16em] text-muted mb-3">
              Stack
            </p>
            <p className="font-mono text-[13px] text-paper/80 leading-[1.7]">
              Next.js 14 · TypeScript · Tailwind · Framer Motion
            </p>
            <p className="font-mono text-[13px] text-paper/80 leading-[1.7]">
              Gemini 2.5 Flash · CourtListener · Neon Postgres + pgvector · Vercel
            </p>
          </div>

          {/* Column 3 — links */}
          <div>
            <p className="font-sans text-[12px] uppercase tracking-[0.16em] text-muted mb-3">
              Links
            </p>
            <ul className="flex flex-col gap-2">
              <li>
                <FooterLink href={GITHUB_URL}>GitHub repo</FooterLink>
              </li>
              <li>
                <FooterLink href="/Parley_PRD_v2.docx" external={false}>
                  PRD (v2.0)
                </FooterLink>
              </li>
              {DEPLOY_URL !== '#' && (
                <li>
                  <FooterLink href={DEPLOY_URL}>Vercel deploy</FooterLink>
                </li>
              )}
            </ul>
          </div>
        </div>

        <hr className="border-muted/20 my-10" />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="font-sans text-[12px] text-muted">
            &copy; 2026 — Course project. Conceptual product, not a real service.
          </p>
          <p className="font-serif italic text-[12px] text-muted">Built with intent.</p>
        </div>
      </div>
    </footer>
  );
}
