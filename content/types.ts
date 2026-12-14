/**
 * Shared content types. Any string may contain a `[TODO ...]` marker; the UI renders
 * those as visible placeholders so missing facts are never silently invented.
 */

export type ProjectId = 'thesis' | 'regulens' | 'neurowatt';

export interface Link {
  label: string;
  /** `null` means the link is not available yet and is shown as a placeholder. */
  href: string | null;
  kind: 'github' | 'demo' | 'paper' | 'other';
}

export interface Media {
  kind: 'image' | 'video' | 'placeholder';
  /** Path under /public, e.g. /media/thesis.webm */
  src?: string;
  poster?: string;
  /** Text description, always shown as a caption for accessibility. */
  alt: string;
}

export interface Project {
  id: ProjectId;
  eyebrow: string;
  shortName: string;
  title: string;
  /** ≤ 15 words */
  oneLiner: string;
  /** ≤ 2 sentences */
  context: string;
  /** What I personally did, separated from team results. */
  myRole: string[];
  /** Up to 3 points */
  approach: string[];
  outcome: string[];
  stack: string[];
  /** Optional team note, e.g. "5-person team". */
  team?: string;
  badge?: string;
  media: Media;
  links: Link[];
}

export type SkillGroupId = 'frontend' | 'backend' | 'testing' | 'ai' | 'data';

export interface Skill {
  name: string;
  /** Projects where the skill was used. Empty means not yet confirmed. */
  usedIn: ProjectId[];
}

export interface SkillGroup {
  id: SkillGroupId;
  label: string;
  skills: Skill[];
}

export interface JourneyEntry {
  period: string;
  org: string;
  role: string;
  /** One transferable skill, one sentence. */
  takeaway: string;
}

export interface Profile {
  name: string;
  tagline: string;
  subtitle: string;
  location: string;
  email: string;
  linkedin: string;
  github: string;
  cvPath: string;
  siteTitle: string;
  siteDescription: string;
  contactHeadline: string;
  contactBody: string;
}
