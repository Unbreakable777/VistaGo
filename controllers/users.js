const User = require("../models/user.js");

module.exports.renderSignupForm = (req,res) => {
    res.render("users/signup.ejs");
}

module.exports.signup = async(req,res) => {
    try{
        let {username, email, password} = req.body;
        const newUser = new User({email, username});
        const registeredUser = await User.register(newUser, password);
        // console.log(registeredUser);
        req.login(registeredUser, (err) => {
            if(err) {
                return next(err);
            }
            req.flash("success", "Welcome to Wanderlust");
            res.redirect("/listings");
        })
        // req.flash("success", "Welcome to wanderlust");
        // res.redirect("/listings");
    }catch(e){
        req.flash("error", e.message);
        res.redirect("/signup");
    }
}

module.exports.renderLoginForm = (req,res)=> {
    res.render("users/login.ejs");
}

module.exports.login = async(req,res)=> { // this is a middleware 
    req.flash("success","Welcome back to Wanderlust");
    //res.redirect("/listings");
    //res.redirect(req.session.redirectUrl); // coming from middleware page and redirect to the original url.
    //? but here the problem is passport(authenticate) automatically resets the session after login so it will print an undefined value. // here we have to use res.locals variable.(passport dont have access to delete locals)
    // If we normally redirect on res.locals.redirectUrl then for directlogin the isLoggedin middleware will never trigerred and will give error as originalUrl is not saved still.
    let redirectUrl =res.locals.redirectUrl || "/listings";
    res.redirect(redirectUrl);
}

module.exports.logout = (req,res,next) => {
    req.logout((err)=> { // passport's method which will delete user from the current session.
        if(err) {
            return next(err);
        }
        req.flash("success", "you are logged out");
        res.redirect("/listings");
    })
};