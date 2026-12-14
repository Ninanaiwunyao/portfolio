import type { Project } from './types';

/**
 * Facts come from PRD section 7.1. Anything not confirmed by Nina stays as a [TODO] marker.
 */
export const projects: Project[] = [
  {
    id: 'thesis',
    eyebrow: 'Chapter 01',
    shortName: 'Thesis',
    title: 'Zero-shot visual testing of dynamic web UIs',
    oneLiner: 'Using a vision model to spot broken interfaces without any training data.',
    context:
      'Visual bugs such as overlapping elements or overflowing text are easy for people to see and hard for scripted tests to catch. My MSc thesis asks whether a general vision model can find them with no task-specific training.',
    myRole: ['[TODO confirm wording] Designed and built the whole research pipeline.'],
    approach: [
      'Asked Gemini 3.1 Flash-Lite, through the Gemini API, to flag UI defects zero-shot.',
      'Used the model as-is through the API, without changing its architecture.',
      '[TODO confirm how Playwright, Node.js and FFmpeg fit into the pipeline]',
    ],
    outcome: ['[TODO detection accuracy, number of pages tested, etc.]'],
    stack: ['Gemini API', 'Playwright', 'Node.js', 'FFmpeg'],
    media: {
      kind: 'placeholder',
      alt: '[TODO screenshot or short video of detection results]',
    },
    links: [
      { label: 'GitHub', href: null, kind: 'github' },
      { label: 'Thesis PDF', href: null, kind: 'paper' },
    ],
  },
  {
    id: 'regulens',
    eyebrow: 'Chapter 02',
    shortName: 'ReguLens',
    title: 'ReguLens',
    oneLiner: 'A regulatory dashboard built in a hackathon that won a Special Prize.',
    context:
      'ReguLens is a dashboard built at the UKFinnovator 2026 hackathon, which was themed around the FCA. We were a team of five.',
    myRole: ['Built all of the front end on my own.', 'Built all of the data visualisation.'],
    approach: ['[TODO up to 3 points on how the dashboard was built]'],
    outcome: ['Special Prize, UKFinnovator 2026.'],
    stack: ['[TODO front-end framework]', '[TODO chart library]'],
    team: '5-person team',
    badge: 'UKFinnovator 2026 · Special Prize',
    media: {
      kind: 'placeholder',
      alt: '[TODO dashboard screenshot or video]',
    },
    links: [
      { label: 'GitHub', href: null, kind: 'github' },
      { label: 'Live demo', href: null, kind: 'demo' },
    ],
  },
  {
    id: 'neurowatt',
    eyebrow: 'Chapter 03',
    shortName: 'Neurowatt',
    title: 'Neurowatt — GPU compute platform',
    oneLiner: 'Joined a Taiwanese start-up at founding and helped ship its first product.',
    context:
      'Neurowatt is a start-up in Taiwan that sells NVIDIA GPU compute. I joined while the company was being founded and was there for the product going from zero to launch.',
    myRole: [
      'Built the front-end interface of the GPU compute platform.',
      'Wrote API tests and set up CI with GitHub Actions and GitLab CI.',
      "Wrote a daily keyword news-scraping script that feeds the company's finance GPT to produce reports.",
    ],
    approach: [
      'All of the products are written in TypeScript.',
      '[TODO up to 2 more points on how the platform was built and tested]',
    ],
    outcome: ['[TODO launch date, users or other public figures]'],
    stack: ['TypeScript', 'GitHub Actions', 'GitLab CI'],
    media: {
      kind: 'placeholder',
      alt: '[TODO platform screenshot; if confidential, use a 3D illustration instead]',
    },
    links: [{ label: 'Website', href: null, kind: 'other' }],
  },
];
