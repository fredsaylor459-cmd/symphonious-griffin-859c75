import { NextResponse } from "next/server";

const OFFER_AMOUNTS = new Set(["79", "149", "349"]);
const BUSINESS_NAME = process.env.BUSINESS_NAME || "Bid Check Pro";
const CASH_APP_HANDLE = (process.env.CASH_APP_HANDLE || "saylorfred").replace(/^\$/, "");

function cleanString(value, max = 200) {
  return String(value || "").trim().slice(0, max);
}

function buildCashAppLink({ handle, name, amount, projectType }) {
  const safeName = cleanString(name || "Client", 80) || "Client";
  const safeAmount = cleanString(amount, 12);
  const safeProject = cleanString(projectType || "Project review", 60) || "Project review";
  const note = `${safeName} - ${safeProject} - ${BUSINESS_NAME}`;
  return `https://cash.app/$${handle}/${safeAmount}?note=${encodeURIComponent(note)}`;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const amount = cleanString(body?.amount, 12);

    if (!OFFER_AMOUNTS.has(amount)) {
      return NextResponse.json({ error: "Invalid review amount." }, { status: 400 });
    }

    if (!CASH_APP_HANDLE) {
      return NextResponse.json({ error: "Missing CASH_APP_HANDLE." }, { status: 500 });
    }

    const url = buildCashAppLink({
      handle: CASH_APP_HANDLE,
      name: body?.name,
      amount,
      projectType: body?.projectType,
    });

    return NextResponse.json({
      ok: true,
      provider: "cashapp",
      leadId: cleanString(body?.leadId, 80),
      url,
    });
  } catch (error) {
    console.error("Checkout route error:", error);
    return NextResponse.json({ error: "Unable to create checkout link." }, { status: 500 });
  }
}

export function GET() {
  return new NextResponse("Method Not Allowed", {
    status: 405,
    headers: { Allow: "POST" },
  });
}
