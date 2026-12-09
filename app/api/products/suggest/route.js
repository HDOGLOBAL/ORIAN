import { NextResponse } from "next/server";
import { dbConnect } from "@/service/mongo";
import { productModel } from "@/models/product-models";

function escapeRegex(value = "") {
  return String(value).replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
}

export async function GET(request) {
  const query = new URL(request.url).searchParams.get("q")?.trim() || "";
  if (query.length < 2) {
    return NextResponse.json({ products: [] });
  }

  try {
    await dbConnect();
    const regex = new RegExp(escapeRegex(query), "i");
    const products = await productModel
      .find({
        isActive: true,
        $or: [{ name: regex }, { sku: regex }],
      })
      .select("name sku")
      .limit(8)
      .lean();

    return NextResponse.json({
      products: products.map((product) => ({
        id: product._id.toString(),
        name: product.name,
        sku: product.sku || "",
      })),
    });
  } catch (error) {
    console.error("Product suggest failed:", error);
    return NextResponse.json({ products: [] }, { status: 500 });
  }
}
