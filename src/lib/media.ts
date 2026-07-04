/**
 * Media upload abstraction. Uses real Cloudinary when CLOUDINARY_CLOUD_NAME +
 * CLOUDINARY_API_KEY + CLOUDINARY_API_SECRET are set. When they're absent, falls back to
 * storing the file as a data URL directly in Postgres — keeps upload forms fully
 * functional in dev/demo, but is NOT suitable for large files or production video
 * streaming. Swap to Cloudinary before going live; this fallback intentionally caps size.
 */

const FALLBACK_MAX_BYTES = 2 * 1024 * 1024; // 2MB cap for the local data-URL fallback

export type UploadResult = {
  url: string;
  publicId?: string; // needed to delete/transform later — only present for Cloudinary uploads
  provider: "cloudinary" | "local";
};

export async function uploadMedia(
  buffer: Buffer,
  filename: string,
  mimeType: string,
  options: { folder?: string; resourceType?: "image" | "video" | "auto" } = {}
): Promise<UploadResult> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const folder = options.folder ?? "club-radiant/uploads";
  const resourceType = options.resourceType ?? "auto";

  if (cloudName && apiKey && apiSecret) {
    try {
      const timestamp = Math.floor(Date.now() / 1000);
      const crypto = await import("crypto");
      // Videos get eager compression (720p, auto quality) applied at upload time so large
      // travel reels don't serve at full source bitrate.
      const eager = resourceType === "video" ? "q_auto,f_auto,w_1280,c_limit" : undefined;
      const paramsToSign =
        `folder=${folder}&timestamp=${timestamp}` + (eager ? `&eager=${eager}` : "");
      const signature = crypto
        .createHash("sha1")
        .update(paramsToSign + apiSecret)
        .digest("hex");

      const form = new FormData();
      form.append("file", new Blob([buffer], { type: mimeType }), filename);
      form.append("api_key", apiKey);
      form.append("timestamp", String(timestamp));
      form.append("folder", folder);
      if (eager) form.append("eager", eager);
      form.append("signature", signature);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
        { method: "POST", body: form }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message ?? "Cloudinary upload failed");

      return { url: data.secure_url, publicId: data.public_id, provider: "cloudinary" };
    } catch (err) {
      console.error("[media] Cloudinary upload failed, falling back to local:", err);
    }
  }

  if (buffer.byteLength > FALLBACK_MAX_BYTES) {
    throw new Error(
      "File too large for the local fallback (2MB max). Connect Cloudinary to support larger files and video."
    );
  }

  console.warn(
    "[media] CLOUDINARY_* env vars not set — storing file as a data URL fallback (not production-scale)."
  );
  const base64 = buffer.toString("base64");
  return { url: `data:${mimeType};base64,${base64}`, provider: "local" };
}

export async function deleteMedia(publicId: string, resourceType: "image" | "video" = "image") {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) return; // local-fallback URLs have nothing to delete remotely

  try {
    const crypto = await import("crypto");
    const timestamp = Math.floor(Date.now() / 1000);
    const paramsToSign = `public_id=${publicId}&timestamp=${timestamp}`;
    const signature = crypto.createHash("sha1").update(paramsToSign + apiSecret).digest("hex");

    await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/destroy`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ public_id: publicId, api_key: apiKey, timestamp: String(timestamp), signature }),
    });
  } catch (err) {
    console.error("[media] Cloudinary delete failed:", err);
  }
}
