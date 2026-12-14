import { navLinks } from '@/content/sections';
import { profile } from '@/content/profile';

export function Nav() {
  return (
    <header className="border-rule/70 bg-paper/85 fixed inset-x-0 top-0 z-40 border-b backdrop-blur-md">
      <nav aria-label="Primary" className="container-page flex h-14 items-center justify-between">
        <a href="#hero" className="font-serif text-lg tracking-tight">
          {profile.name}
        </a>
        <ul className="flex items-center gap-5 sm:gap-8">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="label text-ink hover:text-signal-deep transition-colors duration-200"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
