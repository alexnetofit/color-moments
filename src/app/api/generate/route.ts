import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export const maxDuration = 120;

// ============================================================
// MODELO ATIVO — Troque aqui para alternar entre modelos
// Opcoes: "nano-banana-2" | "gpt-image-1.5"
// ============================================================
const ACTIVE_MODEL: "nano-banana-2" | "gpt-image-1.5" = "gpt-image-1.5";

const KIE_API_KEY = process.env.KIE_API_KEY!;
const KIE_API_BASE = "https://api.kie.ai/api/v1";
const KIE_FILE_BASE = "https://kieai.redpandaai.co";

const COLORING_PROMPT =
  "Transforme essa foto em um desenho para criança colorir";

// ============================================================
// Configuracao de cada modelo
// ============================================================

type AspectOption = { value: string; ratio: number };

type ModelConfig = {
  kieModel: string;
  buildInput: (fileUrl: string, aspectRatio: string) => Record<string, unknown>;
  aspectRatios: AspectOption[];
};

const MODEL_CONFIGS: Record<string, ModelConfig> = {
  "nano-banana-2": {
    kieModel: "nano-banana-2",
    buildInput: (fileUrl, aspectRatio) => ({
      image_input: [fileUrl],
      prompt: COLORING_PROMPT,
      aspect_ratio: aspectRatio,
      resolution: "1K",
      output_format: "png",
    }),
    aspectRatios: [
      { value: "9:16", ratio: 9 / 16 },
      { value: "2:3", ratio: 2 / 3 },
      { value: "3:4", ratio: 3 / 4 },
      { value: "4:5", ratio: 4 / 5 },
      { value: "1:1", ratio: 1 },
      { value: "5:4", ratio: 5 / 4 },
      { value: "4:3", ratio: 4 / 3 },
      { value: "3:2", ratio: 3 / 2 },
      { value: "16:9", ratio: 16 / 9 },
    ],
  },
  "gpt-image-1.5": {
    kieModel: "gpt-image/1.5-image-to-image",
    buildInput: (fileUrl, aspectRatio) => ({
      input_urls: [fileUrl],
      prompt: COLORING_PROMPT,
      aspect_ratio: aspectRatio,
      quality: "medium",
    }),
    aspectRatios: [
      { value: "2:3", ratio: 2 / 3 },
      { value: "1:1", ratio: 1 },
      { value: "3:2", ratio: 3 / 2 },
    ],
  },
};

// ============================================================
// Helpers
// ============================================================

async function getSupabase() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Route handler context
          }
        },
      },
    }
  );
}

function getImageDimensions(
  buf: Buffer
): { width: number; height: number } | null {
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }

  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    while (offset < buf.length - 8) {
      if (buf[offset] !== 0xff) break;
      const marker = buf[offset + 1];
      if (marker === 0xc0 || marker === 0xc2) {
        return {
          height: buf.readUInt16BE(offset + 5),
          width: buf.readUInt16BE(offset + 7),
        };
      }
      offset += 2 + buf.readUInt16BE(offset + 2);
    }
  }

  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50 &&
    buf[12] === 0x56 &&
    buf[13] === 0x50 &&
    buf[14] === 0x38 &&
    buf[15] === 0x20
  ) {
    return {
      width: buf.readUInt16LE(26) & 0x3fff,
      height: buf.readUInt16LE(28) & 0x3fff,
    };
  }

  return null;
}

function detectAspectRatio(width: number, height: number): string {
  const config = MODEL_CONFIGS[ACTIVE_MODEL];
  const ratio = width / height;

  let closest = config.aspectRatios[0];
  let minDiff = Math.abs(ratio - closest.ratio);

  for (const opt of config.aspectRatios) {
    const diff = Math.abs(ratio - opt.ratio);
    if (diff < minDiff) {
      minDiff = diff;
      closest = opt;
    }
  }

  return closest.value;
}

// ============================================================
// Kie.ai API
// ============================================================

async function kieUploadFromUrl(
  publicUrl: string,
  fileName: string
): Promise<string> {
  const res = await fetch(`${KIE_FILE_BASE}/api/file-url-upload`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${KIE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      fileUrl: publicUrl,
      uploadPath: "images/colormoments",
      fileName,
    }),
  });

  const json = await res.json();
  const downloadUrl = json?.data?.downloadUrl ?? json?.downloadUrl;

  if (!downloadUrl) {
    console.error("Kie upload response:", JSON.stringify(json));
    throw new Error("Failed to upload file to Kie.ai");
  }

  return downloadUrl;
}

async function kieCreateTask(
  inputUrl: string,
  aspectRatio: string
): Promise<string> {
  const config = MODEL_CONFIGS[ACTIVE_MODEL];

  const res = await fetch(`${KIE_API_BASE}/jobs/createTask`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${KIE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: config.kieModel,
      input: config.buildInput(inputUrl, aspectRatio),
    }),
  });

  const json = await res.json();
  if (json.code !== 200 || !json.data?.taskId) {
    console.error("Kie createTask response:", JSON.stringify(json));
    throw new Error(`Kie task creation failed: ${json.msg ?? "Unknown"}`);
  }

  return json.data.taskId;
}

