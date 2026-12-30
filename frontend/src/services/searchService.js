
import api from "./api.js";

// Extract array from different API response structures
const getArray = (response) => {
  const root = response?.data ?? response;

  const findArray = (value, depth = 0) => {
    if (Array.isArray(value)) return value;

    if (!value || typeof value !== "object" || depth > 8) {
      return null;
    }

    const preferredKeys = [
      "data",
      "results",
      "items",
      "doctors",
      "services",
      "specialities",
      "specialties",
      "notes",
      "healthNotes",
      "faqs",
      "stories",
      "patientStories",
      "cards",
    ];

    for (const key of preferredKeys) {
      if (value[key] !== undefined) {
        const result = findArray(value[key], depth + 1);
        if (result) return result;
      }
    }

    for (const nestedValue of Object.values(value)) {
      if (nestedValue && typeof nestedValue === "object") {
        const result = findArray(nestedValue, depth + 1);
        if (result) return result;
      }
    }

    return null;
  };

  return findArray(root) || [];
};

// Collect searchable text
const getText = (item) => {
  const values = [];

  const ignoredKeys = [
    "image",
    "imageUrl",
    "doctorImage",
    "serviceImage",
    "photo",
    "avatar",
    "password",
    "token",
    "_id",
    "id",
    "createdAt",
    "updatedAt",
  ];

  const collect = (value, key = "") => {
    if (ignoredKeys.includes(key)) return;

    if (typeof value === "string" || typeof value === "number") {
      values.push(String(value));
      return;
    }

    if (Array.isArray(value)) {
      value.forEach((item) => collect(item));
      return;
    }

    if (value && typeof value === "object") {
      Object.entries(value).forEach(([nestedKey, nestedValue]) => {
        collect(nestedValue, nestedKey);
      });
    }
  };

  collect(item);

  return values.join(" ").toLowerCase();
};

// Get record identifier
const getIdentifier = (item) =>
  item?._id || item?.id || item?.slug || item?.code || "";

// Get image
const getImage = (item) =>
  item?.imageUrl ||
  item?.doctorImage ||
  item?.profileImage ||
  item?.serviceImage ||
  item?.specialityImage ||
  item?.coverImage ||
  item?.bannerImage ||
  item?.thumbnail ||
  item?.photo ||
  item?.image ||
  "";

// API configurations
const configs = [
  {
    type: "Doctor",
    endpoint: "/doctors",
    path: (item) => `/doctors/${getIdentifier(item)}`,
  },
  {
    type: "Service",
    endpoint: "/services",
    path: (item) => `/services/${getIdentifier(item)}`,
  },
  {
    type: "Speciality",
    endpoint: "/specialities",
    path: (item) => `/specialities/${getIdentifier(item)}`,
  },
  {
    type: "Health Note",
    endpoint: "/health-notes",
    path: (item) => `/health-notes/${getIdentifier(item)}`,
  },
  {
    type: "FAQ",
    endpoint: "/faqs",
    path: () => "/faq",
  },
  {
    type: "Patient Story",
    endpoint: "/patient-stories",
    path: (item) => `/patient-stories/${getIdentifier(item)}`,
  },
];

// Main search
export const searchBundelkhand = async (query) => {
  const keyword = String(query || "").trim().toLowerCase();

  if (!keyword) return [];

  const responses = await Promise.allSettled(
    configs.map((config) => api.get(config.endpoint))
  );

  const successfulResponses = responses.filter(
    (response) => response.status === "fulfilled"
  );

  if (successfulResponses.length === 0) {
    throw new Error("All search APIs failed.");
  }

  const results = [];

  responses.forEach((response, index) => {
    const config = configs[index];

    if (response.status !== "fulfilled") {
      console.error(
        `Search API failed: ${config.endpoint}`,
        response.reason
      );
      return;
    }

    const items = getArray(response.value);

    items.forEach((item) => {
      if (!item || typeof item !== "object") return;

      const searchableText = getText(item);

      if (!searchableText.includes(keyword)) return;

      const identifier = getIdentifier(item);

      if (config.type !== "FAQ" && !identifier) return;

      const path = config.path(item);

      if (!path || path.includes("undefined")) return;

      const title =
        item.name ||
        item.title ||
        item.question ||
        item.heading ||
        config.type;

      const description =
        item.excerpt ||
        item.description ||
        item.specialty ||
        item.department?.name ||
        item.category ||
        item.answer ||
        item.content ||
        "";

      results.push({
        id: `${config.type}-${identifier || results.length}`,
        type: config.type,
        title,
        description,
        image: getImage(item),
        path,
      });
    });
  });

  return results;
};
