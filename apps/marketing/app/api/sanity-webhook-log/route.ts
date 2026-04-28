import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

type WebhookBody = {
  _id?: string;
  _type?: string;
  _rev?: string;
  slug?: { current?: string } | null;
};

export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    console.error("[sanity-webhook-log] SANITY_REVALIDATE_SECRET not set");
    return NextResponse.json({ error: "Not configured" }, { status: 500 });
  }

  const { isValidSignature, body } = await parseBody<WebhookBody>(req, secret);
  const event = req.headers.get("sanity-operation") ?? "unknown";

  console.log(
    JSON.stringify({
      source: "sanity-webhook",
      validSignature: isValidSignature,
      operation: event,
      docId: body?._id,
      docType: body?._type,
      rev: body?._rev,
      slug: body?.slug?.current ?? null,
      receivedAt: new Date().toISOString(),
    }),
  );

  if (!isValidSignature) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }
  return NextResponse.json({ logged: true });
}
