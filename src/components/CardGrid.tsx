import type { Person } from '../models/person'
import { PersonCard } from './PersonCard'

export function CardGrid({ people }: { people: Person[] }) {
  return (
    <div className="print-area">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {people.map((person) => (
          <PersonCard key={person.id} person={person} />
        ))}
      </div>
    </div>
  )
}
