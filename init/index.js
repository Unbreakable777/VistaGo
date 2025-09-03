const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const initData = require("./data.js");

let url = 'mongodb://127.0.0.1:27017/airbnb';
main().then(()=> {
    console.log("connected to db..");
}).catch((err)=> {
    console.log(err);
})

async function main() {
    await mongoose.connect(url);
}

const initDB = async() => {
    await Listing.deleteMany({});
    initData.data = initData.data.map((obj)=>({...obj, owner : "68b1cdb44c88075e60f20e92"})); // First step for Authorization. // Map function creates a new array.
    await Listing.insertMany(initData.data);
    console.log("data was saved");
}
initDB();