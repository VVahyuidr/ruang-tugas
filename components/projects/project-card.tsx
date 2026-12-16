import { DeleteProjectDialog } from "@/components/projects/delete-project-dialog";
import { ProjectDialog } from "@/components/projects/project-dialog";
import { PROJECT_COLOR_LABELS, PROJECT_COLOR_VARS } from "@/lib/projects/colors";
import type { ProjectWithCounts } from "@/lib/projects/queries";

export function ProjectCard({
  project,
}: {
  project: ProjectWithCounts;
}) {
  return (
    <article className="panel flex flex-col p-5">
      <div className="flex items-start gap-2.5">
        <span
          aria-hidden="true"
          className="mt-[0.4rem] h-2.5 w-2.5 shrink-0 rounded-full border border-line"
          style={{ backgroundColor: PROJECT_COLOR_VARS[project.color] }}
        />
        <div>
          <h2 className="text-[1.0625rem] font-semibold leading-snug">
            {project.name}
          </h2>
          <p className="mt-0.5 text-[0.75rem] text-muted">
            Penanda {PROJECT_COLOR_LABELS[project.color]}
          </p>
        </div>
      </div>
      <p className="mt-2 line-clamp-3 text-[0.8125rem] leading-relaxed text-muted">
        {project.description ?? "Belum ada deskripsi untuk proyek ini."}
      </p>

      <dl className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem]">
        <div className="flex items-center gap-1.5">
          <dt className="text-muted">Aktif</dt>
          <dd className="font-semibold">{project.activeCount}</dd>
        </div>
        <div className="flex items-center gap-1.5">
          <dt className="text-muted">Selesai</dt>
          <dd className="font-semibold">{project.doneCount}</dd>
        </div>
      </dl>

      <div className="mt-auto flex items-center gap-1 border-t border-line pt-4 xl:pt-5">
        <ProjectDialog
          project={{
            id: project.id,
            name: project.name,
            description: project.description,
            color: project.color,
          }}
          triggerLabel="Ubah"
          triggerVariant="quiet"
          triggerSize="small"
        />
        <DeleteProjectDialog id={project.id} name={project.name} />
      </div>
    </article>
  );
}
