import { translateBatch } from "../services/translationService.js";

export const translateTexts = async (req, res) => {
  try {
    const { texts, target = "hi", source = "en" } = req.body || {};

    if (!Array.isArray(texts)) {
      return res.status(400).json({
        success: false,
        message: "Request body must include a 'texts' array.",
      });
    }

    const safeTarget = target === "en" ? "en" : "hi";
    const safeSource = source === "hi" ? "hi" : "en";

    const translations = await translateBatch(texts, safeTarget, safeSource);

    return res.status(200).json({
      success: true,
      target: safeTarget,
      source: safeSource,
      translations,
    });
  } catch (error) {
    return res.status(503).json({
      success: false,
      message: "Translation service is temporarily unavailable.",
      translations: Array.isArray(req.body?.texts) ? req.body.texts : [],
    });
  }
};
