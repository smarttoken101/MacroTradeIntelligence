import { Router } from "express";
import { ClerkExpressWithAuth } from "@clerk/clerk-sdk-node";

const router = Router();

router.get(
  "/me",
  ClerkExpressWithAuth(),
  (req, res) => {
    res.json(req.auth);
  }
);

export default router;
