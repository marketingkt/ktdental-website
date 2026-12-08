import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

/**
 * Sanity webhook → instant updates after publishing.
 * In sanity.io/manage → API → Webhooks: URL https://<domain>/api/revalidate,
 * trigger on create/update/delete, projection {_type}, secret = SANITY_REVALIDATE_SECRET.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return NextResponse.json({ ok: false, error: "Not configured" }, { status: 500 });
  const { isValidSignature, body } = await parseBody<{ _type?: string }>(req, secret);
  if (!isValidSignature) return NextResponse.json({ ok: false, error: "Invalid signature" }, { status: 401 });
  revalidateTag("sanity");
  return NextResponse.json({ ok: true, type: body?._type });
}
