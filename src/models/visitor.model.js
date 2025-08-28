import mongoose, { Schema } from "mongoose";

const visitor = new Schema({
    visitorName: {
        type: String,
        // required: [true, "Visitor Name is required"],
    },
    phoneNumber: {
        type: String,
        // required: [true, "Phone Number is required"],
    },
    email: {
        type: String,
        // Email is non-mandatory, so `required` is not used
        match: [
            /^\S+@\S+\.\S+$/,
            "Please provide a valid email address",
        ],
    },
    numberOfAccompanyingVisitors: {
        type: Number,
        default: 0,
    },
    visitorType: {
        type: String,
        // required: [true, "Visitor Type is required"],
    },
    visitorAddressOrCompany: {
        type: String,
        // required: [true, "Visitor Address/Company Name is required"],
    },
    purposeOfVisit: {
        type: String,
        // enum: ["Meeting", "Interview", "Delivery", "Others"],
        // required: [true, "Purpose of Visit is required"],
    },
    whomToMeet: {
        type: String,
        // required: [true, "Employee/Whom to Meet is required"],
    },
    status: {
        type: String,
        enum: ["pending", "approved", "rejected" , "checkout"],
    },
    department: {
        type: String,
        // required: [true, "Department is required"],
    },
    badgeNumber: {
        type: String,
        // required: [true, "Department is required"],
    },
    subDepartment: {
        type: String,
        // required: [true, "Sub Department is required"],
    },
    purposeOfVisitOther: {
        type: String,
    },
    departmentOther: {
        type: String,
    },
    visitorTypeOther: {
        type: String,
    },
    checkInTime: {
        type: Date,
        required: [true, "Check-in Time is required"],
    },
    checkOutTime: {
        type: Date,
        // required: [true, "Check-out Time is required"],
    },

},
    { timestamps: true })

export const Visitor = mongoose.model("visitor", visitor)