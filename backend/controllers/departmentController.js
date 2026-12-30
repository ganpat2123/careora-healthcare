
const departments = [
  {
    _id: "650000000000000000000001",
    name: "Cardiology",
    description: "Heart and cardiovascular care",
    imageUrl: "",
  },
  {
    _id: "650000000000000000000002",
    name: "Neurology",
    description: "Brain and nervous system care",
    imageUrl: "",
  },
  {
    _id: "650000000000000000000003",
    name: "Dental Care",
    description: "Complete dental health services",
    imageUrl: "",
  },
  {
    _id: "650000000000000000000004",
    name: "Orthopedics",
    description: "Bone, joint and muscle care",
    imageUrl: "",
  },
  {
    _id: "650000000000000000000005",
    name: "General Medicine",
    description: "General health consultation",
    imageUrl: "",
  },
];

export const getDepartments = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: "Departments fetched successfully",
      data: departments,
    });
  } catch (error) {
    next(error);
  }
};
