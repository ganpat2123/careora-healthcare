
import { translateBatch } from "../services/translationService.js";

export const translateTexts = async (req, res) => {
  try {
    const {
      texts,
      target = "hi",
      source = "en",
    } = req.body || {};

    if (!Array.isArray(texts)) {
      return res.status(400).json({
        success: false,
        message: "Request body must include a texts array.",
      });
    }

    if (texts.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Maximum 50 texts are allowed per request.",
      });
    }

    if (
      !["en", "hi"].includes(target) ||
      !["en", "hi"].includes(source)
    ) {
      return res.status(400).json({
        success: false,
        message: "Only English and Hindi are supported.",
      });
    }

    const translations = await translateBatch(
      texts,
      target,
      source
    );

    const translatedCount = translations.filter(
      (item, index) =>
        typeof texts[index] === "string" &&
        item !== texts[index]
    ).length;

    return res.status(200).json({
      success: true,
      target,
      source,
      translatedCount,
      total: texts.length,
      translations,
    });
  } catch (error) {
    console.error("Translation controller error:", error);

    return res.status(503).json({
      success: false,
      message: "Translation service is temporarily unavailable.",
      translations: Array.isArray(req.body?.texts)
        ? req.body.texts
        : [],
    });
  }
};
