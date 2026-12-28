"use client";

import { useState } from "react";
import { ImagePlus, Link2, Trash2, Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export type UploadedImage = { url: string; publicId: string };

type SignResponse = {
  cloudName?: string;
  apiKey?: string;
  timestamp?: number;
  folder?: string;
  signature?: string;
  error?: string;
};

export function ImageUploader({
  value,
  onChange,
  max = 5,
}: {
  value: UploadedImage[];
  onChange: (next: UploadedImage[]) => void;
  max?: number;
}) {
  const [urlInput, setUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  function addImage(img: UploadedImage) {
    if (!img.url) return;
    if (value.length >= max) {
      setError(`Up to ${max} images are allowed.`);
      return;
    }
    onChange([...value, img]);
    setError("");
  }

  async function uploadFile(file: File) {
    setError("");
    if (value.length >= max) {
      setError(`Up to ${max} images are allowed.`);
      return;
    }
    setUploading(true);
    try {
      const signRes = await fetch("/api/admin/cloudinary-sign", { method: "POST" });
      const sign = (await signRes.json().catch(() => ({}))) as SignResponse;
      if (!signRes.ok || !sign.cloudName) {
        setError(sign.error || "Cloudinary sign failed.");
        return;
      }
      const body = new FormData();
      body.append("file", file);
      body.append("api_key", sign.apiKey || "");
      body.append("timestamp", String(sign.timestamp || ""));
      body.append("folder", sign.folder || "");
      body.append("signature", sign.signature || "");
      const upRes = await fetch(`https://api.cloudinary.com/v1_1/${sign.cloudName}/image/upload`, {
        method: "POST",
        body,
      });
      const up = (await upRes.json().catch(() => ({}))) as { secure_url?: string; public_id?: string; error?: { message?: string } };
      if (!upRes.ok || !up.secure_url) {
        setError(up.error?.message || "Image upload failed.");
        return;
      }
      addImage({ url: up.secure_url, publicId: up.public_id || "" });
    } catch {
      setError("Image upload failed. Check your connection.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-4 text-xs font-semibold hover:bg-canvas">
          <Upload size={14} />
          {uploading ? "Uploading..." : "Upload image"}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void uploadFile(f);
              e.target.value = "";
            }}
          />
        </label>
        <span className="text-xs text-ink/45">
          {value.length}/{max} images
        </span>
      </div>

      <div className="flex gap-2">
        <Input
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="Or paste an image URL (https://...)"
          className="h-9 text-xs"
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => {
            const url = urlInput.trim();
            if (!/^https?:\/\//i.test(url)) {
              setError("Enter a full image URL starting with http(s)://");
              return;
            }
            addImage({ url, publicId: "" });
            setUrlInput("");
          }}
        >
          <Link2 size={14} /> Add
        </Button>
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}

      {value.length > 0 ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {value.map((img, i) => (
            <div key={`${img.url}-${i}`} className="group relative overflow-hidden rounded-xl border border-line bg-canvas">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt={`Resource image ${i + 1}`} className="h-24 w-full object-cover" />
              <button
                type="button"
                onClick={() => onChange(value.filter((_, idx) => idx !== i))}
                className="absolute right-1.5 top-1.5 rounded-full bg-white/90 p-1 text-red-600 shadow-sm hover:bg-white"
                aria-label="Remove image"
              >
                <Trash2 size={13} />
              </button>
              {i === 0 && (
                <span className="absolute bottom-1.5 left-1.5 rounded-full bg-ink/80 px-2 py-0.5 text-[10px] font-semibold text-white">
                  Cover
                </span>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-xl border border-dashed border-line p-4 text-xs text-ink/45">
          <ImagePlus size={16} /> Add up to {max} images. The first image is the cover.
        </div>
      )}
    </div>
  );
}
