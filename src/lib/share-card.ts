/**
 * Generador de "Tarjeta para Estados de WhatsApp" (1080×1920) en el celular.
 * Motor de crecimiento orgánico $0: cada fundación difunde sus casos con el
 * enlace al test de compatibilidad, sin diseñador y sin gastar datos extra.
 */
import { BRAND, CITY_INFO } from "@/config/brand";
import type { Pet } from "@/lib/types";

const STATUS_LINE: Record<Pet["status"], string> = {
  DISPONIBLE_ADOPCION: "Busca familia definitiva",
  EN_RECUPERACION_APADRINABLE: "En recuperación · busca padrinos",
  URGENTE_HOGAR_PASO: "URGENTE · busca hogar de paso",
  EN_PROCESO: "En proceso de adopción",
  ADOPTADO: "¡Ya tiene familia!",
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("No se pudo cargar la foto."));
    img.src = src;
  });
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export async function renderShareCard(pet: Pet, petUrl: string): Promise<Blob> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Este celular no permitió generar la tarjeta.");

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, "#064e3b");
  grad.addColorStop(1, "#0f172a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#a7f3d0";
  ctx.font = "700 44px system-ui, sans-serif";
  ctx.fillText(`${BRAND.name} · ${CITY_INFO[pet.city].chip}`, 72, 130);

  // Foto (si la fuente no permite CORS, usamos un marco vacío en vez de fallar).
  const photoTop = 190;
  const photoSize = W - 144;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(72, photoTop, photoSize, photoSize, 48);
  ctx.clip();
  ctx.fillStyle = "#134e4a";
  ctx.fillRect(72, photoTop, photoSize, photoSize);
  try {
    const src = pet.photos[0];
    if (src) {
      const img = await loadImage(src);
      const scale = Math.max(photoSize / img.width, photoSize / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, 72 + (photoSize - dw) / 2, photoTop + (photoSize - dh) / 2, dw, dh);
    }
  } catch {
    /* sin foto: se conserva el marco */
  }
  ctx.restore();

  let y = photoTop + photoSize + 110;
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 104px system-ui, sans-serif";
  ctx.fillText(pet.name, 72, y);

  y += 74;
  ctx.fillStyle = pet.status === "URGENTE_HOGAR_PASO" ? "#fbbf24" : "#6ee7b7";
  ctx.font = "700 48px system-ui, sans-serif";
  ctx.fillText(STATUS_LINE[pet.status], 72, y);

  y += 70;
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "400 40px system-ui, sans-serif";
  for (const line of wrapText(ctx, pet.story, W - 144).slice(0, 4)) {
    ctx.fillText(line, 72, y);
    y += 54;
  }

  ctx.fillStyle = "#10b981";
  ctx.beginPath();
  ctx.roundRect(72, H - 300, W - 144, 170, 40);
  ctx.fill();
  ctx.fillStyle = "#022c22";
  ctx.font = "800 46px system-ui, sans-serif";
  ctx.fillText("¿Eres compatible? Test de 2 minutos:", 112, H - 222);
  ctx.font = "600 38px system-ui, sans-serif";
  ctx.fillText(petUrl.replace(/^https?:\/\//, "").slice(0, 46), 112, H - 162);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("No se pudo generar la imagen."))), "image/png"),
  );
}

/** Comparte por la hoja nativa (WhatsApp, Instagram) o descarga si no se puede. */
export async function shareOrDownloadCard(pet: Pet, petUrl: string): Promise<"compartida" | "descargada"> {
  const blob = await renderShareCard(pet, petUrl);
  const file = new File([blob], `${pet.name.replace(/[^\p{L}\p{N}]+/gu, "_")}_${BRAND.name}.png`, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title: pet.name, text: `${pet.name} · ${petUrl}` });
    return "compartida";
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return "descargada";
}
