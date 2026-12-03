import { useState } from "react";
import { useMatch, useNavigate } from "react-router-dom";
import { api } from "../../utils/api";
import { useCourseSync } from "../../hooks/useCourseSync";
import ActionMenu from "../ui/ActionMenu";
import RenameDialog from "../ui/RenameDialog";
import ConfirmDialog from "../ui/ConfirmDialog";
import DownloadDialog from "../export/DownloadDialog";

export default function ModuleMenu({
  mod,
  courseId,
  moduleIndex,
  className = "",
}) {
  const [dialog, setDialog] = useState(null); // "rename" | "delete" | null
  const { bump } = useCourseSync();
  const navigate = useNavigate();
  const onLessonPage = useMatch(
    "/courses/:courseId/module/:moduleIndex/lesson/:lessonIndex",
  );

  const items = [
    { label: "Rename module", onClick: () => setDialog("rename") },
    { label: "Download as ZIP", onClick: () => setDialog("download") },
    {
      label: "Delete module",
      danger: true,
      onClick: () => setDialog("delete"),
    },
  ];

  return (
    <>
      <ActionMenu
        items={items}
        label={`Actions for ${mod.title}`}
        className={className}
      />

      {dialog === "rename" && (
        <RenameDialog
          title="Rename module"
          initialValue={mod.title}
          onSave={async (title) => {
            await api.updateModule(mod._id, { title });
            bump();
          }}
          onClose={() => setDialog(null)}
        />
      )}

      {dialog === "delete" && (
        <ConfirmDialog
          title="Delete this module?"
          message={`"${mod.title}" and its ${mod.lessons.length} lessons will be deleted permanently. This can't be undone.`}
          onConfirm={async () => {
            await api.deleteModule(mod._id);
            bump();
            if (onLessonPage) navigate(`/courses/${courseId}`);
          }}
          onClose={() => setDialog(null)}
        />
      )}

      {dialog === "download" && (
        <DownloadDialog
          courseId={courseId}
          moduleIndex={moduleIndex}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}
