/**
 * Robust Client-Side Image Upload & Compression Utility
 * Optimized for mobile Safari (iOS), Chrome (Android/Desktop), and Vercel serverless limits.
 *
 * Architecture:
 * 1. Efficient client-side compression (max 1400px, JPEG ~200-350KB) using FileReader & Canvas.
 * 2. Direct Signed Upload to Cloudinary CDN:
 *    - Eliminates Vercel's 4.5MB Serverless Function payload limit.
 *    - Eliminates Vercel's 10-15s serverless execution timeout on mobile connections.
 *    - Reduces network roundtrips from 2 to 1 (Phone -> Cloudinary directly).
 * 3. Graceful fallback to `/api/upload` if direct Cloudinary upload is blocked by firewall/adblocker.
 */

export interface UploadSignature {
  timestamp: number;
  folder: string;
  signature: string;
  apiKey: string;
  cloudName: string;
}

let cachedSignature: { data: UploadSignature; expiresAt: number } | null = null;

/**
 * Fetch a signed upload token from our backend.
 * Cached for 5 minutes so batch uploads only make a single request.
 */
export async function getUploadSignature(): Promise<UploadSignature> {
  const now = Date.now();
  if (cachedSignature && cachedSignature.expiresAt > now) {
    return cachedSignature.data;
  }

  const res = await fetch("/api/upload/sign", {
    method: "GET",
    headers: { "Cache-Control": "no-cache" },
  });

  if (!res.ok) {
    const text = await res.text();
    let msg = `Authorization Error (${res.status})`;
    try {
      const parsed = JSON.parse(text);
      msg = parsed.error || msg;
    } catch {
      if (res.status === 401) msg = "Please sign in to upload images.";
    }
    throw new Error(msg);
  }

  const json = await res.json();
  if (!json.signature || !json.apiKey || !json.cloudName) {
    throw new Error(json.error || "Failed to obtain upload authorization.");
  }

  const signatureData: UploadSignature = {
    timestamp: json.timestamp,
    folder: json.folder,
    signature: json.signature,
    apiKey: json.apiKey,
    cloudName: json.cloudName,
  };

  // Cache for 5 minutes (signatures typically valid for 1 hour)
  cachedSignature = {
    data: signatureData,
    expiresAt: now + 5 * 60 * 1000,
  };

  return signatureData;
}

/**
 * Compress an image File on the client to JPEG (max 1400px dimension, quality ~0.76).
 * Safe for iOS Safari memory constraints and iCloud delayed streams.
 */
