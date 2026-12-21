var express = require("express");
var router = express.Router();
var passport = require("passport");
var schemaDataLogin = require("../models/ModelLogin");
var schemaHistori = require("../models/DataHistori");
var schemaTest = require("../models/DataTest");
var middleware = require("../middleware");
var c45Engine = require("../services/c45Engine");

router.get("/", function(req, res) {
  res.render("Home");
});

router.get("/Home", function(req, res) {
  res.render("Home");
});

router.get("/Register", function(req, res) {
  res.render("Register");
});

router.post("/Register", function (req, res) {
  var username = req.body.username;
  var password = req.body.password;
  schemaDataLogin.register(new schemaDataLogin({ username: username }), password, function (err) {
    if (err) {
      req.flash("error", err.message);
      return res.redirect("/Register");
    }
    passport.authenticate("local")(req, res, function () {
      if (username === "Admin") {
        res.redirect("/IndexAdmin");
      } else {
        res.redirect("/IndexMhs");
      }
    });
  });
});

router.post("/Login", passport.authenticate("local",
  {
    failureRedirect: "/Login",
    failureFlash: "Username atau password salah"
  }), function(req, res) {
    if (req.body.username === "Admin") {
      res.redirect("/IndexAdmin");
    } else {
      res.redirect("/IndexMhs");
    }
});

router.get("/IndexAdmin", middleware.isAdmin, function(req, res) {
  res.render("IndexAdmin");
});

router.get("/DRek", middleware.isLoggedIn, function(req, res) {
  res.render("DRek");
});

router.get("/Login", function(req, res) {
  res.render("Login");
});

router.get("/inputNilai", middleware.isLoggedIn, function(req, res) {
  res.render("inputNilai");
});

router.get("/IndexMhs", middleware.isLoggedIn, function(req, res) {
  schemaHistori.find({}, function(err, data) {
    if (err) { data = []; }
    var c45Result = c45Engine.runC45(data);
    // Find logged-in user's own nilai for prediction
    var username = req.user ? req.user.username : null;
    var userProfile = {};
    if (username) {
      schemaTest.findOne({ Nama: username }, function(err2, userDoc) {
        if (userDoc && userDoc.matkul) {
          for (var mk of userDoc.matkul) {
            userProfile[mk.nama_MK] = mk.hasil;
          }
        }
        var userPrediction = c45Result.tree ? c45Engine.predictStudent(c45Result.tree, userProfile) : null;
        res.render("IndexMhs", {
          datalist: data,
          c45: c45Result,
          userPrediction: userPrediction,
          currentUser: req.user
        });
      });
    } else {
      res.render("IndexMhs", {
        datalist: data,
        c45: c45Result,
        userPrediction: null,
        currentUser: req.user
      });
    }
  });
});

router.get("/Rekomendasi", middleware.isLoggedIn, function(req, res) {
  schemaHistori.find({}, function(err, historiData) {
    if (err) { historiData = []; }
    var c45Result = c45Engine.runC45(historiData);
    schemaTest.find({}, function(err2, datalist) {
      if (err2) { datalist = []; }
      res.render("Rekomendasi", {
        datalist: datalist,
        c45: c45Result,
        currentUser: req.user
      });
    });
  });
});

router.get("/DNilaiAdm", middleware.isAdmin, function(req, res) {
  schemaTest.find({}, function(err, data) {
    res.render("DNilaiAdm", { matakuliahd: data || [] });
  });
});

router.get("/DNilaiMhs", middleware.isLoggedIn, function(req, res) {
  schemaTest.find({}, function(err, data) {
    res.render("DNilaiMhs", { datalist: data || [], currentUser: req.user });
  });
});

router.get("/input", middleware.isLoggedIn, function(req, res) {
  res.render("input");
});

router.get("/HasilRek", middleware.isLoggedIn, function(req, res) {
  // Store peminatan in session when provided via query param
  if (req.query.peminatan) {
    req.session.peminatan = req.query.peminatan;
  }
  var peminatan = req.query.peminatan || req.session.peminatan || null;

  schemaHistori.find({}, function(err, data) {
    if (err) { data = []; }
    var c45Result = c45Engine.runC45(data);

    // Get user's own nilai for prediction
    var username = req.user ? req.user.username : null;
    var userProfile = {};
    if (username) {
      schemaTest.findOne({ Nama: username }, function(err2, userDoc) {
        if (userDoc && userDoc.matkul) {
          for (var mk of userDoc.matkul) {
            userProfile[mk.nama_MK] = mk.hasil;
          }
        }
        var userPrediction = c45Result.tree ? c45Engine.predictStudent(c45Result.tree, userProfile) : null;
        res.render("HasilRek", {
          datalist: data,
          c45: c45Result,
          userPrediction: userPrediction,
          peminatan: peminatan,
          currentUser: req.user
        });
      });
    } else {
      res.render("HasilRek", {
        datalist: data,
        c45: c45Result,
        userPrediction: null,
        peminatan: peminatan,
        currentUser: req.user
      });
    }
  });
});

router.get("/Logout", function(req, res) {
  req.logout(function() {
    res.redirect("/Login");
  });
});

module.exports = router;
