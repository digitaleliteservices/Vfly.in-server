
import Destination from "../models/destinationModel.js";

// CREATE DESTINATION (ADMIN)
export const createDestination = async (req, res) => {
  try {
    const {
      name,
      country,
      state,
      city,
      description,
      images,
      featured
    } = req.body;

    if (!name || !country || !description) {
      return res.status(400).json({
        success: false,
        message: "Name, country and description are required."
      });
    }

    const existingDestination = await Destination.findOne({
      name: name.trim()
    });

    if (existingDestination) {
      return res.status(409).json({
        success: false,
        message: "Destination already exists."
      });
    }

    const destination = await Destination.create({
      name,
      country,
      state,
      city,
      description,
      images: Array.isArray(images) ? images : [],
      featured: featured ?? false
    });

    return res.status(201).json({
      success: true,
      message: "Destination created successfully.",
      destination
    });

  } catch (error) {
    console.error("Create Destination Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create destination.",
      error: error.message
    });
  }
};


// GET ALL DESTINATIONS
export const getAllDestinations = async (req, res) => {
  try {
    const {
      search,
      country,
      featured,
      page = 1,
      limit = 10
    } = req.query;

    const filter = { status: "active" };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { country: { $regex: search, $options: "i" } },
        { city: { $regex: search, $options: "i" } }
      ];
    }

    if (country) {
      filter.country = { $regex: country, $options: "i" };
    }

    if (featured !== undefined) {
      filter.featured = featured === "true";
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const perPage = Math.min(100, Math.max(1, Number(limit) || 10));
    const skip = (currentPage - 1) * perPage;

    const [destinations, total] = await Promise.all([
      Destination.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(perPage),

      Destination.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      total,
      page: currentPage,
      pages: Math.ceil(total / perPage),
      destinations
    });

  } catch (error) {
    console.error("Get Destinations Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch destinations."
    });
  }
};


// GET SINGLE DESTINATION
export const getDestinationBySlug = async (req, res) => {
  try {
    const destination = await Destination.findOne({
      slug: req.params.slug,
      status: "active"
    });

    if (!destination) {
      return res.status(404).json({
        success: false,
        message: "Destination not found."
      });
    }

    return res.status(200).json({
      success: true,
      destination
    });

  } catch (error) {
    console.error("Get Destination Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch destination."
    });
  }
};


// UPDATE DESTINATION (ADMIN)
export const updateDestination = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "country",
      "state",
      "city",
      "description",
      "images",
      "featured",
      "status"
    ];

    const destination = await Destination.findById(req.params.id);

    if (!destination) {
      return res.status(404).json({
        success: false,
        message: "Destination not found."
      });
    }

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        destination[field] = req.body[field];
      }
    }

    if (!Array.isArray(destination.images)) {
      return res.status(400).json({
        success: false,
        message: "Images must be an array."
      });
    }

    await destination.save();

    return res.status(200).json({
      success: true,
      message: "Destination updated successfully.",
      destination
    });

  } catch (error) {
    console.error("Update Destination Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update destination.",
      error: error.message
    });
  }
};



// DELETE DESTINATION (ADMIN)
export const deleteDestination = async (req, res) => {
  try {
    const destination = await Destination.findByIdAndUpdate(
      req.params.id,
      { status: "inactive" },
      { new: true }
    );

    if (!destination) {
      return res.status(404).json({
        success: false,
        message: "Destination not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Destination deactivated successfully."
    });

  } catch (error) {
    console.error("Delete Destination Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete destination."
    });
  }
};
