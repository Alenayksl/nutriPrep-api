import { RequestHandler } from "express";
import multer from "multer";
import { AppError } from "../errors/AppError";
import { MAX_RECIPE_IMAGE_BYTES } from "../utils/recipeImages";

const recipeImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_RECIPE_IMAGE_BYTES, files: 1, fields: 0 },
}).single("image");

const MULTER_MESSAGES: Partial<Record<multer.ErrorCode, [number, string]>> = {
  LIMIT_FILE_SIZE: [413, `Image must be at most ${MAX_RECIPE_IMAGE_BYTES / (1024 * 1024)} MB.`],
  LIMIT_FILE_COUNT: [400, "Send a single image."],
  LIMIT_UNEXPECTED_FILE: [400, 'Send the image in a multipart field named "image".'],
  LIMIT_FIELD_COUNT: [400, 'Send only the "image" field.'],
};

// Parses a multipart/form-data body with one file in the "image" field into req.file.
export const uploadRecipeImage: RequestHandler = (req, res, next) => {
  if (!req.is("multipart/form-data")) {
    next(new AppError(415, 'Send the image as multipart/form-data in a field named "image".'));
    return;
  }

  recipeImageUpload(req, res, (error: unknown) => {
    if (error instanceof multer.MulterError) {
      const [status, message] = MULTER_MESSAGES[error.code] ?? [400, "The image upload is invalid."];
      next(new AppError(status, message));
      return;
    }
    if (error) {
      next(error);
      return;
    }
    if (!req.file) {
      next(new AppError(400, 'An image file is required in the "image" field.'));
      return;
    }
    next();
  });
};
