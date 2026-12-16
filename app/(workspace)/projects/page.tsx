import type { Metadata } from "next";
import { deleteProjectAction } from "@/app/actions/projects";
import { ProjectCard } from "@/components/projects/project-card";
import { ProjectDialog } from "@/components/projects/project-dialog";
import { DeleteFeedbackProvider } from "@/components/ui/delete-feedback";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { requireUser } from "@/lib/auth";
import { listProjectsWithCounts } from "@/lib/projects/queries";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Proyek",
};

export default async function ProjectsPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const projects = await listProjectsWithCounts(supabase, user.id);

  return (
    <DeleteFeedbackProvider
      action={deleteProjectAction}
      successFallback="Proyek dihapus. Tugasnya tetap tersimpan."
      errorFallback="Proyek belum bisa dihapus."
    >
      <PageHeader
        index="03"
        label="Proyek"
        title="Proyek"
        description="Kelompokkan tugas yang punya arah sama. Angka di setiap kartu dihitung dari tugas milik akun Anda."
        actions={
          <ProjectDialog
            triggerLabel="Proyek baru"
            triggerVariant="primary"
          />
        }
      />

      {projects.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Belum ada proyek"
          description="Proyek membantu mengelompokkan tugas. Anda tetap bisa membuat tugas tanpa proyek."
          action={
            <ProjectDialog
              triggerLabel="Buat proyek pertama"
              triggerVariant="primary"
            />
          }
        />
      )}
    </DeleteFeedbackProvider>
  );
}
