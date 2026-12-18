import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { validateProductInput } from "@/lib/productValidation";

export async function GET() {
  try {
    const result = await pool.query(
      "SELECT id, name, category, price, created_at FROM products ORDER BY created_at DESC, id DESC"
    );
    return NextResponse.json(result.rows, { status: 200 });
  } catch (error) {
    console.error("Failed to fetch products:", error);
    return NextResponse.json(
      { error: "Failed to fetch products from the database." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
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
      "INSERT INTO products (name, category, price) VALUES ($1, $2, $3) RETURNING id, name, category, price, created_at",
      [name, category, price]
    );

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error("Failed to create product:", error);
    return NextResponse.json(
      { error: "Failed to save the product to the database." },
      { status: 500 }
    );
  }
}
