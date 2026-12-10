import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { NextResponse } from "next/server";
import { auth } from "@/auth";

const UPLOAD_DIR = process.env.UPLOAD_DIR || "/var/www/wp-images/hosted";
const PUBLIC_BASE = "https://img.hdotrade.com/wp-images/hosted";
const MAX_BYTES = 8 * 1024 * 1024;
const TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Sign in to upload an image." }, { status: 401 });
    }

    const form = await request.formData();
    const file = form.get("image");
    if (!file || typeof file === "string" || typeof file.arrayBuffer !== "function") {
      return NextResponse.json({ error: "Choose an image file." }, { status: 400 });
    }

    const ext = TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Use a JPG, PNG, WEBP, or GIF image." },
        { status: 400 }
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    if (bytes.length < 32) {
      return NextResponse.json({ error: "Image file is empty." }, { status: 400 });
    }
    if (bytes.length > MAX_BYTES) {
      return NextResponse.json({ error: "Image must be under 8 MB." }, { status: 400 });
    }

    await mkdir(UPLOAD_DIR, { recursive: true });
    const name = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
    await writeFile(path.join(UPLOAD_DIR, name), bytes);

    return NextResponse.json({ url: `${PUBLIC_BASE}/${name}` });
  } catch (error) {
    console.error("Image upload failed:", error);
    return NextResponse.json({ error: "Image upload failed." }, { status: 500 });
  }
}
