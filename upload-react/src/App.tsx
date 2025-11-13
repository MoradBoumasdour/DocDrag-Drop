import React, { useState, useRef, useCallback } from "react";
import type { DragEvent } from "react";
import "./App.css";

type UploadFile = { id: number; file: File; preview?: string };

export default function App() {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const idRef = useRef(1);

  const addFiles = useCallback((fileList: FileList | null) => {
    if (!fileList) return;
    const next = Array.from(fileList).map((f) => ({
      id: idRef.current++,
      file: f,
      preview: f.type.startsWith("image/") ? URL.createObjectURL(f) : undefined,
    }));
    setFiles((s) => [...s, ...next]);
  }, []);

  function onInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    addFiles(e.target.files);
    e.currentTarget.value = ""; // reset input
  }

  function onDropZone(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    addFiles(e.dataTransfer.files);
  }

  function onDragOverZone(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
  }

  // reorder list using HTML5 drag data (index)
  function onItemDragStart(e: DragEvent<HTMLLIElement>, index: number) {
    e.dataTransfer.setData("text/plain", String(index));
    e.dataTransfer.effectAllowed = "move";
  }
  function onItemDragOver(e: DragEvent<HTMLLIElement>) {
    e.preventDefault();
  }
  function onItemDrop(e: DragEvent<HTMLLIElement>, dropIndex: number) {
    e.preventDefault();
    const raw = e.dataTransfer.getData("text/plain");
    const dragIndex = Number(raw);
    if (Number.isNaN(dragIndex) || dragIndex === dropIndex) return;
    setFiles((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(dragIndex, 1);
      copy.splice(dropIndex, 0, moved);
      return copy;
    });
  }

  function removeFile(id: number) {
    setFiles((prev) => {
      const file = prev.find((f) => f.id === id);
      if (file?.preview) URL.revokeObjectURL(file.preview);
      return prev.filter((p) => p.id !== id);
    });
  }

  async function uploadAll() {
    if (files.length === 0) return alert("Nessun file da caricare");
    const fd = new FormData();
    files.forEach((f) => fd.append("files", f.file, f.file.name));
    try {
      const res = await fetch("/upload", {
        method: "POST",
        body: fd,
      });
      if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
      alert("Upload completato");
    } catch (err: any) {
      console.error(err);
      alert("Errore upload: " + (err.message ?? err));
    }
  }

  return (
    <div style={{ padding: 24, fontFamily: "consolas, sans-serif", maxWidth: 900 }}>
      <h2>Upload documenti (Drag & Drop)</h2>

      <div
        onDrop={onDropZone}
        onDragOver={onDragOverZone}
        style={{
          border: "2px dashed #0f0404ff",
          padding: 20,
          borderRadius: 8,
          background: "#000000ff",
          marginBottom: 12,
          textAlign: "center",
        }}
      >
        Trascina qui i file o{" "}
        <label style={{ color: "#0366d6", textDecoration: "underline", cursor: "pointer" }}>
          seleziona
          <input type="file" multiple onChange={onInputChange} style={{ display: "none" }} />
        </label>
      </div>

      <ul style={{ listStyle: "none", padding: 0 }}>
        {files.map((f, i) => (
          <li
            key={f.id}
            draggable
            onDragStart={(e) => onItemDragStart(e, i)}
            onDragOver={onItemDragOver}
            onDrop={(e) => onItemDrop(e, i)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: 8,
              border: "1px solid #ddd",
              borderRadius: 6,
              marginBottom: 8,
              background: "#fff",
              cursor: "grab",
            }}
          >
            {f.preview ? (
              <img src={f.preview} alt="" style={{ width: 48, height: 48, objectFit: "cover", borderRadius: 4 }} />
            ) : (
              <div style={{ width: 48, height: 48, display: "grid", placeItems: "center", background: "#f0f0f0", borderRadius: 4 }}>
                📄
              </div>
            )}

            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600 }}>{f.file.name}</div>
              <div style={{ fontSize: 12, color: "#555" }}>{(f.file.size / 1024).toFixed(1)} KB — {f.file.type || "n/a"}</div>
            </div>

            <button onClick={() => removeFile(f.id)} style={{ marginLeft: 8 }}>
              Rimuovi
            </button>
          </li>
        ))}
      </ul>

      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <button onClick={uploadAll} style={{ padding: "8px 12px" }}>
          Upload
        </button>
        <button
          onClick={() => {
            files.forEach((f) => f.preview && URL.revokeObjectURL(f.preview));
            setFiles([]);
          }}
          style={{ padding: "8px 12px" }}
        >
          Pulisci
        </button>
      </div>
    </div>
  );
}