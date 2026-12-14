/** Section order, used by the nav, the progress rail and corner labels. */
export const sections = [
  { id: 'hero', label: 'Intro' },
  { id: 'thesis', label: 'Thesis' },
  { id: 'regulens', label: 'ReguLens' },
  { id: 'neurowatt', label: 'Neurowatt' },
  { id: 'skills', label: 'Skills' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
] as const;

export type SectionId = (typeof sections)[number]['id'];

export const navLinks = [
  { href: '#thesis', label: 'Work' },
  { href: '#journey', label: 'Journey' },
  { href: '#contact', label: 'Contact' },
] as const;
