import { Router } from "express";
import rfpRoutes from "./rfp-routes.js";
import proposalRoutes from "./proposal-routes.js";
import vendorRoutes from "./vendor-routes.js";

const router: Router = Router();

router.use("/rfps", rfpRoutes);
router.use("/proposals", proposalRoutes);
router.use("/vendors", vendorRoutes);

export default router;
