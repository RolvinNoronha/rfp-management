import { Router } from "express";
import rfpRoutes from "./rfp-routes.js";
import proposalRoutes from "./proposal-routes.js";
import vendorRoutes from "./vendor-routes.js";

const router = Router();

router.use("/api/rfps", rfpRoutes);
router.use("/api/proposals", proposalRoutes);
router.use("/api/vendors", vendorRoutes);
