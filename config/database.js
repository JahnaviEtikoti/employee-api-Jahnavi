require("dotenv").config();

const dbName = process.env.MONGO_DB;

module.exports = {
  url: `${process.env.MONGO_URI}/${dbName}?retryWrites=true&w=majority`,
  port: process.env.PORT || 8000,
  env: process.env.NODE_ENV || "development",
  dbName,
};
