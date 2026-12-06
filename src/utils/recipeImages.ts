import { createHash, randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { AppError } from "../errors/AppError";

// Read lazily so the value from .env is used even though dotenv runs after imports.
export const getUploadsRoot = (): string => path.resolve(process.env.UPLOADS_DIR ?? "uploads");
export const UPLOADS_URL_PREFIX = "/uploads";
export const MAX_RECIPE_IMAGE_BYTES = 5 * 1024 * 1024;

const recipeImageDir = (): string => path.join(getUploadsRoot(), "recipes");
const RECIPE_IMAGE_URL_PREFIX = `${UPLOADS_URL_PREFIX}/recipes/`;

// The address clients reach this API at, used to turn stored image paths into full URLs.
const getPublicBaseUrl = (): string =>
  (process.env.PUBLIC_API_URL ?? `http://localhost:${process.env.PORT ?? "5000"}`).replace(/\/+$/, "");

// The database stores "/uploads/recipes/<file>"; clients on another origin (the web app) need the full URL.
// Apply it only when building a response; code that deletes or compares images works with the stored path.
export const toPublicImageUrl = (imageUrl: string | null): string | null =>
  imageUrl?.startsWith("/") ? `${getPublicBaseUrl()}${imageUrl}` : imageUrl;

// Gives a recipe nested in another response (such as a meal plan) its full image URL.
export const withPublicRecipeImage = <T extends { recipe: { imageUrl: string | null } }>(item: T): T => ({
  ...item,
  recipe: { ...item.recipe, imageUrl: toPublicImageUrl(item.recipe.imageUrl) },
});

// The file type is read from the file's own bytes, never from the client's Content-Type or file name.
const detectImageExtension = (buffer: Buffer): string | undefined => {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "jpg";
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") return "webp";
  return undefined;
};

export const saveRecipeImage = async (buffer: Buffer): Promise<string> => {
  const extension = detectImageExtension(buffer);
  if (!extension) throw new AppError(415, "Image must be a JPEG, PNG or WebP file.");

  await mkdir(recipeImageDir(), { recursive: true });
  const fileName = `${randomUUID()}.${extension}`;
  await writeFile(path.join(recipeImageDir(), fileName), buffer, { flag: "wx" });
  return `${RECIPE_IMAGE_URL_PREFIX}${fileName}`;
};

// Names the file after a hash of its bytes, so the same image always gets the same URL (used by the seed).
export const saveRecipeImageByContent = async (buffer: Buffer): Promise<string> => {
  const extension = detectImageExtension(buffer);
  if (!extension) throw new AppError(415, "Image must be a JPEG, PNG or WebP file.");

  await mkdir(recipeImageDir(), { recursive: true });
  const fileName = `${createHash("sha256").update(buffer).digest("hex").slice(0, 32)}.${extension}`;
  try {
    await writeFile(path.join(recipeImageDir(), fileName), buffer, { flag: "wx" });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
  }
  return `${RECIPE_IMAGE_URL_PREFIX}${fileName}`;
};

// Removes a stored image. Only paths this module produced are touched; a missing file is not an error.
export const deleteRecipeImage = async (imageUrl: string | null | undefined): Promise<void> => {
  if (!imageUrl?.startsWith(RECIPE_IMAGE_URL_PREFIX)) return;

  const fileName = path.basename(imageUrl);
  if (fileName !== imageUrl.slice(RECIPE_IMAGE_URL_PREFIX.length)) return;

  try {
    await unlink(path.join(recipeImageDir(), fileName));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      console.error(`Could not delete recipe image ${fileName}:`, error);
    }
  }
};
