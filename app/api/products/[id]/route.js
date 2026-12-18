import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { validateProductInput } from "@/lib/productValidation";

function parseProductId(rawId) {
  if (typeof rawId !== "string" || !/^\d+$/.test(rawId)) {
    return null;
  }

  const parsed = Number(rawId);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

export async function PUT(request, { params }) {
  const { id } = await params;
  const productId = parseProductId(id);

  if (!productId) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const validation = validateProductInput(body);
  if (validation.error) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const { name, category, price } = validation.data;

  try {
    const result = await pool.query(
      "UPDATE products SET name = $1, category = $2, price = $3 WHERE id = $4 RETURNING id, name, category, price, created_at",
      [name, category, price, productId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json(result.rows[0], { status: 200 });
  } catch (error) {
    console.error("Failed to update product:", error);
    return NextResponse.json(
      { error: "Failed to update the product in the database." },
      { status: 500 }
    );
  }
}

export const PATCH = PUT;

export async function DELETE(_request, { params }) {
  const { id } = await params;
  const productId = parseProductId(id);

  if (!productId) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  try {
    const result = await pool.query(
      "DELETE FROM products WHERE id = $1 RETURNING id, name",
      [productId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json(
      {
        message: "Product deleted successfully.",
        id: result.rows[0].id,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to delete product:", error);
    return NextResponse.json(
      { error: "Failed to delete the product from the database." },
      { status: 500 }
    );
  }
}
