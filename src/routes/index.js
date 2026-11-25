import { Router } from "express";

import authRoutes from "../modules/auth/auth.routes.js";

import {
  authenticate,
  requireActiveAccount
} from "../middlewares/authenticate.js";

import { authorize } from "../middlewares/authorize.js";

const router = Router();

router.use("/auth", authRoutes);

// Protected route: only authenticated, active accounts.
router.get(
  "/protected",
  authenticate,
  requireActiveAccount,
  (req, res) => {
    res.json({
      success: true,
      message: "You accessed a protected route",
      user: req.user
    });
  }
);

// Admin route: active ADMIN or SUPER_ADMIN accounts only.
router.get(
  "/admin",
  authenticate,
  requireActiveAccount,
  authorize("ADMIN", "SUPER_ADMIN"),
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome to the Muya Jobs admin area"
    });
  }
);

export default router;
