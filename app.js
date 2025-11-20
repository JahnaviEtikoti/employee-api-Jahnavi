require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const { engine } = require("express-handlebars");
const config = require("./config/database");

const app = express();

// -------------------- MIDDLEWARE --------------------
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// -------------------- HANDLEBARS SETUP --------------------
app.engine(
  ".hbs",
  engine({
    extname: ".hbs",
    defaultLayout: "main",
    layoutsDir: path.join(__dirname, "views/layouts"),
  })
);
app.set("view engine", ".hbs");
app.set("views", path.join(__dirname, "views"));

// Serve static files like CSS
app.use(express.static(path.join(__dirname, "public")));

// -------------------- MONGODB CONNECTION --------------------
const dbName = process.env.MONGO_DB || "airbnb";
const uri = `${process.env.MONGO_URI}/${dbName}?retryWrites=true&w=majority`;

mongoose
  .connect(uri, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log(`MongoDB connected: ${dbName}`))
  .catch((err) => console.error("MongoDB connection error:", err));

mongoose.connection.on("connected", () => console.log("Mongoose connected"));
mongoose.connection.on("error", (err) => console.error("Mongoose error:", err));
mongoose.connection.on("disconnected", () =>
  console.log("Mongoose disconnected")
);

// Graceful shutdown
process.on("SIGINT", async () => {
  await mongoose.connection.close();
  console.log("Mongoose disconnected on app termination");
  process.exit(0);
});

// -------------------- ROUTES --------------------
// Welcome page
app.get("/", (req, res) => {
  res.render("index", { title: "Airbnb App – Assignment 4" });
});

// Airbnb CRUD routes
const airbnbRoutes = require("./routes/airbnbRoutes");
app.use("/api/airbnb", airbnbRoutes);

// -------------------- GLOBAL ERROR HANDLER --------------------
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render("error", {
    title: "Error",
    message: "Internal Server Error",
  });
});

// -------------------- START SERVER --------------------
app.listen(config.port, () =>
  console.log(`Server running at http://localhost:${config.port}`)
);
