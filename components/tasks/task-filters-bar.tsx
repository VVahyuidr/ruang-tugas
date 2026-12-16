import Link from "next/link";
import type { TaskFilters } from "@/lib/tasks/filters";
import {
  DUE_OPTIONS,
  PRIORITY_OPTIONS,
  SORT_OPTIONS,
  STATUS_OPTIONS,
  hasActiveTaskFilters,
} from "@/lib/tasks/filters";

type TaskFiltersProps = {
  filters: TaskFilters;
  projects: { id: string; name: string }[];
};

export function TaskFiltersBar({ filters, projects }: TaskFiltersProps) {
  const active = hasActiveTaskFilters(filters);
  const projectMissing =
    filters.project !== "all" &&
    !projects.some((project) => project.id === filters.project);

  return (
    <form
      action="/tasks"
      method="get"
      className="panel p-4"
      aria-label="Filter tugas"
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="sm:col-span-2">
          <label
            htmlFor="filter-q"
            className="mb-1.5 block text-[0.75rem] font-semibold text-ink"
          >
            Cari judul
          </label>
          <input
            id="filter-q"
            className="field-input"
            type="search"
            name="q"
            defaultValue={filters.q}
            placeholder="Ketik kata kunci judul"
            maxLength={120}
          />
        </div>

        <div>
          <label
            htmlFor="filter-project"
            className="mb-1.5 block text-[0.75rem] font-semibold text-ink"
          >
            Proyek
          </label>
          <select
            id="filter-project"
            className="field-input"
            name="project"
            defaultValue={filters.project}
          >
            <option value="all">Semua proyek</option>
            {projectMissing ? (
              <option value={filters.project}>Proyek tidak tersedia</option>
            ) : null}
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-status"
            className="mb-1.5 block text-[0.75rem] font-semibold text-ink"
          >
            Status
          </label>
          <select
            id="filter-status"
            className="field-input"
            name="status"
            defaultValue={filters.status}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-priority"
            className="mb-1.5 block text-[0.75rem] font-semibold text-ink"
          >
            Prioritas
          </label>
          <select
            id="filter-priority"
            className="field-input"
            name="priority"
            defaultValue={filters.priority}
          >
            {PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-due"
            className="mb-1.5 block text-[0.75rem] font-semibold text-ink"
          >
            Tenggat
          </label>
          <select
            id="filter-due"
            className="field-input"
            name="due"
            defaultValue={filters.due}
          >
            {DUE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-sort"
            className="mb-1.5 block text-[0.75rem] font-semibold text-ink"
          >
            Urutkan
          </label>
          <select
            id="filter-sort"
            className="field-input"
            name="sort"
            defaultValue={filters.sort}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <button type="submit" className="btn btn-primary">
            Terapkan filter
          </button>
          {active ? (
            <Link href="/tasks" className="btn btn-quiet btn-small">
              Hapus filter
            </Link>
          ) : null}
        </div>
      </div>
    </form>
  );
}
