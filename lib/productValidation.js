export const MAX_PRODUCT_NAME_LENGTH = 100;
export const MAX_PRODUCT_CATEGORY_LENGTH = 50;
export const MAX_PRODUCT_PRICE = 99999999.99;

/**
 * Validates and normalizes product payload fields for create and update flows.
 */
export function validateProductInput(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { error: "Request body must be a JSON object." };
  }

  const { name, category, price } = input;

  if (typeof name !== "string" || name.trim() === "") {
    return { error: "Product name is required." };
  }

  const trimmedName = name.trim();
  if (trimmedName.length > MAX_PRODUCT_NAME_LENGTH) {
    return {
      error: `Product name must be ${MAX_PRODUCT_NAME_LENGTH} characters or fewer.`,
    };
  }

  if (typeof category !== "string" || category.trim() === "") {
    return { error: "Category is required." };
  }

  const trimmedCategory = category.trim();
  if (trimmedCategory.length > MAX_PRODUCT_CATEGORY_LENGTH) {
    return {
      error: `Category must be ${MAX_PRODUCT_CATEGORY_LENGTH} characters or fewer.`,
    };
  }

  if (
    price === undefined ||
    price === null ||
    (typeof price !== "number" && typeof price !== "string") ||
    String(price).trim() === ""
  ) {
    return { error: "Price is required." };
  }

  const parsedPrice = Number(price);
  if (!Number.isFinite(parsedPrice)) {
    return { error: "Please enter a valid number for price." };
  }

  if (parsedPrice <= 0) {
    return { error: "Price must be greater than 0." };
  }

  if (parsedPrice > MAX_PRODUCT_PRICE) {
    return { error: `Price must not exceed ${MAX_PRODUCT_PRICE}.` };
  }

  return {
    data: {
      name: trimmedName,
      category: trimmedCategory,
      price: parsedPrice,
    },
  };
}
