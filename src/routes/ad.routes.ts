import multer from "multer";
import { Router } from "express";

import authorizer from "../middlewares/authorizer";
import { postAd, getAds, getHomeAds } from "../controllers/ad.controller";
import handleValidation from "../validators/handleValidation";
import { validatePostAd } from "../validators/ad";

const storage = multer.memoryStorage();

const fileFilter = (req: any, file: any, cb: any) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed!"), false);
  }
};

const upload = multer({ storage: storage, fileFilter: fileFilter });

const router = Router();

router.post(
  "/post",
  authorizer,
  upload.single("image"),
  validatePostAd,
  handleValidation,
  postAd
);

router.get("/get", getAds);
router.get("/get/home", authorizer, getHomeAds);

export default router;
