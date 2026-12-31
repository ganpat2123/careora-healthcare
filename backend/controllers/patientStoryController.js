
import PatientStory from "../models/PatientStory.js";

export const getPatientStories = async (req, res, next) => {
  try {
    const { search, category, includeAll } = req.query;
    const isAdminView = includeAll === "true" && req.user?.role === "admin";
    const filter = isAdminView ? {} : { isPublished: true };

    if (category && category !== "All") {
      filter.category = new RegExp(
        `^${category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        "i"
      );
    }

    if (search?.trim()) {
      const regex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { title: regex },
        { titleHi: regex },
        { name: regex },
        { nameHi: regex },
        { excerpt: regex },
        { excerptHi: regex },
        { category: regex },
        { categoryHi: regex },
        { condition: regex },
        { conditionHi: regex },
      ];
    }

    const data = await PatientStory.find(filter)
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getPatientStoryById = async (req, res, next) => {
  try {
    const story = await PatientStory.findOne({
      slug: req.params.id,
      isPublished: true,
    }).lean();

    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Patient story not found",
      });
    }

    res.status(200).json({
      success: true,
      data: story,
    });
  } catch (error) {
    next(error);
  }
};

export const createPatientStory = async (req, res, next) => {
  try {
    const story = await PatientStory.create(req.body);

    res.status(201).json({
      success: true,
      message: "Patient story created successfully",
      data: story,
    });
  } catch (error) {
    next(error);
  }
};

export const updatePatientStory = async (req, res, next) => {
  try {
    const story = await PatientStory.findByIdAndUpdate(
      req.params.id,
      req.body,
      { returnDocument: "after", runValidators: true }
    );

    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Patient story not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Patient story updated successfully",
      data: story,
    });
  } catch (error) {
    next(error);
  }
};

export const deletePatientStory = async (req, res, next) => {
  try {
    const story = await PatientStory.findByIdAndDelete(req.params.id);

    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Patient story not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Patient story deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const initializePatientStories = async (req, res, next) => {
  try {
    const data = await PatientStory.find().sort({ sortOrder: 1 }).lean();
    res.status(200).json({
      success: true,
      message: "No demo patient stories are inserted. Add only verified stories shared with patient permission.",
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};
