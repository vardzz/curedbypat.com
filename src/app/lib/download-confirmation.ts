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

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(/\s+/);
  let line = "";
  let currentY = y;

  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = word;
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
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
  const width = 1080;
  const height = 1540;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Background
  ctx.fillStyle = "#FAF6F0";
  ctx.fillRect(0, 0, width, height);

  // Outer subtle border
  ctx.strokeStyle = "rgba(43, 27, 18, 0.14)";
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 36, 36, width - 72, height - 72, 36);
  ctx.stroke();

  // Logo badge
  const logo = await loadImage("/brand/logo-badge.webp");
  if (logo) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(width / 2, 128, 48, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(logo, width / 2 - 48, 80, 96, 96);
    ctx.restore();
  }

  // Brand name
  ctx.textAlign = "center";
  ctx.fillStyle = "#400000";
  ctx.font = '700 22px "DM Sans", Arial, sans-serif';
  ctx.fillText(siteConfig.name.toUpperCase(), width / 2, 212);

  // Heading
  ctx.fillStyle = "#400000";
  ctx.font = 'italic 600 44px Georgia, "Times New Roman", serif';
  ctx.fillText("Your nail appointment is confirmed! ♡", width / 2, 274);

  // Reference pill
  const refText = `Reference: ${booking.referenceCode}`;
  ctx.font = '600 22px "Courier New", monospace';
  const refWidth = ctx.measureText(refText).width + 56;
  ctx.fillStyle = "#FFFFFF";
  drawRoundedRect(ctx, (width - refWidth) / 2, 304, refWidth, 50, 25);
  ctx.fill();
  ctx.strokeStyle = "rgba(64, 0, 0, 0.22)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#400000";
  ctx.fillText(refText, width / 2, 337);

  // Summary card
  const cardX = 84;
  const cardW = width - 168;
  ctx.fillStyle = "#FFFFFF";
  drawRoundedRect(ctx, cardX, 386, cardW, 350, 24);
  ctx.fill();
  ctx.strokeStyle = "rgba(43, 27, 18, 0.12)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const rows: Array<[string, string, boolean?]> = [
    ["Date & Time", `${booking.readableDate} · ${booking.timeLabel}`],
    ["Nailtech", booking.technicianName],
    ["Service", booking.serviceName],
    ["Removal", booking.removalLabel],
    ["Estimated starting rate", formatPeso(booking.estimatedPrice), true],
  ];

  let rowY = 446;
  rows.forEach(([label, value, highlight], idx) => {
    ctx.textAlign = "left";
    ctx.fillStyle = "#6B5747";
    ctx.font = '500 22px "DM Sans", Arial, sans-serif';
    ctx.fillText(label, cardX + 36, rowY);

    ctx.textAlign = "right";
    ctx.fillStyle = highlight ? "#400000" : "#2B1B12";
    ctx.font = highlight
      ? '700 28px "DM Sans", Arial, sans-serif'
      : '600 22px "DM Sans", Arial, sans-serif';
    ctx.fillText(value, cardX + cardW - 36, rowY);

    if (idx < rows.length - 1) {
      ctx.strokeStyle = "rgba(43, 27, 18, 0.1)";
      ctx.beginPath();
      ctx.moveTo(cardX + 36, rowY + 24);
      ctx.lineTo(cardX + cardW - 36, rowY + 24);
      ctx.stroke();
    }
    rowY += 66;
  });

  // Getting to our studio
  ctx.fillStyle = "#FFFFFF";
  drawRoundedRect(ctx, cardX, 766, cardW, 270, 24);
  ctx.fill();
  ctx.strokeStyle = "rgba(43, 27, 18, 0.12)";
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#400000";
  ctx.font = '700 18px "DM Sans", Arial, sans-serif';
  ctx.fillText("GETTING TO OUR STUDIO", cardX + 36, 814);

  ctx.fillStyle = "#2B1B12";
  ctx.font = '500 20px "DM Sans", Arial, sans-serif';
  let yCursor = drawWrappedText(
    ctx,
    `Address: ${siteConfig.location ?? ""}`,
    cardX + 36,
    854,
    cardW - 72,
    28,
  );
  ctx.fillStyle = "#5C493A";
  yCursor = drawWrappedText(
    ctx,
    "Angkas / Google Maps / Joyride: “Krabby’s Place.”  |  Grab: “Blk 36 Lot 5, Jubilation Enclave North”",
    cardX + 36,
    yCursor + 8,
    cardW - 72,
    28,
  );
  drawWrappedText(
    ctx,
    "Bring a valid ID for village gate security. No tricycles inside the subdivision; parking available with advance heads-up.",
    cardX + 36,
    yCursor + 8,
    cardW - 72,
    28,
  );

  // Studio reminders
  ctx.fillStyle = "#EFE5D8";
  drawRoundedRect(ctx, cardX, 1064, cardW, 340, 24);
  ctx.fill();
  ctx.strokeStyle = "rgba(43, 27, 18, 0.12)";
  ctx.stroke();

  ctx.fillStyle = "#400000";
  ctx.font = '700 18px "DM Sans", Arial, sans-serif';
  ctx.fillText("BEFORE YOUR NAIL APPOINTMENT", cardX + 36, 1112);

  ctx.fillStyle = "#2B1B12";
  ctx.font = '400 19px "DM Sans", Arial, sans-serif';
  const rules = [
    "1. Softgel & BIAB services only. Book or inform us in advance for removal.",
    "2. Arrive 10 mins early. Late fees: 10 min (₱350) · 15 min (₱400) · 20 min (auto-cancel).",
    "3. Send your nail inspiration photo ahead of time for custom quotes.",
    "4. Come alone, please (no companions, children, or pets). Clean, dry hands.",
  ];
  let ruleY = 1152;
  for (const rule of rules) {
    ruleY =
      drawWrappedText(ctx, rule, cardX + 36, ruleY, cardW - 72, 26) + 12;
  }

  // Footer sign-off
  ctx.textAlign = "center";
  ctx.fillStyle = "#400000";
  ctx.font = 'italic 500 26px Georgia, "Times New Roman", serif';
  ctx.fillText(
    "Thank you for choosing Cured by Pat. See you soon, babe! ♡",
    width / 2,
    1462,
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
