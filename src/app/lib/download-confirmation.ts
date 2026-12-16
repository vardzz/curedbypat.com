import type { ConfirmedBookingDetails } from "@/app/components/booking/BookingConfirmationModal";
import { siteConfig } from "@/app/content/site";
import { formatPeso } from "@/app/lib/format";

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

function drawMapPinIcon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
) {
  const s = size / 24;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.beginPath();
  ctx.moveTo(20, 10);
  ctx.bezierCurveTo(20, 16, 12, 22, 12, 22);
  ctx.bezierCurveTo(12, 22, 4, 16, 4, 10);
  ctx.arc(12, 10, 8, Math.PI, 0, false);
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(12, 10, 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawExclamationIcon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
) {
  const s = size / 24;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.beginPath();
  ctx.arc(12, 12, 10, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(12, 8);
  ctx.lineTo(12, 12);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(12, 16);
  ctx.lineTo(12.01, 16);
  ctx.stroke();
  ctx.restore();
}

function measureWrappedLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = testLine;
    }
  }
  if (line) {
    lines.push(line);
  }
  return lines;
}

function drawLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  y: number,
  lineHeight: number,
): number {
  let currentY = y;
  for (const line of lines) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function downloadBookingConfirmation(
  booking: ConfirmedBookingDetails,
): Promise<void> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const rootStyles = getComputedStyle(document.documentElement);
  const sansFont =
    rootStyles.getPropertyValue("--font-sans").trim() ||
    '"DM Sans", Arial, sans-serif';
  const serifFont =
    rootStyles.getPropertyValue("--font-serif").trim() ||
    '"Playfair Display", Georgia, serif';
  const scriptFont =
    rootStyles.getPropertyValue("--font-script").trim() ||
    '"Pinyon Script", Georgia, serif';

  // Mobile-first logical width (760px) rendered at 2x Retina (1520px)
  // so text remains crisp and readable on phone screens without zooming.
  const width = 760;
  const scale = 2;
  const padX = 44;
  const cardX = padX;
  const cardW = width - padX * 2;
  const innerX = cardX + 28;
  const innerW = cardW - 56;

  // Measure dynamic card heights first using an offscreen context
  const measureCanvas = document.createElement("canvas");
  const mCtx = measureCanvas.getContext("2d");
  if (!mCtx) return;

  mCtx.font = `500 19px ${sansFont}`;
  const addressLines = measureWrappedLines(
    mCtx,
    `Address: ${siteConfig.location ?? ""}`,
    innerW,
  );
  const pinLines = measureWrappedLines(
    mCtx,
    "Exact address & map pins are shared privately via @curedbypat.x on Instagram.",
    innerW,
  );
  const gateLines = measureWrappedLines(
    mCtx,
    "Bring a valid ID for village gate security. No tricycles inside; parking available with heads-up.",
    innerW,
  );

  const studioLineH = 27;
  const studioCardH =
    66 +
    addressLines.length * studioLineH +
    10 +
    pinLines.length * studioLineH +
    10 +
    gateLines.length * studioLineH +
    24;

  const rules = [
    "1. Softgel & BIAB services only. Book or inform us ahead for removal.",
    "2. Arrive 10 mins early. Late fees: 10 min (₱350) · 15 min (₱400) · 20 min (auto-cancel).",
    "3. Message @curedbypat.x on Instagram with this pass & your nail inspo photo.",
    "4. Come alone (no companions, kids, or pets) with clean, dry hands.",
  ];
  mCtx.font = `400 19px ${sansFont}`;
  const ruleBlocks = rules.map((rule) => measureWrappedLines(mCtx, rule, innerW));
  const ruleLineH = 26;
  const remindersCardH =
    66 +
    ruleBlocks.reduce((acc, lines) => acc + lines.length * ruleLineH + 12, 0) +
    14;

  const passCardH = 382;
  const headerBottomY = 264;
  const passCardY = headerBottomY;
  const studioCardY = passCardY + passCardH + 22;
  const remindersCardY = studioCardY + studioCardH + 22;
  const footerY = remindersCardY + remindersCardH + 54;
  const height = footerY + 56;

  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(scale, scale);

  // Background
  ctx.fillStyle = "#FAF6F0";
  ctx.fillRect(0, 0, width, height);

  // Outer card frame
  ctx.strokeStyle = "rgba(43, 27, 18, 0.14)";
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 20, 20, width - 40, height - 40, 28);
  ctx.stroke();

  // Logo badge (transparent monogram, no circular clip)
  const logo = await loadImage("/official-logo.png");
  if (logo) {
    ctx.drawImage(logo, width / 2 - 36, 42, 72, 72);
  }

  // Brand name
  ctx.textAlign = "center";
  ctx.fillStyle = "#400000";
  ctx.font = `700 18px ${sansFont}`;
  ctx.fillText(siteConfig.name.toUpperCase(), width / 2, 144);

  // Calligraphic script headline (Pinyon Script)
  ctx.fillStyle = "#400000";
  ctx.font = `400 42px ${scriptFont}`;
  ctx.fillText("Your nail appointment is confirmed! ♡", width / 2, 198);

  // Confirmed subtitle
  ctx.fillStyle = "#5C493A";
  ctx.font = `400 17px ${sansFont}`;
  ctx.fillText(
    "Present this confirmation pass upon arrival at the studio.",
    width / 2,
    228,
  );

  // 1. Appointment Pass Card
  ctx.fillStyle = "#FFFFFF";
  drawRoundedRect(ctx, cardX, passCardY, cardW, passCardH, 22);
  ctx.fill();
  ctx.strokeStyle = "rgba(43, 27, 18, 0.14)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Pass Header Band
  ctx.save();
  drawRoundedRect(ctx, cardX, passCardY, cardW, 64, 22);
  ctx.clip();
  ctx.fillStyle = "#F5EFE6";
  ctx.fillRect(cardX, passCardY, cardW, 64);
  ctx.restore();

  ctx.strokeStyle = "rgba(43, 27, 18, 0.1)";
  ctx.beginPath();
  ctx.moveTo(cardX, passCardY + 64);
  ctx.lineTo(cardX + cardW, passCardY + 64);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#400000";
  ctx.font = `700 16px ${sansFont}`;
  ctx.fillText("APPOINTMENT PASS", innerX, passCardY + 38);

  // Reference pill in Pass Header
  const refText = booking.referenceCode;
  ctx.font = '700 18px "Courier New", monospace';
  const refW = ctx.measureText(refText).width + 32;
  const refX = cardX + cardW - 28 - refW;
  const refY = passCardY + 14;
  ctx.fillStyle = "#FFFFFF";
  drawRoundedRect(ctx, refX, refY, refW, 36, 18);
  ctx.fill();
  ctx.strokeStyle = "rgba(64, 0, 0, 0.25)";
  ctx.lineWidth = 1.25;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#400000";
  ctx.fillText(refText, refX + refW / 2, refY + 24);

  // Highlighted Schedule Banner
  const schedY = passCardY + 84;
  ctx.fillStyle = "#FAF6F0";
  drawRoundedRect(ctx, innerX, schedY, innerW, 64, 14);
  ctx.fill();
  ctx.strokeStyle = "rgba(43, 27, 18, 0.1)";
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#6B5747";
  ctx.font = `600 15px ${sansFont}`;
  ctx.fillText("DATE & TIME", innerX + 18, schedY + 24);

  ctx.fillStyle = "#2B1B12";
  ctx.font = `600 22px ${serifFont}`;
  ctx.fillText(
    `${booking.readableDate} · ${booking.timeLabel}`,
    innerX + 18,
    schedY + 50,
  );

  // Pass Detail Rows
  const detailRows: Array<[string, string]> = [
    ["Nailtech", booking.technicianName],
    ["Service", booking.serviceName],
    ["Removal", booking.removalLabel],
  ];

  let rowY = schedY + 104;
  detailRows.forEach(([label, value], idx) => {
    ctx.textAlign = "left";
    ctx.fillStyle = "#6B5747";
    ctx.font = `500 19px ${sansFont}`;
    ctx.fillText(label, innerX, rowY);

    ctx.textAlign = "right";
    ctx.fillStyle = "#2B1B12";
    ctx.font = `600 21px ${serifFont}`;
    ctx.fillText(value, cardX + cardW - 28, rowY);

    if (idx < detailRows.length - 1) {
      ctx.strokeStyle = "rgba(43, 27, 18, 0.08)";
      ctx.beginPath();
      ctx.moveTo(innerX, rowY + 18);
      ctx.lineTo(cardX + cardW - 28, rowY + 18);
      ctx.stroke();
    }
    rowY += 48;
  });

  // Dashed divider + Estimated starting rate footer
  const rateRowY = passCardY + passCardH - 58;
  ctx.save();
  ctx.setLineDash([6, 5]);
  ctx.strokeStyle = "rgba(43, 27, 18, 0.18)";
  ctx.beginPath();
  ctx.moveTo(innerX, rateRowY);
  ctx.lineTo(cardX + cardW - 28, rateRowY);
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = "left";
  ctx.fillStyle = "#6B5747";
  ctx.font = `600 18px ${sansFont}`;
  ctx.fillText("Estimated starting rate", innerX, rateRowY + 36);

  ctx.textAlign = "right";
  ctx.fillStyle = "#400000";
  ctx.font = `600 26px ${serifFont}`;
  ctx.fillText(
    formatPeso(booking.estimatedPrice),
    cardX + cardW - 28,
    rateRowY + 37,
  );

  // 2. Getting to our studio Card
  ctx.fillStyle = "#FFFFFF";
  drawRoundedRect(ctx, cardX, studioCardY, cardW, studioCardH, 22);
  ctx.fill();
  ctx.strokeStyle = "rgba(43, 27, 18, 0.12)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  drawMapPinIcon(ctx, innerX - 1, studioCardY + 23, 17, "#400000");
  ctx.textAlign = "left";
  ctx.fillStyle = "#400000";
  ctx.font = `700 16px ${sansFont}`;
  ctx.fillText("GETTING TO OUR STUDIO", innerX + 22, studioCardY + 38);

  ctx.fillStyle = "#2B1B12";
  ctx.font = `500 19px ${sansFont}`;
  let sy = drawLines(ctx, addressLines, innerX, studioCardY + 74, studioLineH);
  sy += 10;
  ctx.fillStyle = "#5C493A";
  sy = drawLines(ctx, pinLines, innerX, sy, studioLineH);
  sy += 10;
  drawLines(ctx, gateLines, innerX, sy, studioLineH);

  // 3. Before your nail appointment Card
  ctx.fillStyle = "#EFE5D8";
  drawRoundedRect(ctx, cardX, remindersCardY, cardW, remindersCardH, 22);
  ctx.fill();
  ctx.strokeStyle = "rgba(43, 27, 18, 0.12)";
  ctx.stroke();

  drawExclamationIcon(ctx, innerX - 1, remindersCardY + 23, 17, "#400000");
  ctx.textAlign = "left";
  ctx.fillStyle = "#400000";
  ctx.font = `700 16px ${sansFont}`;
  ctx.fillText("BEFORE YOUR NAIL APPOINTMENT", innerX + 22, remindersCardY + 38);

  ctx.fillStyle = "#2B1B12";
  ctx.font = `400 19px ${sansFont}`;
  let ry = remindersCardY + 74;
  for (const lines of ruleBlocks) {
    ry = drawLines(ctx, lines, innerX, ry, ruleLineH) + 12;
  }

  // Footer sign-off (Pinyon Script)
  ctx.textAlign = "center";
  ctx.fillStyle = "#400000";
  ctx.font = `400 30px ${scriptFont}`;
  ctx.fillText(
    "Thank you for choosing Cured by Pat. See you soon, babe! ♡",
    width / 2,
    footerY,
  );

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!blob) return;

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `curedbypat-${booking.referenceCode}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
