import { revalidatePath } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

type WebhookBody = {
  _type?: string;
  slug?: { current?: string } | null;
};

export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "SANITY_REVALIDATE_SECRET not configured" },
      { status: 500 },
    );
  }

  const { isValidSignature, body } = await parseBody<WebhookBody>(req, secret);
  if (!isValidSignature) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }
  if (!body?._type) {
    return NextResponse.json({ error: "Missing _type" }, { status: 400 });
  }

  revalidatePath("/resources/blog");
  if (body.slug?.current) {
    revalidatePath(`/resources/blog/${body.slug.current}`);
  }

  return NextResponse.json({
    revalidated: true,
    type: body._type,
    slug: body.slug?.current ?? null,
  });
}
