import { Router } from "express";
import { getArticles } from "../controllers/newsController";

const router = Router();

router.get("/", getArticles);

export default router;