export async function compressImage(
  file: File,
  maxWidth = 1400,
  quality = 0.76
): Promise<File | Blob> {
  // If already lightweight JPEG/WebP (< 250KB), no need to compress further
  if (
    file.size <= 256 * 1024 &&
    (file.type === "image/jpeg" || file.type === "image/webp")
  ) {
    return file;
  }

  // If HEIC/HEIF on iOS, Canvas may not be able to decode it directly without libheif.
  // In that case, return the file as-is because Cloudinary supports HEIC directly on server!
  const isHeic =
    file.type.toLowerCase().includes("heic") ||
    file.type.toLowerCase().includes("heif") ||
    file.name.toLowerCase().endsWith(".heic") ||
    file.name.toLowerCase().endsWith(".heif");

  if (isHeic) {
    return file;
  }

  return new Promise((resolve) => {
    // Use FileReader instead of URL.createObjectURL to ensure iOS loads iCloud assets reliably
    const reader = new FileReader();

    reader.onerror = () => {
      // If reading fails, return original file
      resolve(file);
    };

    reader.onload = () => {
      const img = new Image();

      img.onerror = () => {
        // If image decoding fails, resolve original file
        resolve(file);
      };

      img.onload = () => {
        try {
          let { width, height } = img;
          if (width > maxWidth || height > maxWidth) {
            const ratio = Math.min(maxWidth / width, maxWidth / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }

          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");
          if (!ctx) {
            return resolve(file);
          }

          // Fill white background for transparent images
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          canvas.toBlob(
            (blob) => {
              if (!blob) {
                return resolve(file);
              }
              const cleanName = file.name.replace(/\.[^.]+$/, ".jpg");
              resolve(new File([blob], cleanName, { type: "image/jpeg" }));
            },
            "image/jpeg",
            quality
          );
        } catch {
          // Fallback if canvas throws
          resolve(file);
        }
      };

      img.src = reader.result as string;
    };

    reader.readAsDataURL(file);
  });
}

/**
 * Upload a single image with direct Cloudinary signed upload + fallback to /api/upload.
 */
export async function uploadSingleImage(
  rawFile: File,
  sig?: UploadSignature,
  onProgress?: (pct: number) => void
): Promise<string> {
  // Step 1: Compress the image
  let uploadable: File | Blob = rawFile;
  try {
    uploadable = await compressImage(rawFile, 1400, 0.76);
  } catch (err) {
    console.warn("Compression skipped, uploading raw file:", err);
  }

  // Step 2: Ensure we have a signed upload authorization
  let signatureData = sig;
  if (!signatureData) {
    signatureData = await getUploadSignature();
  }

  // Step 3: Try Direct Cloudinary Signed Upload
  try {
    const directUrl = await uploadToCloudinaryDirect(
      uploadable,
      rawFile.name,
      signatureData,
      onProgress
    );
    return directUrl;
  } catch (directErr: any) {
    console.warn(
      "Direct Cloudinary upload failed, attempting fallback to /api/upload:",
      directErr?.message
    );

    // Step 4: Fallback to proxy route /api/upload
    return await uploadViaProxy(uploadable, rawFile.name);
  }
}

/**
 * Perform direct signed upload to Cloudinary CDN API.
 */
function uploadToCloudinaryDirect(
  file: File | Blob,
  fileName: string,
  sig: UploadSignature,
  onProgress?: (pct: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const endpoint = `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`;

    xhr.open("POST", endpoint, true);

    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          const pct = Math.round((e.loaded / e.total) * 100);
          onProgress(pct);
        }
      };
    }

    xhr.onload = () => {
      try {
        const res = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && res.secure_url) {
          resolve(res.secure_url);
        } else {
          const errMsg = res.error?.message || `Cloudinary Error (${xhr.status})`;
          reject(new Error(errMsg));
        }
      } catch {
        reject(new Error(`Invalid response from Cloudinary (${xhr.status})`));
      }
    };

    xhr.onerror = () => {
      reject(
        new Error(
          "Direct upload connection failed. Please check internet connection or disable adblocker."
        )
      );
    };

    xhr.ontimeout = () => {
      reject(new Error("Upload timed out. Please try again."));
    };

    // Set 60-second timeout
    xhr.timeout = 60000;

    const fd = new FormData();
    fd.append("file", file, fileName.replace(/\.[^.]+$/, ".jpg"));
    fd.append("api_key", sig.apiKey);
    fd.append("timestamp", String(sig.timestamp));
    fd.append("signature", sig.signature);
    fd.append("folder", sig.folder);

    xhr.send(fd);
  });
}

/**
 * Fallback: Upload via serverless proxy /api/upload.
 */
async function uploadViaProxy(
  file: File | Blob,
  fileName: string
): Promise<string> {
  const fd = new FormData();
  fd.append("file", file, fileName);

  const res = await fetch("/api/upload", {
    method: "POST",
    body: fd,
  });

  if (!res.ok) {
    const text = await res.text();
    let msg = `Server Error (${res.status})`;
    try {
      const parsed = JSON.parse(text);
      msg = parsed.error || msg;
    } catch {
      if (res.status === 413) msg = "Image exceeds server limit (4.5MB).";
    }
    throw new Error(msg);
  }

  const json = await res.json();
  if (!json.url) {
    throw new Error(json.error || "Upload failed");
  }

  return json.url;
}
