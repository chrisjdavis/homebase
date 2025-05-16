"use client";
import { useDropzone } from 'react-dropzone';
import { cn } from "@/lib/utils";
import React, { useState } from "react";

export function DocumentDropzone({ projectId }: { projectId: string }) {
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const onDrop = async (acceptedFiles: File[]) => {
    setError(null);
    setUploading(true);
    if (!acceptedFiles.length) {
      setError("No files selected");
      setUploading(false);
      return;
    }
    let hasError = false;
    await Promise.all(acceptedFiles.map(async (file) => {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`/api/projects/${projectId}/documents`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        hasError = true;
        const errorText = await res.text();
        setError((prev) => (prev ? prev + ", " : "") + errorText);
      }
    }));
    setUploading(false);
    if (!hasError) {
      window.location.reload();
    }
  };
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/markdown': ['.md'] },
    multiple: true,
    maxSize: 2 * 1024 * 1024,
    disabled: uploading,
  });
  return (
    <div {...getRootProps()} className={cn(
      "border-2 border-dashed rounded px-4 py-8 text-center cursor-pointer transition mb-6",
      isDragActive ? "border-primary bg-muted" : "border-muted"
    )}>
      <input {...getInputProps()} />
      {uploading ? (
        <span>Uploading...</span>
      ) : isDragActive ? (
        <span>Drop the markdown files here...</span>
      ) : (
        <span>Drag & drop markdown files here, or click to select</span>
      )}
      {error && <span className="text-red-500 ml-4">{error}</span>}
    </div>
  );
} 