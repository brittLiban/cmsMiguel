"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type UploadedAsset = {
  id: string;
  originalFilename: string;
};

export function AdminBookForm() {
  const router = useRouter();
  const [coverAsset, setCoverAsset] = useState<UploadedAsset | null>(null);
  const [digitalAsset, setDigitalAsset] = useState<UploadedAsset | null>(null);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function uploadFile(endpoint: string, file: File) {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(endpoint, {
      method: "POST",
      body: formData,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "Upload failed");
    }

    return data.item as UploadedAsset;
  }

  async function handleSubmit(formData: FormData) {
    setPending(true);
    setMessage("");

    try {
      const cover = formData.get("cover") as File | null;
      const digital = formData.get("digital") as File | null;

      const uploadedCover = cover && cover.size > 0 ? await uploadFile("/api/admin/uploads/cover", cover) : coverAsset;
      const uploadedDigital =
        digital && digital.size > 0 ? await uploadFile("/api/admin/uploads/digital-file", digital) : digitalAsset;

      if (uploadedCover) {
        setCoverAsset(uploadedCover);
      }

      if (uploadedDigital) {
        setDigitalAsset(uploadedDigital);
      }

      const response = await fetch("/api/admin/books", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: String(formData.get("title") || ""),
          description: String(formData.get("description") || ""),
          shortDescription: String(formData.get("shortDescription") || ""),
          bookType: String(formData.get("bookType") || "DIGITAL"),
          priceCents: Number(formData.get("priceCents") || 0),
          trackInventory: Boolean(formData.get("trackInventory")),
          inventoryQuantity: Number(formData.get("inventoryQuantity") || 0),
          allowBackorder: Boolean(formData.get("allowBackorder")),
          coverImageAssetId: uploadedCover?.id || null,
          digitalFileAssetId: uploadedDigital?.id || null,
        }),
      });

      const data = await response.json().catch(() => ({}));
      setPending(false);

      if (!response.ok) {
        setMessage(data.message || "Book creation failed");
        return;
      }

      setMessage(`Created ${data.item.title}`);
      router.refresh();
    } catch (error) {
      setPending(false);
      setMessage(error instanceof Error ? error.message : "Book creation failed");
    }
  }

  return (
    <form action={handleSubmit} className="grid gap-4 rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-6">
      <h2 className="text-2xl font-semibold">Create book</h2>
      <input className="rounded-xl border border-black/10 px-4 py-3" name="title" placeholder="Title" required />
      <textarea
        className="min-h-32 rounded-xl border border-black/10 px-4 py-3"
        name="description"
        placeholder="Description"
        required
      />
      <input className="rounded-xl border border-black/10 px-4 py-3" name="shortDescription" placeholder="Short description" />
      <select className="rounded-xl border border-black/10 px-4 py-3" defaultValue="DIGITAL" name="bookType">
        <option value="DIGITAL">Digital</option>
        <option value="PHYSICAL">Physical</option>
        <option value="BOTH">Both</option>
      </select>
      <input
        className="rounded-xl border border-black/10 px-4 py-3"
        min="0"
        name="priceCents"
        placeholder="Price in cents"
        required
        type="number"
      />
      <label className="grid gap-2 text-sm">
        <span>Cover image</span>
        <input accept="image/*" name="cover" type="file" />
      </label>
      <label className="grid gap-2 text-sm">
        <span>Digital PDF</span>
        <input accept="application/pdf" name="digital" type="file" />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input name="trackInventory" type="checkbox" />
        Track inventory
      </label>
      <input
        className="rounded-xl border border-black/10 px-4 py-3"
        min="0"
        name="inventoryQuantity"
        placeholder="Inventory quantity"
        type="number"
      />
      <label className="flex items-center gap-2 text-sm">
        <input name="allowBackorder" type="checkbox" />
        Allow backorder
      </label>
      <button
        className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-medium text-white disabled:opacity-70"
        disabled={pending}
        type="submit"
      >
        {pending ? "Saving..." : "Create book"}
      </button>
      {message ? <p className="text-sm text-black/70">{message}</p> : null}
    </form>
  );
}

