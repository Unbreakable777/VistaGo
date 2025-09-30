const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js"); 

const listingSchema = new Schema({
    title: {
        type: String,
        required: true,
    },
    description: String,
    // image: {
    //     type: String,
    //     default : "https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    //     set: (v) => v === "" ? "https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" : v,
    // },
    image : {
        url : String,
        filename : String,
    },
    price: Number,
    location: String,
    locationType: {
        type: String,
        enum: ['Hotel', 'Apartment', 'House', 'Villa', 'Resort', 'Hostel', 'Cabin', 'Other'],
        required: true,
        default: 'Other'
    },
    country: String,
    reviews : [
        {
            type : Schema.Types.ObjectId,
            ref : "Review"
        }
    ],
    owner : {
        type : Schema.Types.ObjectId,
        ref : "User"
    },
    geometry: {
    type: {
      type: String, // Don't do `{ location: { type: String } }`
      enum: ['Point'], // 'location.type' must be 'Point'
      required: true
    },
    coordinates: {
      type: [Number],
      required: true
    }
  }

});

listingSchema.post("findOneAndDelete", async(listing)=> { // Delete middleware (mongoose middleware)
    if(listing) {
        await Review.deleteMany({_id : {$in : listing.reviews}});
    }
})
// when one listing will be deleted then this middleware will be called and accordingly review id's will also be deleted.

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;
