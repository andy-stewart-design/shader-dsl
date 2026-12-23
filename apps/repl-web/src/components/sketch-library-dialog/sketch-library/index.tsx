import { useCallback } from "react";
import IconEdit from "#/components/core/icons/edit";
import IconExport from "#/components/core/icons/export";
import IconTrash from "#/components/core/icons/trash";
import type { useSketchLibrary } from "#/hooks/use-sketch-library.ts";
import s from "./style.module.css";

type Props = { library: ReturnType<typeof useSketchLibrary> };

function Thumbnail({ blob }: { blob: Blob | undefined }) {
  const attach = useCallback(
    (image: HTMLImageElement | null) => {
      if (!image || !blob) return;
      const url = URL.createObjectURL(blob);
      image.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [blob],
  );

  return blob ? (
    <img className={s.thumbnail} ref={attach} alt="" />
  ) : (
    <span className={s.thumbnail} aria-hidden="true" />
  );
}

export default function SketchLibrary({ library }: Props) {
  if (library.listError) {
    return (
      <p className={s.warning} data-mode="alert" role="alert">
        Could not read library: {library.listError}
      </p>
    );
  } else if (library.records === null) {
    return null;
  } else if (library.records.length === 0) {
    return <p>No saved sketches yet.</p>;
  }

  return (
    <ul className={s.list}>
      {library.records.map((record) => {
        const date =
          record.savedAt === undefined ? null : new Date(record.savedAt);
        return (
          <li className={s.row} key={record.id}>
            <button
              type="button"
              className={s.name}
              aria-label={`Open ${record.name}`}
              disabled={library.saving}
              onClick={() => library.open(record.id)}
            >
              <Thumbnail blob={record.thumbnail} />
              <span>
                {record.name}
                {date && (
                  <time
                    className={s.timestamp}
                    dateTime={date.toISOString()}
                    title={date.toLocaleString()}
                  >
                    {date.toLocaleString(undefined, {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </time>
                )}
              </span>
            </button>
            <div className={s.actions}>
              <button
                type="button"
                className={s.action}
                aria-label={`Rename ${record.name}`}
                disabled={library.saving}
                onClick={() => library.rename(record)}
              >
                <IconEdit size={20} />
              </button>
              <button
                type="button"
                className={s.action}
                aria-label={`Delete ${record.name}`}
                disabled={library.saving}
                onClick={() => library.deleteSketch(record)}
              >
                <IconTrash size={20} />
              </button>
              <button
                type="button"
                className={s.action}
                aria-label={`Export ${record.name}`}
                disabled={library.saving}
                onClick={() => library.exportRecord(record.id)}
              >
                <IconExport size={20} />
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
