const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const {saveRedirectUrl} = require("../middleware.js");
const userController = require("../controllers/users.js");

router.get("/signup", userController.renderSignupForm);

// todo : signup user : 
router.post("/signup", wrapAsync(userController.signup));

// todo : login user : 
router.get("/login", userController.renderLoginForm);

router.post("/login", saveRedirectUrl, passport.authenticate("local", {failureRedirect : "/login", failureFlash : true}), userController.login);

// todo : logout user : 
router.get("/logout", userController.logout);

// todo : login after signup directly : 
// go to signup route and add req.login(); which is specifically made for login directly after signup.

module.exports = router;