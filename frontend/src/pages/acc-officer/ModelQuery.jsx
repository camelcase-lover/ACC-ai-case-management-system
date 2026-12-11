import { Link } from 'react-router-dom'

const AI_CHECKS = [
  {
    title: 'Missing complaint information',
    description: 'Highlights missing intake details, missing supporting evidence, and useful follow-up questions.',
  },
  {
    title: 'Complaint classification',
    description: 'Summarizes the main allegation, related categories, named organizations, and confidence for officer review.',
  },
  {
    title: 'Financial information',
    description: 'Finds documented payments, amounts, dates, references, and the evidence source for each finding.',
  },
  {
    title: 'Evidence differences',
    description: 'Points out conflicts between the complaint and documents, with the relevant source and context.',
  },
  {
    title: 'Investigation summary',
    description: 'Brings together the complaint, evidence, financial findings, missing details, and areas for follow-up.',
  },
]

export default function ModelQuery() {
  return (
    <div className="flex flex-col gap-xl">
      <div className="flex flex-wrap items-end justify-between gap-md">
        <div>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-background">AI evaluation checks</h1>
          <p className="mt-xs font-body text-body-md text-on-background/70">Five checks help officers review complaint details and supporting evidence.</p>
        </div>
        <Link to="/officer/tasks" className="font-body text-body-md text-on-background underline underline-offset-4">Back to tasks</Link>
      </div>
      <section className="bg-surface p-lg md:p-xl">
        <p className="mb-lg font-label text-label-sm uppercase text-on-background/70">{AI_CHECKS.length} checks</p>
        <ol className="flex list-decimal flex-col gap-lg pl-lg">
          {AI_CHECKS.map((check) => (
            <li key={check.title} className="border-t border-divider pt-md">
              <h2 className="font-label text-label-md text-on-surface">{check.title}</h2>
              <p className="mt-xs font-body text-body-md text-on-surface/70">{check.description}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
