import { randomUUID } from "crypto";
import { NextResponse } from "next/server";

const BUSINESS_NAME = process.env.BUSINESS_NAME || "Bid Check Pro";

function cleanString(value, max = 5000) {
  return String(value || "").trim().slice(0, max);
}

function cleanFiles(files) {
  if (!Array.isArray(files)) return [];

  return files.slice(0, 10).map((file, index) => ({
    id: cleanString(file?.id || `file_${index}`, 120),
    name: cleanString(file?.name || "Unnamed file", 240),
    size: cleanString(file?.size || "", 40),
    type: cleanString(file?.type || "File", 80),
    uploadedAt: cleanString(file?.uploadedAt || new Date().toISOString(), 80),
  }));
}

async function notifyWebhook(lead) {
  const webhookUrl = process.env.ZAPIER_WEBHOOK_URL;
  if (!webhookUrl) return { delivered: false };

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(lead),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Webhook failed with status ${response.status}`);
  }

  return { delivered: true };
}

export async function POST(request) {
  try {
    const body = await request.json();

    const name = cleanString(body?.name, 120);
    const contact = cleanString(body?.contact, 160);
    const projectType = cleanString(body?.projectType, 160);
    const details = cleanString(body?.details, 5000);
    const service = cleanString(body?.service, 12);

    if (!name) {
      return NextResponse.json({ error: "Name is required." }, { status: 400 });
    }

    if (!contact) {
      return NextResponse.json({ error: "Contact is required." }, { status: 400 });
    }

    if (!projectType) {
      return NextResponse.json({ error: "Project type is required." }, { status: 400 });
    }

    if (details.length < 14) {
      return NextResponse.json({ error: "Please add more project detail." }, { status: 400 });
    }

    const lead = {
      id: randomUUID(),
      businessName: cleanString(body?.businessName || BUSINESS_NAME, 120),
      name,
      contact,
      service,
      projectType,
      budget: cleanString(body?.budget, 80),
      timeline: cleanString(body?.timeline || "ASAP", 80),
      details,
      lang: cleanString(body?.lang || "en", 10),
      country: cleanString(body?.country, 100),
      coords: body?.coords && typeof body.coords === "object"
        ? {
            lat: Number(body.coords.lat),
            lng: Number(body.coords.lng),
          }
        : null,
      radiusMiles: Number(body?.radiusMiles) || 100,
      files: cleanFiles(body?.files),
      status: "new",
      savedAt: new Date().toISOString(),
    };

    let webhookDelivered = false;

    try {
      const webhook = await notifyWebhook(lead);
      webhookDelivered = webhook.delivered;
    } catch (error) {
      console.error("Lead webhook error:", error);
    }

    return NextResponse.json({
      ok: true,
      lead,
      webhookDelivered,
      note: webhookDelivered
        ? "Lead captured and webhook sent."
        : "Lead captured. Add ZAPIER_WEBHOOK_URL to forward it automatically.",
    });
  } catch (error) {
    console.error("Leads route error:", error);
    return NextResponse.json({ error: "Unable to save lead." }, { status: 500 });
  }
}

export function GET() {
  return new NextResponse("Method Not Allowed", {
    status: 405,
    headers: { Allow: "POST" },
  });
}
