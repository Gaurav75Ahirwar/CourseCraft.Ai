import { useState } from "react";
import { useMatch, useNavigate } from "react-router-dom";
import { api } from "../../utils/api";
import { useCourseSync } from "../../hooks/useCourseSync";
import ActionMenu from "../ui/ActionMenu";
import RenameDialog from "../ui/RenameDialog";
import ConfirmDialog from "../ui/ConfirmDialog";
import LessonDownload from "../export/LessonDownload";
import LessonAudioDownload from "../export/LessonAudioDownload";

export default function LessonMenu({
  lesson,
  courseId,
  showStatus = true,
  className = "",
}) {
  const [dialog, setDialog] = useState(null); // "rename" | "download" | "delete" | null
  const { bump } = useCourseSync();
  const navigate = useNavigate();
  const onLessonPage = useMatch(
    "/courses/:courseId/module/:moduleIndex/lesson/:lessonIndex",
  );

  const items = [];

  if (showStatus) {
    const isDone = lesson.status === "done";
    items.push({
      label: isDone ? "Mark as unread" : "Mark as read",
      onClick: async () => {
        try {
          await api.updateLesson(lesson._id, {
            status: isDone ? "reading" : "done",
          });
          bump();
        } catch {
          // the lists reload on the next change
        }
      },
    });
  }

  items.push({ label: "Rename", onClick: () => setDialog("rename") });
  items.push({ label: "Download PDF", onClick: () => setDialog("download") });
  items.push({ label: "Download audio", onClick: () => setDialog("audio") });
  items.push({
    label: "Delete",
    danger: true,
    onClick: () => setDialog("delete"),
  });

  return (
    <>
      <ActionMenu
        items={items}
        label={`Actions for ${lesson.title}`}
        className={className}
      />

      {dialog === "rename" && (
        <RenameDialog
          title="Rename lesson"
          initialValue={lesson.title}
          onSave={async (title) => {
            await api.updateLesson(lesson._id, { title });
            bump();
          }}
          onClose={() => setDialog(null)}
        />
      )}

      {dialog === "download" && (
        <LessonDownload
          courseId={courseId}
          lessonId={lesson._id}
          onClose={() => setDialog(null)}
        />
      )}

      {dialog === "audio" && (
        <LessonAudioDownload
          courseId={courseId}
          lessonId={lesson._id}
          onClose={() => setDialog(null)}
        />
      )}

      {dialog === "delete" && (
        <ConfirmDialog
          title="Delete this lesson?"
          message={`"${lesson.title}" will be deleted permanently. This can't be undone.`}
          onConfirm={async () => {
            await api.deleteLesson(lesson._id);
            bump();
            // Lesson URLs use positions, so leave the lesson page after a delete
            if (onLessonPage) navigate(`/courses/${courseId}`);
          }}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}
