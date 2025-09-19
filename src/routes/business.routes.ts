import { Router } from "express";

import {
  registerBusiness,
  activateBusiness,
  disableBusiness,
  enableBusiness,
  approveBusiness,
  rejectBusiness,
  myBusinesses,
  searchBusinesses,
  getBusiness,
  reactBusiness,
  favoriteBusinesses,
  bookmarkedBusinesses,
  bookmarkBusiness,
  reviewedBusinesses,
  reviewBusiness,
  myBusiness,
} from "../controllers/business.controller";
import multer from "multer";
import authorizer from "../middlewares/authorizer";
import {
  validateBookmarkedBusinesses,
  validateFavoriteBusinesses,
  validateMyBusinesses,
  validateRegisterBusiness,
  validateReviewedBusinesses,
  validateSearchBusiness,
} from "../validators/business";
import handleValidation from "../validators/handleValidation";

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const router = Router();

router.post(
  "/register",
  authorizer,
  upload.array("images", 4),
  validateRegisterBusiness,
  handleValidation,
  registerBusiness
);

router.post("/activate", activateBusiness);

router.delete("/disable", disableBusiness);

router.patch("/enable", enableBusiness);

router.patch("/approve", approveBusiness);

router.patch("/reject", rejectBusiness);

router.get(
  "/myBusinesses",
  authorizer,
  validateMyBusinesses,
  handleValidation,
  myBusinesses
);

router.get("/mine/:id", myBusiness);

router.post("/react/:id", reactBusiness);

router.get(
  "/favorites",
  authorizer,
  validateFavoriteBusinesses,
  handleValidation,
  favoriteBusinesses
);

router.post("/bookmark/:id", bookmarkBusiness);

router.get(
  "/bookmarked",
  authorizer,
  validateBookmarkedBusinesses,
  handleValidation,
  bookmarkedBusinesses
);

router.post("/review/:id", reviewBusiness);

router.get(
  "/reviewed",
  authorizer,
  validateReviewedBusinesses,
  handleValidation,
  reviewedBusinesses
);

router.get(
  "/search",
  authorizer,
  validateSearchBusiness,
  handleValidation,
  searchBusinesses
);

router.get("/get/:id", getBusiness);

export default router;
