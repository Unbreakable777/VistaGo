const express = require("express");
const router = express.Router();
const Listing = require("../models/listing.js");
const { listingSchema, reviewSchema } = require("../joy.js");
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const { isLoggedin, isOwner } = require("../middleware.js");
const listingController = require("../controllers/listings.js");
const multer  = require('multer')
// const upload = multer({ dest: 'uploads/' })
const {storage} = require("../cloudconfig.js");
const upload = multer({storage});

const validateListing = (req, res, next) => {
    let { error } = listingSchema.validate(req.body); // using joy.
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
}

router.get("/", wrapAsync(listingController.index));

router.route("/listings").get(wrapAsync(listingController.index)).post(isLoggedin, validateListing, upload.single("listing[image]"), wrapAsync(listingController.createListing))

// .post(upload.single("listing[image]"), (req,res)=> { //? Using Multer : testing
//     res.send(req.file); // all data of file in the request
// })

// todo : Index route :
// router.get("/listings", wrapAsync(listingController.index)); // Using MVC controller framework (breaking down the code to seperate files)

// todo : Add new post :
router.get("/listing/new", isLoggedin, listingController.renderNewForm);

// todo : Show route : 
router.get("/listing/:id", wrapAsync(listingController.showListing));

// todo : Create route : 
// router.post("/listings",isLoggedin, validateListing, wrapAsync(listingController.createListing));

// todo : Edit route : 
router.get("/listings/:id/edit", isLoggedin, isOwner, wrapAsync(listingController.renderEditForm));

// todo : Update route : 
router.put("/listings/:id", isLoggedin, isOwner,upload.single("listing[image]"), validateListing, wrapAsync(listingController.updateListing));

// todo : Delete route :
router.delete("/listings/:id", isLoggedin, isOwner, wrapAsync(listingController.destroyListing));

module.exports = router;