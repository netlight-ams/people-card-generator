import type { Person } from '../models/person'

const PUBLIC_BASE_URL = import.meta.env.BASE_URL

function publicAssetUrl(path: string): string {
  return `${PUBLIC_BASE_URL}${path}`
}

function roleIconSrc(role: Person['role']): string {
  switch (role) {
    case 'Engagement Search':
      return publicAssetUrl('images/icons/megaphone.png')
    case 'Talent Search':
      return publicAssetUrl('images/icons/people.png')
    case 'Consultant':
      return publicAssetUrl('images/icons/computer.png')
    default:
      return publicAssetUrl('images/icons/boid.png')
  }
}

function formatHumanDate(isoDate: string): string {
  // Avoid timezone shifting by anchoring at midnight.
  const date = new Date(`${isoDate}T00:00:00`)
  if (Number.isNaN(date.getTime())) return isoDate

  const month = new Intl.DateTimeFormat('en-GB', { month: 'short' }).format(date)
  const year = new Intl.DateTimeFormat('en-GB', { year: '2-digit' }).format(date)

  return `${month} '${year}`
}

export function PersonCard({ person }: { person: Person }) {
  return (
    <div
      className="print-card h-[273px] w-[242px] overflow-hidden border-4 border-[#A29AFF] bg-white bg-cover bg-center"
      style={{ backgroundImage: `url(${publicAssetUrl(person.background)})` }}
    >
      <div className="h-full w-full my-[8px] gap-[10px] text-center">
        <div className='flex flex-col gap-[8px]'>
          <div className="flex items-center justify-center gap-[8px] text-[10px] text-gray-700">
            <img
              src={roleIconSrc(person.role)}
              alt=""
              className="h-[27px] w-[27px]"
              aria-hidden="true"
            />
            <span>{person.role}</span>
          </div>
          <div className='flex flex-col gap-[3px]'>
            <div className="text-[17px] font-bold text-gray-900">{person.name}</div>
            <div className="text-[10px] text-[#4846BF]">
              <span>since</span> {formatHumanDate(person.startDate)}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
