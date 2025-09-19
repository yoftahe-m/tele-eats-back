import { body } from "express-validator";

export const validatePostAd = [
  body("description")
    .notEmpty()
    .isString()
    .withMessage("Description is required")
    .isLength({ max: 50 })
    .withMessage("Description must be at most 50 characters long"),
  body("businessId")
    .notEmpty()
    .withMessage("Business Id is required")
    .isUUID()
    .withMessage("Refresh token must be a string"),
];
