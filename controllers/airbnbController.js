const Airbnb = require("../models/airbnbModel");

// Get all properties
exports.getAll = async (req, res, next) => {
  try {
    // Fetch 100 listings from the database
    const listings = await Airbnb.find({}).limit(100).lean();
    res.render("all-data", { listings, title: "All Airbnb Listings" });
    console.log("Fetched all properties successfully");
  } catch (err) {
    console.error(err);
    res.status(500).render("error", {
      title: "Error",
      message: "Failed to fetch properties",
    });
  }
};

// POST /search
exports.searchOne = async (req, res) => {
  try {
    const id = req.body.id; // ID from form

    // Use findOne instead of findById because your "id" field is a string
    const listing = await Airbnb.findOne({ id: id }).lean();

    if (!listing) {
      return res.render("search-form", { error: "Listing not found" });
    }

    res.render("search-form", { listing });
  } catch (err) {
    console.error(err);
    res.render("search-form", { error: "Something went wrong" });
  }
};

/// Create a new property using form
exports.create = async (req, res) => {
  try {
    const existing = await Airbnb.findOne({ id: req.body.id }).lean();
    if (existing) {
      return res.render("airbnb-add", {
        error: `Listing with ID ${req.body.id} already exists!`,
      });
    }
    const newListing = new Airbnb({
      //id should be unique
      id: req.body.id,
      NAME: req.body.NAME,
      neighbourhood: req.body.neighbourhood,
      price: req.body.price,
      "room type": req.body["room type"],
      "minimum nights": req.body["minimum nights"],
      "number of reviews": req.body["number of reviews"] || "0",
    });

    await newListing.save();
    res.redirect("/api/airbnb/airbnb-add?success=true");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error adding listing");
  }
};

// Update property (NAME & price) using custom 'id'
exports.update = async (req, res, next) => {
  try {
    const { NAME, price } = req.body;

    const updated = await Airbnb.findOneAndUpdate(
      { id: req.params.id }, // query by custom id
      { NAME, price }, // fields to update
      { new: true, runValidators: true, lean: true }
    );

    if (!updated)
      return res
        .status(404)
        .render("error", { title: "Not Found", message: "Property not found" });

    res.json(updated);
    console.log("Property updated successfully");
  } catch (err) {
    next(err);
  }
};

// Delete property using custom 'id' field
exports.delete = async (req, res, next) => {
  try {
    const deleted = await Airbnb.findOneAndDelete({ id: req.params.id }).lean();
    if (!deleted)
      return res
        .status(404)
        .render("error", { title: "Not Found", message: "Property not found" });

    res.json(deleted);
    console.log("Property deleted successfully");
  } catch (err) {
    next(err);
  }
};

// Filter listings by neighborhood
exports.filterByNeighborhood = async (req, res) => {
  try {
    const neighborhood = req.body.neighborhood.trim();

    if (!neighborhood) {
      return res.render("neighborhood-form", {
        error: "Please enter a neighborhood.",
      });
    }

    const listings = await Airbnb.find({ neighbourhood: neighborhood }).lean();

    if (listings.length === 0) {
      return res.render("neighborhood-form", {
        error: `No listings found in "${neighborhood}".`,
      });
    }

    res.render("neighborhood-form", {
      listings,
      title: `Listings in ${neighborhood}`,
    });
  } catch (err) {
    console.error(err);
    res.render("neighborhood-form", { error: "Something went wrong." });
  }
};
