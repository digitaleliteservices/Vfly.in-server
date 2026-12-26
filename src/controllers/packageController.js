import Package from "../models/packageModel.js";

export const createPackage = async (req, res) => {
  try {
    const newPackage = await Package.create(req.body);

    res.status(201).json({
      success: true,
      message: "Package created successfully",
      data: newPackage
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getAllPackages = async (req, res) => {
  try {
    const packages = await Package.find()
      .populate("destination")
      .populate("category");

    res.status(200).json({
      success: true,
      data: packages
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};