import PdfPreview from "./PdfPreview";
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

  return <PdfPreview url={doc.file.url} title={doc.title} />;
}