async function kiePollResult(taskId: string): Promise<string> {
  const maxAttempts = 36;
  const intervalMs = 3000;

  for (let i = 0; i < maxAttempts; i++) {
    await new Promise((r) => setTimeout(r, intervalMs));

    const res = await fetch(
      `${KIE_API_BASE}/jobs/recordInfo?taskId=${taskId}`,
      { headers: { Authorization: `Bearer ${KIE_API_KEY}` } }
    );

    const json = await res.json();
    const state = json.data?.state;

    if (state === "success") {
      const raw = json.data?.resultJson;
      let result: unknown;
      try {
        result = typeof raw === "string" ? JSON.parse(raw) : raw;
      } catch {
        result = raw;
      }

      const obj = result as Record<string, unknown>;

      if (
        obj?.resultUrls &&
        Array.isArray(obj.resultUrls) &&
        obj.resultUrls.length > 0
      )
        return obj.resultUrls[0] as string;

      if (Array.isArray(result) && result.length > 0) {
        const first = result[0];
        if (typeof first === "string") return first;
        if (first?.url) return first.url;
        if (first?.output_url) return first.output_url;
      }

      if (obj?.url && typeof obj.url === "string") return obj.url;
      if (obj?.output_url && typeof obj.output_url === "string")
        return obj.output_url;

      if (typeof result === "string" && result.startsWith("http"))
        return result;

      console.error("Unexpected resultJson format:", JSON.stringify(raw));
      throw new Error("Could not extract image URL from Kie result");
    }

    if (state === "fail") {
      throw new Error(
        `Kie task failed: ${json.data?.failMsg ?? "Unknown error"}`
      );
    }
  }

  throw new Error("Kie task timed out after polling");
}

// ============================================================
// POST /api/generate
// ============================================================

export async function POST(request: NextRequest) {
  try {
    const supabase = await getSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const formData = await request.formData();
    const imageFile = formData.get("image") as File | null;
    const title = (formData.get("title") as string) || "Sem título";

    if (!imageFile) {
      return NextResponse.json(
        { error: "Nenhuma imagem enviada." },
        { status: 400 }
      );
    }

    if (imageFile.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "A imagem deve ter no máximo 10MB." },
        { status: 400 }
      );
    }

    const pageId = crypto.randomUUID();
    const ext = imageFile.name.split(".").pop() || "png";
    const originalPath = `${user.id}/${pageId}.${ext}`;
    const buffer = Buffer.from(await imageFile.arrayBuffer());

    const { error: uploadError } = await supabase.storage
      .from("originals")
      .upload(originalPath, buffer, {
        contentType: imageFile.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      return NextResponse.json(
        { error: "Erro ao salvar a foto original." },
        { status: 500 }
      );
    }

    const {
      data: { publicUrl: originalUrl },
    } = supabase.storage.from("originals").getPublicUrl(originalPath);

    const { error: insertError } = await supabase
      .from("coloring_pages")
      .insert({
        id: pageId,
        user_id: user.id,
        title,
        original_url: originalUrl,
        status: "processing",
      });

    if (insertError) {
      console.error("Insert error:", insertError);
      return NextResponse.json(
        { error: "Erro ao criar o registro." },
        { status: 500 }
      );
    }

    try {
      const dims = getImageDimensions(buffer);
      const aspectRatio = dims
        ? detectAspectRatio(dims.width, dims.height)
        : "1:1";

      const kieFileUrl = await kieUploadFromUrl(
        originalUrl,
        `${pageId}.${ext}`
      );

      const taskId = await kieCreateTask(kieFileUrl, aspectRatio);
      const resultImageUrl = await kiePollResult(taskId);

      const resultRes = await fetch(resultImageUrl);
      const resultBuffer = Buffer.from(await resultRes.arrayBuffer());

      const coloringPath = `${user.id}/${pageId}.png`;
      const { error: coloringUploadError } = await supabase.storage
        .from("coloring-pages")
        .upload(coloringPath, resultBuffer, {
          contentType: "image/png",
          upsert: false,
        });

      if (coloringUploadError) {
        throw new Error(
          `Storage upload failed: ${coloringUploadError.message}`
        );
      }

      const {
        data: { publicUrl: coloringUrl },
      } = supabase.storage.from("coloring-pages").getPublicUrl(coloringPath);

      await supabase
        .from("coloring_pages")
        .update({ coloring_url: coloringUrl, status: "done" })
        .eq("id", pageId);

      return NextResponse.json({ id: pageId, status: "done" });
    } catch (aiError) {
      console.error("AI generation error:", aiError);

      await supabase.from("coloring_pages").delete().eq("id", pageId);
      await supabase.storage.from("originals").remove([originalPath]);

      return NextResponse.json(
        { error: "Erro ao gerar o desenho com IA. Tente novamente." },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Unexpected error:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
