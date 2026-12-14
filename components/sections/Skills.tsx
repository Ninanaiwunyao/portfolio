'use client';

import { useState } from 'react';
import { skillGroups } from '@/content/skills';
import { projects } from '@/content/projects';
import type { SkillGroupId } from '@/content/types';
import { TodoMark } from '@/components/ui/Rich';
import { CornerLabel } from '@/components/ui/CornerLabel';

const projectName = Object.fromEntries(projects.map((p) => [p.id, p.shortName]));

type Filter = 'all' | SkillGroupId;

export function Skills() {
  const [filter, setFilter] = useState<Filter>('all');
  const visible = filter === 'all' ? skillGroups : skillGroups.filter((g) => g.id === filter);

  const filters: { id: Filter; label: string }[] = [
    { id: 'all', label: 'All' },
    ...skillGroups.map((g) => ({ id: g.id, label: g.label })),
  ];

  return (
    <section id="skills" aria-labelledby="skills-title" className="section-y border-rule border-t">
      <div className="container-page">
        <CornerLabel>04 / Skills</CornerLabel>
        <h2 id="skills-title" className="text-h2 mt-4 font-serif">
          Skills, and where I used them
        </h2>

        <div
          role="group"
          aria-label="Filter skills by category"
          className="mt-10 flex flex-wrap gap-2"
        >
          {filters.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(f.id)}
                className={`label rounded-[2px] border px-3 py-2 transition-colors duration-200 ${
                  active
                    ? 'border-ink bg-ink text-paper'
                    : 'border-rule text-ink hover:border-ink hover:bg-signal-soft'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((group) => (
            <div key={group.id}>
              <h3 className="label border-ink border-b pb-3">{group.label}</h3>
              <ul className="divide-rule divide-y">
                {group.skills.map((skill) => (
                  <li
                    key={skill.name}
                    className="hover:bg-signal-soft flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 transition-colors duration-200"
                  >
                    <span>{skill.name}</span>
                    <span className="label text-ink-muted text-[0.7rem]">
                      {skill.usedIn.length > 0 ? (
                        <>Used in: {skill.usedIn.map((id) => projectName[id]).join(' · ')}</>
                      ) : (
                        <TodoMark>[TODO where used]</TodoMark>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
