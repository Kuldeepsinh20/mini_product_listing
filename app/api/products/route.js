import { NextResponse } from "next/server";
import pool from "@/lib/db";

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

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Request body must be a JSON object." },
      { status: 400 }
    );
  }

  const { name, category, price } = body;

  if (typeof name !== "string" || name.trim() === "") {
    return NextResponse.json(
      { error: "Product name is required and cannot be empty." },
      { status: 400 }
    );
  }

  const trimmedName = name.trim();
  if (trimmedName.length > 100) {
    return NextResponse.json(
      { error: "Product name must be 100 characters or fewer." },
      { status: 400 }
    );
  }

  if (typeof category !== "string" || category.trim() === "") {
    return NextResponse.json(
      { error: "Product category is required and cannot be empty." },
      { status: 400 }
    );
  }

  const trimmedCategory = category.trim();
  if (trimmedCategory.length > 50) {
    return NextResponse.json(
      { error: "Product category must be 50 characters or fewer." },
      { status: 400 }
    );
  }

  if (
    price === undefined ||
    price === null ||
    (typeof price !== "number" && typeof price !== "string") ||
    String(price).trim() === ""
  ) {
    return NextResponse.json(
      { error: "Product price is required." },
      { status: 400 }
    );
  }

  const parsedPrice = Number(price);
  if (!Number.isFinite(parsedPrice)) {
    return NextResponse.json(
      { error: "Product price must be a valid number." },
      { status: 400 }
    );
  }

  if (parsedPrice < 0) {
    return NextResponse.json(
      { error: "Product price must not be negative." },
      { status: 400 }
    );
  }

  if (parsedPrice > 99999999.99) {
    return NextResponse.json(
      { error: "Product price must not exceed 99999999.99." },
      { status: 400 }
    );
  }

  try {
    const result = await pool.query(
      "INSERT INTO products (name, category, price) VALUES ($1, $2, $3) RETURNING id, name, category, price, created_at",
      [trimmedName, trimmedCategory, parsedPrice]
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
