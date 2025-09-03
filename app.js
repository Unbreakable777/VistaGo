if(process.env.NODE_ENV != "production") { // Only for development phase
    require('dotenv').config();
}
// console.log(process.env.SECRET);

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const path = require("path");
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended : true}));
const methodOverride = require("method-override");
app.use(methodOverride("_method"));
const ejsMate = require("ejs-mate");
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, "/public")))
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const Review = require("./models/review.js");
const {listingSchema, reviewSchema} = require("./joy.js");
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");
const session = require("express-session");
const MongoStore = require('connect-mongo'); // for mongo session store
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

// let url = 'mongodb://127.0.0.1:27017/airbnb';
const dbUrl = process.env.ATLASDB_URL;
// console.log(dbUrl);
main().then(()=> {
    console.log("connected to db..");
}).catch((err)=> {
    console.log(err);
})

app.listen(8080,()=> {
    console.log("app is listening to port 8080...");
});

async function main() {
    await mongoose.connect(dbUrl);
}

// todo : validate listing function
// todo : validate review function
// todo : about session & flash : will give a cookie session.sid in inspect page (phase 2 part c)

//! phase 2 part (c) : -----------------------------------------------------------------------------------------------------------------------------
const store = MongoStore.create({ // mongo session store (deployment)
    mongoUrl: dbUrl, // Now session information will be store in atlas cloud database.
    crypto : {
        secret : process.env.SECRET,
    },
    touchAfter : 24 * 3600, // close the session after 24 hours.
});

store.on("error", (err)=> {
    console.log("error in mongo session store", err);
});

sessionOptions = {
    store,
    secret : process.env.SECRET,
    resave : false,
    saveUninitialized : true,
    cookie : {
        expires : Date.now()+ 7 * 24 * 60 * 60 * 1000,  // or new Date(Date.now() + 7 * ....) 
        maxAge : 7 * 24 * 60 * 60 * 1000,
        httpOnly : true, // to prevent from cross Scripting attacks.
    }
}

app.use(session(sessionOptions));
app.use(flash());

app.use((req,res,next)=> { //flash middleware
    // res.locals.currUser = req.session.user || null; // or req.user if using Passport
    res.locals.success = req.flash("success"); // in flash.ejs success is an array thats why its may be empty but exists always.
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user; // Stores user information in local variable.
    next();
}) //! this midddleware should be befor the router routes.

app.use("/", listingRouter); //? single line is used for listing using expressrouter. can't done here /listing as some route it is writen as /listing and somewhere it is writen as /listings.
app.use("/listings/:id/reviews", reviewRouter); //? expressrouter
// here one problem is :id parameter is getting stopped at this app.js file, it is not going to review.js file.
// to sovle this problem we have to use mergeParams.
app.use("/", userRouter);

//? Adding success partials and failure partials : Last topic

//! implementing passport : (d)
app.use(passport.initialize());
app.use(passport.session()); // Session should be implemented for passport.
//? a web application needs the ability to identify users as they browse from page to page. This series of requests and responses, each assosiated with the same user, is known as a session.
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser()); // store the details of the user of that session
passport.deserializeUser(User.deserializeUser());

// todo : Creating demo user :
app.get("/demouser", async(req,res)=> {
    let fakeUser = new User({
        email : "xyz@gmail.com",
        username: "zzz", // passport local mongoose automatically adds username in the schema. (check for unique username also)
    });
    let registeredUser = await User.register(fakeUser, "thisIsMyPassword"); // register is a static method which automatically save the user and password in the database.
    res.send(registeredUser);
})

// todo : index route : ----------------------------------------------------------------------------------------------------------------------------
// app.get("/", (req,res) => {
//     res.send("This is root");
// });

// todo : Testing route : 
// app.get("/testListing", async(req,res) => {
//     let sampleListing = new Listing({
//         title : "Sea Beach",
//         description : "Icchhedana Beach Camp",
//         price : 3000,
//         location : "Mondarmoni",
//         country : "India",
//     });
//     await sampleListing.save();
//     console.log("sample was saved.");
//     res.send("successful");
// });

// todo : index, addnew post, showroute 
// todo : create route
//! todo : to make the schema validation at server side easier, we use a tool named joy.
// using joy we define a server side schema // for this we use the file schema.js
//! todo : validateListing using middleware : // code writen on the top 
// todo : edit, update, delete route 

//? Validations : 
// mainly two types of validations client side validation and server side validation/error handling.
// when we enter data in the form then the browser and/or the web server will check to see if the data is in the correct format and within the constraints set by the application.
//? Success & Failure text in forms :
// success is okay state and failure is validation fail state from client side.
// we have done client side validation but still if we are using services like postman for directly api calls then invalid data may send to the backend.
// for this purpose we need to do the backend validations and the error handling too.

//!=============================================================================================================================
//? Custom error handling :: Uaing wrapAsync :: ExpressError
// app.all("/random", (req,res,next) => {
//     next(new ExpressError(404,"page not found !"));
// });
//! If i define only "*" route in this app.all for any operation then error is coming. but if i define any another route then all operations are performed well, no error is there.

// app.all("*",(req,res)=> {
//     res.send("all routes");
// }) // normally will not work 

// todo : Error handling middleware :
// app.use((err,req,res,next)=> {
//     // res.send("something went wrong !");
//     let {statusCode,message} = err;
//     //res.status(statusCode).send(message);
//     res.status(statusCode).render("error.ejs", {message});
// })
//? these app.all and error handling middleware is at last and should be in this order app.all -> error handling middlware.
//!=============================================================================================================================

//! REVIEWS : 
// todo : New model reviews : comment, rating, createdAt(date)
// created at /models/reviews.js
// the review form is being created in show.ejs file.
// now it's the time to submit the form.
// todo : app.post() : postreview : 
// todo : validation for reviews : 
// client side : form & server side : joy
// todo : Rendering reviews : completed using .populate in show route.
// todo : deleting reviews route.
// todo : delete Listing (delete middleware for reviews) :
// done in listing.js (listingSchema file)

//?============================================================================================================================
// Phase 2 :






//!-----------------------------------------------------------------------------------------------------------------------------
// app.all(/.*/, (req, res, next) => { // or use app.all("/*")
//   next(new ExpressError(404, "Page not found!"));
// });
app.use((err,req,res,next)=> {
    // res.send("something went wrong !");
    let {statusCode=500,message="something went wrong"} = err;
    //res.status(statusCode).send(message);
    res.status(statusCode).render("error.ejs", {message});
})



