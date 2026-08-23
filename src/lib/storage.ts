import { createClient } from "@supabase/supabase-js";

const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/rest\/v1\/?$/, "");
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

const BUCKET_NAME = "complaints";

export async function uploadComplaintImage(file: Blob | Buffer, fileName: string, contentType: string): Promise<string> {
  // If Supabase credentials exist, attempt upload to Supabase storage
  if (supabase) {
    try {
      const cleanFileName = `${Date.now()}-${fileName.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
      const { data, error } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(cleanFileName, file, {
          contentType: contentType || "image/jpeg",
          upsert: true,
        });

      if (!error && data) {
        const { data: publicUrlData } = supabase.storage
          .from(BUCKET_NAME)
          .getPublicUrl(cleanFileName);
        
        if (publicUrlData?.publicUrl) {
          return publicUrlData.publicUrl;
        }
      } else if (error) {
        console.warn("[Storage] Supabase upload failed or bucket doesn't exist yet, falling back to data URL:", error.message);
      }
    } catch (err) {
      console.warn("[Storage] Supabase upload exception, falling back:", err);
    }
  }

  // Resilient fallback: Convert to base64 Data URL if Supabase bucket isn't initialized yet
  if (Buffer.isBuffer(file)) {
    return `data:${contentType || "image/jpeg"};base64,${file.toString("base64")}`;
  } else if (file instanceof Blob) {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    return `data:${contentType || "image/jpeg"};base64,${buffer.toString("base64")}`;
  }

  return "";
}
