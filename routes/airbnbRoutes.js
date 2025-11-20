const express = require("express");
const router = express.Router();
const controller = require("../controllers/airbnbController");

// Show all properties
router.get("/", controller.getAll);

// Route to render the new listing form
router.get("/airbnb-add", (req, res) => {
  const success = req.query.success === "true";
  res.render("airbnb-add", { success }); // your HBS file
});

// Render the search form
router.get("/search", (req, res) => {
  res.render("search-form"); // HBS file for searching
});

// Route to handle form submission
router.post("/add-listing", controller.create);

router.post("/search", controller.searchOne);

// Update property (title & price)
router.put("/:id", controller.update);

// Delete property
router.delete("/:id", controller.delete);

// Render the neighborhood search form
router.get("/search-neighborhood", (req, res) => {
  res.render("neighborhood-form");
});

// Handle form submission
router.post("/search-neighborhood", controller.filterByNeighborhood);

module.exports = router;
