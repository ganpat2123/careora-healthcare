
import HealthNote from "../models/HealthNote.js";

// GET all health notes
// Public users see published notes only.
// Admin users can request all notes using includeAll=true.
export const getHealthNotes = async (req, res, next) => {
  try {
    await ensureStarterHealthNotes();
    const {
      search = "",
      category = "All",
      includeAll = "",
    } = req.query;

    const isAdmin = req.user?.role === "admin";

    const filter =
      includeAll === "true" && isAdmin
        ? {}
        : { isPublished: true };

    if (category && category !== "All") {
      filter.category = {
        $regex: `^${category}$`,
        $options: "i",
      };
    }

    if (search.trim()) {
      filter.$or = [
        { title: { $regex: search.trim(), $options: "i" } },
        { titleHi: { $regex: search.trim(), $options: "i" } },
        { excerpt: { $regex: search.trim(), $options: "i" } },
        { excerptHi: { $regex: search.trim(), $options: "i" } },
        { category: { $regex: search.trim(), $options: "i" } },
        { categoryHi: { $regex: search.trim(), $options: "i" } },
        { author: { $regex: search.trim(), $options: "i" } },
      ];
    }

    const data = await HealthNote.find(filter)
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// GET single published article by slug
export const getHealthNoteById = async (req, res, next) => {
  try {
    const note = await HealthNote.findOne({
      slug: req.params.id,
      isPublished: true,
    }).lean();

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Health note not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: note,
    });
  } catch (error) {
    next(error);
  }
};

