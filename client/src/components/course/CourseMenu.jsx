import { useState } from "react";
import { useMatch, useNavigate } from "react-router-dom";
import { api } from "../../utils/api";
import { clearLastCourseId } from "../../utils/lastCourse";
import { useCourseSync } from "../../hooks/useCourseSync";
import ActionMenu from "../ui/ActionMenu";
import RenameDialog from "../ui/RenameDialog";
import ConfirmDialog from "../ui/ConfirmDialog";
import DownloadDialog from "../export/DownloadDialog";

export default function CourseMenu({ course, className = "" }) {
  const [dialog, setDialog] = useState(null); // "rename" | "delete" | null
  const { bump } = useCourseSync();
  const navigate = useNavigate();
  const viewing = useMatch("/courses/:courseId/*");

  const items = [
    { label: "Rename course", onClick: () => setDialog("rename") },
    { label: "Download as ZIP", onClick: () => setDialog("download") },
    {
      label: "Delete course",
      danger: true,
      onClick: () => setDialog("delete"),
    },
  ];

  return (
    <>
      <ActionMenu
        items={items}
        label={`Actions for ${course.title}`}
        className={className}
      />

      {dialog === "rename" && (
        <RenameDialog
          title="Rename course"
          initialValue={course.title}
          onSave={async (title) => {
            await api.updateCourse(course._id, { title });
            bump();
          }}
          onClose={() => setDialog(null)}
        />
      )}

      {dialog === "delete" && (
        <ConfirmDialog
          title="Delete this course?"
          message={`"${course.title}" and all of its modules and lessons will be deleted permanently. This can't be undone.`}
          onConfirm={async () => {
            await api.deleteCourse(course._id);
            clearLastCourseId(course._id);
            bump();
            if (viewing?.params.courseId === course._id) navigate("/courses");
          }}
          onClose={() => setDialog(null)}
        />
      )}

      {dialog === "download" && (
        <DownloadDialog courseId={course._id} onClose={() => setDialog(null)} />
      )}
    </>
  );
}
