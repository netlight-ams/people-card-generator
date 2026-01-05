export type PersonRole =
  | 'Consultant'
  | 'Engagement Search'
  | 'Talent Search'
  | 'First Impression'
  | 'Operations'

export const PERSON_ROLES: PersonRole[] = [
  'Consultant',
  'Engagement Search',
  'Talent Search',
  'First Impression',
  'Operations',
]

export const PERSON_BACKGROUNDS = [
  '/images/backgrounds/boid.png',
  '/images/backgrounds/heart.png',
  '/images/backgrounds/rainbow.png',
  '/images/backgrounds/star.png',
] as const

export type PersonBackground = (typeof PERSON_BACKGROUNDS)[number]

export interface Person {
  id: string
  name: string
  role: PersonRole
  background: PersonBackground
  /** ISO date (YYYY-MM-DD) */
  startDate: string
}
