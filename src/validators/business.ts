import { body, query } from "express-validator";

export const validateRegisterBusiness = [
  body("name").notEmpty().withMessage("Name is required"),
  body("location").notEmpty().withMessage("Location is required"),
  body("type").notEmpty().withMessage("Type is required"),
  body("coords")
    .optional()
    .isString()
    .withMessage("Coords must be an object with latitude and longitude")
    .custom((value) => {
      const coords = JSON.parse(value);
      if (
        typeof coords.latitude !== "number" ||
        typeof coords.longitude !== "number"
      ) {
        throw new Error("Latitude and longitude must be numbers");
      }
      return true;
    }),
  body("description")
    .optional()
    .isString()
    .withMessage("Description must be a string"),
  body("socials")
    .isString()
    .withMessage("Socials must be an array")
    .custom((value) => {
      const socials = JSON.parse(value);
      socials.forEach((social: any) => {
        if (typeof social.title !== "string") {
          throw new Error("Each social must have a title of type string");
        }
        if (typeof social.value !== "string") {
          throw new Error("Each social must have a value of type string");
        }
      });
      return true;
    }),
];

export const validateSearchBusiness = [
  query("coords")
    .optional()
    .isString()
    .withMessage("Coords must be an object with latitude and longitude")
    .custom((value) => {
      const coords = JSON.parse(value);
      if (
        typeof coords.latitude !== "number" ||
        typeof coords.longitude !== "number"
      ) {
        throw new Error("Latitude and longitude must be numbers");
      }
      return true;
    }),
  query("text").notEmpty().withMessage("Text is required"),
  query("page")
    .notEmpty()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),
];

export const validateMyBusinesses = [
  query("page")
    .notEmpty()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),
  query("size")
    .notEmpty()
    .isInt({ min: 5 })
    .withMessage("Size must be a positive integer"),
];

export const validateFavoriteBusinesses = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),
];

export const validateBookmarkedBusinesses = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),
];

export const validateReviewedBusinesses = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),
];
