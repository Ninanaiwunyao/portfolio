import type { SkillGroup } from './types';

/**
 * Skill list from PRD 3.3. [TODO] Nina to confirm the list before launch.
 * `usedIn` only links projects where the PRD confirms the skill was used.
 */
export const skillGroups: SkillGroup[] = [
  {
    id: 'frontend',
    label: 'Front-end',
    skills: [
      { name: 'TypeScript', usedIn: ['neurowatt'] },
      { name: 'React', usedIn: [] },
      { name: 'Next.js', usedIn: [] },
      { name: 'Data visualisation', usedIn: ['regulens'] },
    ],
  },
  {
    id: 'backend',
    label: 'Back-end',
    skills: [
      { name: 'Python', usedIn: [] },
      { name: 'FastAPI', usedIn: [] },
      { name: 'Flask', usedIn: [] },
      { name: 'REST API design', usedIn: [] },
      { name: 'SQL', usedIn: [] },
      { name: 'PostgreSQL', usedIn: [] },
    ],
  },
  {
    id: 'testing',
    label: 'Testing & DevOps',
    skills: [
      { name: 'Playwright', usedIn: ['thesis'] },
      { name: 'pytest', usedIn: [] },
      { name: 'Docker', usedIn: [] },
      { name: 'GitHub Actions', usedIn: ['neurowatt'] },
      { name: 'GitLab CI', usedIn: ['neurowatt'] },
    ],
  },
  {
    id: 'ai',
    label: 'AI',
    skills: [
      { name: 'Gemini API', usedIn: ['thesis'] },
      { name: 'Vision-language models', usedIn: ['thesis'] },
    ],
  },
  {
    id: 'data',
    label: 'Data',
    skills: [{ name: 'Pandas', usedIn: [] }],
  },
];
