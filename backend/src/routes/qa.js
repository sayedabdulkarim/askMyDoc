import express from "express";
import axios from "axios";

const router = express.Router();

router.post("/", async (req, res, next) => {
  try {
    const { question, doc_id } = req.body;

    if (!question?.trim()) {
      return res.status(400).json({ error: "Question is required" });
    }
    if (!doc_id?.trim()) {
      return res.status(400).json({ error: "doc_id is required" });
    }

    const response = await axios.post(
      `${process.env.AI_SERVICE_URL}/ask`,
      { question, doc_id },
      { timeout: 60_000 }
    );

    res.json(response.data);
  } catch (err) {
    if (err.response) {
      return res.status(err.response.status).json({ error: err.response.data?.detail || "AI service error" });
    }
    next(err);
  }
});

export default router;
