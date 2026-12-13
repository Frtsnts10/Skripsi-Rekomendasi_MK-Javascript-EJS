require("dotenv").config();

var express = require("express");
var app = express();
var bodyParser = require("body-parser");
var mongoose = require("mongoose");
var flash = require("connect-flash");
var passport = require("passport");
var LocalStrategy = require("passport-local");
var methodOverride = require("method-override");
var indexRoutes = require("./routes/index");
const matakuliahRouter = require("./routes/datamatakuliah");
var schemaDataLogin = require("./models/ModelLogin");

if (!process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET environment variable is required. See .env.example.");
}

app.use(require("express-session")({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false
}));

app.use(flash());
app.use(passport.initialize());
app.use(passport.session());


passport.use(new LocalStrategy(schemaDataLogin.authenticate()));

// use static serialize and deserialize of model for passport session support
passport.serializeUser(schemaDataLogin.serializeUser());
passport.deserializeUser(schemaDataLogin.deserializeUser());

// variables passed to every single template
app.use(function(req, res, next) {
  res.locals.currentUser = req.user;
  res.locals.error = req.flash("error");
  res.locals.success = req.flash("success");
  next();
});

const MONGODB_URI = process.env.MONGODB_URI || process.env.DATABASEURL;
if (!MONGODB_URI) {
  throw new Error("MONGODB_URI (or DATABASEURL) environment variable is required. See .env.example.");
}
mongoose.set("strictQuery", true);
mongoose.connect(MONGODB_URI)
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
  });

app.set("view engine", "ejs");
app.use(express.static(__dirname + "/public"));
app.use(bodyParser.urlencoded({extended: true}));
app.use(methodOverride("_method"));

app.use("/", indexRoutes);
app.use("/datamatakuliah",matakuliahRouter);

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`app listening on port ${port}`));