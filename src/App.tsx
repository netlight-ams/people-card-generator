import { useMemo, useState } from 'react'
import Papa from 'papaparse'
import { CardGrid } from './components/CardGrid'
import { Sidebar } from './components/Sidebar'
import type { Person } from './models/person'
import { PERSON_BACKGROUNDS, PERSON_ROLES } from './models/person'

function todayIsoLocal(): string {
  const now = new Date()
  const yyyy = String(now.getFullYear())
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function newId(): string {
  // Prefer built-in UUIDs when available.
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function randomBackground(): Person['background'] {
  const index = Math.floor(Math.random() * PERSON_BACKGROUNDS.length)
  return PERSON_BACKGROUNDS[index] ?? PERSON_BACKGROUNDS[0]
}

function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()

  URL.revokeObjectURL(url)
}

function normalizeRole(value: string | undefined): Person['role'] {
  const trimmed = (value ?? '').trim()
  const match = PERSON_ROLES.find((role) => role.toLowerCase() === trimmed.toLowerCase())
  return match ?? 'Consultant'
}

function normalizeBackground(value: string | undefined): Person['background'] {
  const trimmed = (value ?? '').trim()
  const canonical = trimmed.startsWith('/') ? trimmed.slice(1) : trimmed
  const match = PERSON_BACKGROUNDS.find((bg) => bg === canonical)
  return match ?? randomBackground()
}

function normalizeIsoDate(value: string | undefined): string {
  const trimmed = (value ?? '').trim()
  if (!trimmed) return todayIsoLocal()
  // Expect YYYY-MM-DD; keep as-is if it matches.
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed
  return todayIsoLocal()
}

export default function App() {
  const initialPeople = useMemo<Person[]>(
    () => [
      {
        id: '1',
        name: 'Jimmy Space',
        role: 'Consultant',
        background: randomBackground(),
        startDate: '2022-03-01',
      },
    ],
    [],
  )

  const [people, setPeople] = useState<Person[]>(initialPeople)
  const [selectedId, setSelectedId] = useState<string>(initialPeople[0]?.id ?? '')

  function addPerson() {
    const person: Person = {
      id: newId(),
      name: 'New Person',
      role: 'Consultant',
      background: randomBackground(),
      startDate: todayIsoLocal(),
    }
    setPeople((prev) => [...prev, person])
    setSelectedId(person.id)
  }

  function updatePerson(
    id: string,
    patch: Partial<Pick<Person, 'name' | 'role' | 'background' | 'startDate'>>,
  ) {
    setPeople((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  }

  function selectPerson(id: string) {
    setSelectedId(id)
  }

  function removePerson(id: string) {
    setPeople((prev) => {
      const index = prev.findIndex((p) => p.id === id)
      if (index === -1) return prev

      const next = prev.filter((p) => p.id !== id)

      setSelectedId((currentSelectedId) => {
        if (currentSelectedId !== id) return currentSelectedId
        const fallback = next[index] ?? next[index - 1] ?? next[0]
        return fallback?.id ?? ''
      })

      return next
    })
  }

  function downloadCsvTemplate() {
    const template =
      'name,startDate,role,background\n' +
      `Jane Doe,${todayIsoLocal()},Consultant,${PERSON_BACKGROUNDS[0]}\n`

    downloadTextFile('people-template.csv', template, 'text/csv;charset=utf-8')
  }

  async function importPeopleFromCsv(file: File) {
    const text = await file.text()

    const parsed = Papa.parse<Record<string, unknown>>(text, {
      header: true,
      skipEmptyLines: true,
    })

    if (parsed.errors.length > 0) {
      const message = parsed.errors[0]?.message ?? 'Unknown CSV parse error'
      window.alert(`Could not import CSV: ${message}`)
      return
    }

    const rows = parsed.data
    const imported: Person[] = []
    let skipped = 0

    for (const row of rows) {
      const rawName = String(row.name ?? '').trim()
      if (!rawName) {
        skipped += 1
        continue
      }

      imported.push({
        id: newId(),
        name: rawName,
        startDate: normalizeIsoDate(row.startDate as string | undefined),
        role: normalizeRole(row.role as string | undefined),
        background: normalizeBackground(row.background as string | undefined),
      })
    }

    if (imported.length === 0) {
      window.alert('No valid rows found to import.')
      return
    }

    setPeople((prev) => [...prev, ...imported])
    setSelectedId((prevSelectedId) => prevSelectedId || imported[0]?.id || '')

    if (skipped > 0) {
      window.alert(`Imported ${imported.length} people. Skipped ${skipped} row(s).`)
    }
  }

  return (
    <div className="app-shell flex h-screen bg-gray-50 text-gray-900">
      <Sidebar
        people={people}
        selectedId={selectedId}
        onAdd={addPerson}
        onSelect={selectPerson}
        onUpdate={updatePerson}
        onRemove={removePerson}
        onDownloadCsvTemplate={downloadCsvTemplate}
        onImportCsv={importPeopleFromCsv}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <div className="no-print flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3">
          <div className="text-sm font-semibold text-gray-900">Preview</div>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-md border border-gray-200 bg-white px-3 py-1 text-sm text-gray-900 hover:bg-gray-50"
          >
            Print
          </button>
        </div>

        <div className="app-scroll min-h-0 flex-1 overflow-y-auto p-4">
          <CardGrid people={people} />
        </div>
      </main>
    </div>
  )
}
