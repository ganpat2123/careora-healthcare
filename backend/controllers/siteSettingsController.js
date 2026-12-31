import SiteSettings from "../models/SiteSettings.js";

// Public read-only GET /api/site-settings (never inserts default records)
export const getSiteSettings = async (req, res, next) => {
  try {
    const settings = await SiteSettings.findOne({ key: "main" }).lean();

    return res.status(200).json({
      success: true,
      data: settings || null,
    });
  } catch (error) {
    next(error);
  }
};

// Admin PUT /api/site-settings
export const updateSiteSettings = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    delete payload.key;
    delete payload._id;

    const settings = await SiteSettings.findOneAndUpdate(
      { key: "main" },
      { $set: payload, $setOnInsert: { key: "main" } },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Site settings updated successfully.",
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};
