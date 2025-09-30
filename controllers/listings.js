const Listing = require("../models/listing.js");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

module.exports.index = async(req,res)=> {
    let allListings;
    let searchQuery = '';
    
    // Check if there's a search query from navbar
    if (req.query.search && req.query.search.trim() !== '') {
        searchQuery = req.query.search.trim();
        // Search in location, country, and title fields (case-insensitive)
        allListings = await Listing.find({
            $or: [
                { location: { $regex: searchQuery, $options: 'i' } },
                { country: { $regex: searchQuery, $options: 'i' } },
                { title: { $regex: searchQuery, $options: 'i' } }
            ]
        });
    } else {
        // Get all listings if no search or empty search
        allListings = await Listing.find({});
        searchQuery = ''; // Reset search query
    }
    
    // Pass searchQuery to the template so it can be used in navbar and for display
    res.render("listings/index.ejs", { allListings, searchQuery });
};

module.exports.renderNewForm = (req,res)=> {
    // console.log(req.user) // details about user.
    // if(!req.isAuthenticated()) {
    //     req.flash("error", "you must be logged in !");
    //     return res.redirect("/login");
    // } // done by middleware function now.
    res.render("listings/new.ejs");
}

module.exports.showListing = async(req,res)=> {
    let {id} = req.params;                                               // nested populate for review author
    const listing = await Listing.findById(id).populate({path : "reviews", populate : {path : "author"}}).populate("owner"); 
    // const listing = await Listing.findById(req.params.id).populate('reviews').populate('owner');
    if(!listing) {
        req.flash("error", "Listing you requested for does not exist !");
        return res.redirect("/listings");
    }
    // console.log(listing);
    res.render("listings/show.ejs", {listing});
}

module.exports.createListing = async(req,res,next)=> {
    const response = await geocodingClient.forwardGeocode({
        query: req.body.listing.location,
        limit: 1
    }).send()
    //console.log(response.body.features[0].geometry); // Here are the coordinates.
    //return res.send("done");   
        if(!req.body.listing) {
            throw new ExpressError(404, "Send valid data for listing !");
        }
        // let {title,description,image,price,location,country} = req.body;
       // let listing = req.body.listing;
       // console.log(listing);
       let url = req.file.path; //? working with cloud image link
       let filename = req.file.filename;
       const newListing = new Listing(req.body.listing);
       newListing.geometry = response.body.features[0].geometry; //? for storing the geometry coming from mapbox
       
    //    let res = listingSchema.validate(req.body); // using joy.
    //    console.log(res);
    //    if(res.error) {
    //     throw new ExpressError(400, res.error);
    //    }
    
    //? for schema validation we can use this if else for each key and check.(sending through req body from hoppschotch)
    //    if(!newListing.description) {
    //         throw new ExpressError(404, "Description missing"); 
    //     }
       newListing.owner = req.user._id; // value of user will stored by passport in req object.
       //console.log(req.user); 
       newListing.image = {url,filename};
       await newListing.save();
       req.flash("success", "New Listing Created !");
       res.redirect("/listings");
}

module.exports.renderEditForm = async(req,res)=> {
    let {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing) {
        req.flash("error", "Listing you requested for does not exist !");
        return res.redirect("/listings");
    }
    let originalUrl = listing.image.url; // cloudinary methods use for decreasing image quality
    originalImageUrl = originalUrl.replace("/upload/", "/upload/h_100,w_300/") // originalImageUrl.replace()
    // console.log("Original:", listing.image.url);
    // console.log("Transformed:", originalImageUrl);
    res.render("listings/edit.ejs", {listing, originalImageUrl});
}

module.exports.updateListing = async(req,res)=> {
    let {id} = req.params;
    //? Setting Authorization : 
    // let listing = await Listing.findById(id);
    // if(!listing.owner.equals(res.locals.currUser._id)) {
    //     req.flash("error", "You don't have permission !");
    //     return res.redirect("/listing/"+id);
    // }
    let listing = await Listing.findByIdAndUpdate(id, {...req.body.listing});
    if(typeof req.file != "undefined") {
        let url = req.file.path; //? working with cloud image link
        let filename = req.file.filename;
        listing.image = {url,filename};
        await listing.save();
    }
    
    req.flash("success", "Listing Updated !");
    res.redirect("/listing/"+id);
}

module.exports.destroyListing = async(req,res) => {
    let {id} = req.params;
    const deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success", "Listing Deleted !");
    res.redirect("/listings");
};