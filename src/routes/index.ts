import { Router } from "express";

import adRoutes from "./ad.routes";
import userRoutes from "./user.routes";
import businessRoutes from "./business.routes";
import restaurantRoutes from "./restaurant.routes";

const router = Router();

router.use("/ad", adRoutes);
router.use("/user", userRoutes);
router.use("/business", businessRoutes);
router.use("/restaurants", restaurantRoutes);

export default router;
