import type { ArchiveDoc } from "@/lib/types";

type DocumentPreviewProps = {
  doc: ArchiveDoc;
};

export default function DocumentPreview({ doc }: DocumentPreviewProps) {
  if (!doc.file?.url) {
    return (
      <p className="review-empty">
        Dokumen ini belum memiliki berkas PDF terunggah.
      </p>
    );
  }

  return (
    <iframe
      className="review-frame"
      src={doc.file.url}
      title={`Berkas ${doc.title}`}
    />
  );
}
