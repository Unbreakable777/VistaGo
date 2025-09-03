const express = require("express");
const router = express.Router({mergeParams : true});
const Review = require("../models/review.js");
const {listingSchema, reviewSchema} = require("../joy.js");
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const Listing = require("../models/listing.js");
const {isLoggedin, isReviewAuthor} = require("../middleware.js");
const reviewController = require("../controllers/reviews.js");


const validateReview = (req,res,next) => {
    let {error} = reviewSchema.validate(req.body); // using joy.
    if(error) {
        let errMsg = error.details.map((el)=>el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
}

// todo : post review
router.post("/",isLoggedin,validateReview, wrapAsync (reviewController.createReview));

// todo : Deleting review (Route) :
router.delete("/:reviewId",isLoggedin,isReviewAuthor, wrapAsync(reviewController.destroyReview));

module.exports = router;