// CREATE article
export const createHealthNote = async (req, res, next) => {
  try {
    const payload = {
      ...req.body,
      slug: String(req.body.slug || req.body.title || "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, ""),
    };

    const note = await HealthNote.create(payload);

    return res.status(201).json({
      success: true,
      message: "Health note created successfully",
      data: note,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE article
export const updateHealthNote = async (req, res, next) => {
  try {
    const payload = { ...req.body };

    if (payload.title && !payload.slug) {
      payload.slug = payload.title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    }

    const note = await HealthNote.findByIdAndUpdate(
      req.params.id,
      payload,
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Health note not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Health note updated successfully",
      data: note,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE article
export const deleteHealthNote = async (req, res, next) => {
  try {
    const note = await HealthNote.findByIdAndDelete(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Health note not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Health note deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

const starterHealthNotes = [
  {
    title: "Heart health checks: know your numbers",
    slug: "heart-health-checks-know-your-numbers",
    category: "Heart Health",
    excerpt: "Blood pressure, cholesterol and blood glucose can help your clinician understand your cardiovascular health.",
    content: `<h2>Why these checks matter</h2><p>High blood pressure and changes in cholesterol or blood glucose may not cause obvious symptoms. Routine checks can help you and your clinician understand your overall cardiovascular risk.</p><h2>What to discuss</h2><ul><li>How often your blood pressure should be checked.</li><li>Whether a cholesterol or blood glucose test is appropriate.</li><li>Your family history, medicines, tobacco use and other risk factors.</li></ul><p>Recommended checks depend on your age, medical history and individual risk. Ask a qualified clinician to interpret results and explain the next steps. Do not start or stop medicines based on an article.</p><p><em>This article is general education and is not a diagnosis or personal treatment plan.</em></p>`,
    author: "Bundelkhand Hospital Editorial Team",
    readTime: "4 min read",
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=85",
    isPublished: true,
    sortOrder: 1,
  },
  {
    title: "Possible heart attack warning signs: when to seek help",
    slug: "possible-heart-attack-warning-signs",
    category: "Heart Health",
    excerpt: "Chest pressure, breathlessness, sweating, nausea or pain spreading to the arm, jaw or back can need urgent assessment.",
    content: `<h2>Recognise possible warning signs</h2><p>A heart attack can cause chest pain, pressure, tightness or discomfort. Other possible signs include shortness of breath, cold sweating, nausea, light-headedness, or discomfort in one or both arms, the back, neck, jaw or stomach. Symptoms can vary between people.</p><h2>Do not wait for an appointment</h2><p>If you think someone may be having a heart attack, seek emergency medical help immediately through your local emergency number or nearest emergency department. Do not drive yourself if emergency transport is available, and do not delay to see whether symptoms pass.</p><p>Only an emergency medical team can assess the cause and recommend treatment. This article is for general awareness and cannot diagnose an emergency.</p>`,
    author: "Bundelkhand Hospital Editorial Team",
    readTime: "4 min read",
    image: "https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=1000&q=85",
    isPublished: true,
    sortOrder: 2,
  },
  {
    title: "Blood pressure and your heart",
    slug: "blood-pressure-and-your-heart",
    category: "Heart Health",
    excerpt: "Blood pressure often has no symptoms. Regular measurement and clinician-guided care can help protect long-term health.",
    content: `<h2>Why blood pressure matters</h2><p>Blood pressure is the force of blood against artery walls. Persistently high readings can increase the risk of heart and blood-vessel problems, even when you feel well.</p><h2>Make readings useful</h2><ul><li>Use a properly fitting cuff and follow the device instructions.</li><li>Rest quietly before a reading and keep a record if your clinician recommends it.</li><li>Bring your readings and current medicine list to appointments.</li></ul><p>One reading does not tell the whole story. Your clinician can explain your results and whether lifestyle changes, further checks or treatment are appropriate. Never change prescribed medicine without medical advice.</p>`,
    author: "Bundelkhand Hospital Editorial Team",
    readTime: "4 min read",
    image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?auto=format&fit=crop&w=1000&q=85",
    isPublished: true,
    sortOrder: 3,
  },
  {
    title: "Everyday habits that support heart health",
    slug: "everyday-habits-support-heart-health",
    category: "Heart Health",
    excerpt: "Movement, balanced meals, restorative sleep and avoiding tobacco can support heart health over time.",
    content: `<h2>Build habits you can maintain</h2><p>Heart health is influenced by many factors. Small, sustainable steps can be more realistic than trying to change everything at once.</p><ul><li>Choose regular movement that suits your ability and health status.</li><li>Eat a varied, balanced pattern of foods and discuss dietary needs with a professional.</li><li>Aim for consistent, restorative sleep.</li><li>Avoid tobacco and seek support if you want help quitting.</li><li>Attend recommended check-ups and take prescribed medicines as directed.</li></ul><p>If you have a heart condition or symptoms with activity, ask your clinician what level of exercise is safe for you. This information is educational, not an individual plan.</p>`,
    author: "Bundelkhand Hospital Editorial Team",
    readTime: "5 min read",
    image: "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?auto=format&fit=crop&w=1000&q=85",
    isPublished: true,
    sortOrder: 4,
  },
  {
    title: "ECG and echocardiogram: what is the difference?",
    slug: "ecg-and-echocardiogram-difference",
    category: "Heart Tests",
    excerpt: "An ECG records the heart's electrical activity, while an echocardiogram uses ultrasound to create images of the heart.",
    content: `<h2>Two different tests</h2><p>An electrocardiogram (ECG or EKG) records the electrical signals of the heart. It can help clinicians assess heart rate and rhythm and look for certain patterns.</p><p>An echocardiogram uses ultrasound to create moving images of the heart. It can help assess heart structure, pumping function and blood flow.</p><h2>Which test do I need?</h2><p>The right test depends on your symptoms, examination and medical history. Your clinician will explain why a test is recommended, how to prepare and what the result means. A normal result does not always rule out every heart condition.</p><p>This article is general education and does not replace a medical assessment.</p>`,
    author: "Bundelkhand Hospital Editorial Team",
    readTime: "4 min read",
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1000&q=85",
    isPublished: true,
    sortOrder: 5,
  },
];

const ensureStarterHealthNotes = async () => {
  const existingCount = await HealthNote.countDocuments();
  if (existingCount > 0) return;
  await HealthNote.bulkWrite(
    starterHealthNotes.map((note) => ({
      updateOne: {
        filter: { slug: note.slug },
        update: { $setOnInsert: note },
        upsert: true,
      },
    })),
    { ordered: false }
  );
};

export const initializeHealthNotes = async (req, res, next) => {
  try {
    const operations = starterHealthNotes.map((note) => ({
      updateOne: {
        filter: { slug: note.slug },
        update: { $setOnInsert: note },
        upsert: true,
      },
    }));
    const result = await HealthNote.bulkWrite(operations, { ordered: false });
    const data = await HealthNote.find({ isPublished: true })
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();
    return res.status(200).json({
      success: true,
      message: "Starter heart-health notes are ready. Existing articles were preserved.",
      count: result.upsertedCount || 0,
      data,
    });
  } catch (error) {
    next(error);
  }
};