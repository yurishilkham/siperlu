import { CATEGORY_LABEL } from "@/lib/data";
import type { ArchiveDoc } from "@/lib/types";

type DocumentPreviewProps = {
  doc: ArchiveDoc;
};

export default function DocumentPreview({ doc }: DocumentPreviewProps) {
  return (
    <>
      <div className="review-meta">
        <span>
          <small>Kategori</small>
          <b>{CATEGORY_LABEL[doc.category]}</b>
        </span>
        <span>
          <small>Tahun</small>
          <b>{doc.year}</b>
        </span>
        <span>
          <small>Tentang</small>
          <b>{doc.about}</b>
        </span>
        <span>
          <small>Berkas</small>
          <b>{doc.fileLabel}</b>
        </span>
      </div>
      {doc.file?.url ? (
        <>
          <iframe
            className="review-frame"
            src={doc.file.url}
            title={`Berkas ${doc.title}`}
          />
          <p className="review-help">
            Jika pratinjau tidak tampil (mis. di ponsel),{" "}
            <a href={doc.file.url} target="_blank" rel="noreferrer">
              buka berkas di tab baru
            </a>
            .
          </p>
        </>
      ) : (
        <p className="review-empty">
          Dokumen ini belum memiliki berkas PDF terunggah.
        </p>
      )}
    </>
  );
}
