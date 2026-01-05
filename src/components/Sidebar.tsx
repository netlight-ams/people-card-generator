import { useRef, type ChangeEvent } from 'react'
import type { Person } from '../models/person'
import { PERSON_ROLES } from '../models/person'
import { PERSON_BACKGROUNDS } from '../models/person'

type Props = {
  people: Person[]
  selectedId: string
  onAdd: () => void
  onSelect: (id: string) => void
  onUpdate: (id: string, patch: Partial<Pick<Person, 'name' | 'role' | 'background' | 'startDate'>>) => void
  onRemove: (id: string) => void
  onDownloadCsvTemplate: () => void
  onImportCsv: (file: File) => void | Promise<void>
}

export function Sidebar({
  people,
  selectedId,
  onAdd,
  onSelect,
  onUpdate,
  onRemove,
  onDownloadCsvTemplate,
  onImportCsv,
}: Props) {
  const selectedPerson = people.find((p) => p.id === selectedId) ?? people[0]
  const importInputRef = useRef<HTMLInputElement | null>(null)

  function onNameChange(event: ChangeEvent<HTMLInputElement>) {
    if (!selectedPerson) return
    onUpdate(selectedPerson.id, { name: event.target.value })
  }

  function onStartDateChange(event: ChangeEvent<HTMLInputElement>) {
    if (!selectedPerson) return
    onUpdate(selectedPerson.id, { startDate: event.target.value })
  }

  async function onImportFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      await onImportCsv(file)
    } finally {
      // Allow re-importing the same file.
      event.target.value = ''
    }
  }

  return (
    <aside className="no-print flex h-full w-80 flex-col border-r border-gray-200 bg-white">
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
        <div className="text-sm font-semibold text-gray-900">People</div>
        <button
          type="button"
          onClick={onAdd}
          className="rounded-md border border-gray-200 bg-white px-3 py-1 text-sm text-gray-900 hover:bg-gray-50"
          aria-label="Add person"
        >
          +
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="p-2">
          {people.length === 0 ? (
            <div className="px-2 py-3 text-sm text-gray-600">No people yet.</div>
          ) : (
            <div className="space-y-1">
              {people.map((person) => {
                const isSelected = person.id === selectedId
                return (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => onSelect(person.id)}
                    className={
                      "w-full rounded-md border px-3 py-2 text-left text-sm " +
                      (isSelected
                        ? "border-gray-300 bg-gray-50"
                        : "border-transparent hover:border-gray-200 hover:bg-gray-50")
                    }
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="truncate font-medium text-gray-900">{person.name}</div>
                        <div className="text-xs text-gray-600">{person.startDate}</div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          onRemove(person.id)
                        }}
                        className="shrink-0 rounded-md border border-gray-200 bg-white px-2 py-1 text-xs text-gray-900 hover:bg-gray-50"
                        aria-label={`Remove ${person.name}`}
                      >
                        Remove
                      </button>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="border-t border-gray-200 p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-gray-600">Editor</div>

          {selectedPerson ? (
            <div className="mt-3 space-y-3">
              <label className="block">
                <div className="mb-1 text-xs font-medium text-gray-700">Name</div>
                <input
                  type="text"
                  value={selectedPerson.name}
                  onChange={onNameChange}
                  className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-200"
                />
              </label>

              <label className="block">
                <div className="mb-1 text-xs font-medium text-gray-700">Role</div>
                <select
                  value={selectedPerson.role}
                  onChange={(e) => onUpdate(selectedPerson.id, { role: e.target.value as Person['role'] })}
                  className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-200"
                >
                  {PERSON_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <div className="mb-1 text-xs font-medium text-gray-700">Background</div>
                <select
                  value={selectedPerson.background}
                  onChange={(e) =>
                    onUpdate(selectedPerson.id, { background: e.target.value as Person['background'] })
                  }
                  className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-200"
                >
                  {PERSON_BACKGROUNDS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg.split('/').pop()}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <div className="mb-1 text-xs font-medium text-gray-700">Start date</div>
                <input
                  type="date"
                  value={selectedPerson.startDate}
                  onChange={onStartDateChange}
                  className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-200"
                />
              </label>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onRemove(selectedPerson.id)}
                  className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 hover:bg-gray-50"
                >
                  Remove person
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-2 text-sm text-gray-600">No person selected.</div>
          )}
        </div>

        <div className="border-t border-gray-200 p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-gray-600">CSV</div>

          <div className="mt-3 space-y-2">
            <button
              type="button"
              onClick={onDownloadCsvTemplate}
              className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 hover:bg-gray-50"
            >
              Download CSV template
            </button>

            <input
              ref={importInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={onImportFileChange}
            />
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 hover:bg-gray-50"
            >
              Import people from CSV
            </button>
          </div>
        </div>
      </div>
    </aside>
  )
}
