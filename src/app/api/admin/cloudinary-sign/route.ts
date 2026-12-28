import crypto from "crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";

/** Returns a short-lived signed payload for direct client upload to Cloudinary. */
export async function POST(req: Request) {
  const deny = await requireAdmin(req, { mutating: true, requireDb: false });
  if (deny) return deny;

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json(
      { error: "Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in .env, or paste an image URL instead." },
      { status: 400 }
    );
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "prathxnm/resources";
  const toSign = `folder=${folder}&timestamp=${timestamp}`;
  const signature = crypto.createHash("sha1").update(`${toSign}${apiSecret}`).digest("hex");

  return NextResponse.json({ cloudName, apiKey, timestamp, folder, signature });
}
