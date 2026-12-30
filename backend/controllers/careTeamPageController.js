import CareTeamPage from "../models/CareTeamPage.js";

const mergeObjects = (existing, updates) => {
  if (
    !existing ||
    !updates ||
    typeof existing !== "object" ||
    typeof updates !== "object" ||
    Array.isArray(existing) ||
    Array.isArray(updates)
  ) {
    return updates;
  }

  const result = { ...existing };

  for (const key of Object.keys(updates)) {
    const value = updates[key];

    if (
      value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      result[key] &&
      typeof result[key] === "object" &&
      !Array.isArray(result[key])
    ) {
      result[key] = mergeObjects(result[key], value);
    } else {
      result[key] = value;
    }
  }

  return result;
};

export const getCareTeamPage = async (req, res, next) => {
  try {
    const page = await CareTeamPage.findOne({ key: "care-team" });

    if (!page) {
      return res.status(404).json({
        success: false,
        message: "Care Team page content not initialized",
      });
    }

    return res.status(200).json({
      success: true,
      data: page.content,
    });
  } catch (error) {
    next(error);
  }
};

export const initializeCareTeamPage = async (req, res, next) => {
  try {
    const content = req.body?.content;

    if (!content || typeof content !== "object" || Array.isArray(content)) {
      return res.status(400).json({
        success: false,
        message: "Valid Care Team content is required",
      });
    }

    const existingPage = await CareTeamPage.findOne({ key: "care-team" });

    if (existingPage) {
      return res.status(409).json({
        success: false,
        message: "Care Team page content already exists",
      });
    }

    const page = await CareTeamPage.create({
      key: "care-team",
      content,
    });

    return res.status(201).json({
      success: true,
      message: "Care Team page initialized successfully",
      data: page.content,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCareTeamPage = async (req, res, next) => {
  try {
    const updates = req.body?.content || req.body;

    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      return res.status(400).json({
        success: false,
        message: "Valid Care Team content is required",
      });
    }

    const page = await CareTeamPage.findOne({ key: "care-team" });

    if (!page) {
      return res.status(404).json({
        success: false,
        message: "Care Team page is not initialized yet",
      });
    }

    page.content = mergeObjects(page.content, updates);
    await page.save();

    return res.status(200).json({
      success: true,
      message: "Care Team page updated successfully",
      data: page.content,
    });
  } catch (error) {
    next(error);
  }
};