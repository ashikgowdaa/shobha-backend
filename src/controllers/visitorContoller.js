import { Visitor } from "../models/visitor.model.js";
import asyncHandler from "../utils/aynchhandler.js";


export const visitorOverview = asyncHandler(async (req, res) => {
  const totalVisitors = await Visitor.countDocuments();
  const pendingCount = await Visitor.countDocuments({ status: "pending" });
  const approvedCount = await Visitor.countDocuments({ status: "approved" });
  const rejectedCount = await Visitor.countDocuments({ status: "rejected" });

  const visitorPerDay = await Visitor.aggregate([
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        date: "$_id",
        count: 1,
        _id: 0,
      },
    },
  ]);

  const purposeCount = await Visitor.aggregate([
    {
      $group: {
        _id: "$purposeOfVisit",
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        purpose: "$_id",
        count: 1,
        _id: 0,
      },
    },
  ]);

  res.status(200).json({
    message: "Overview report fetched successfully",
    totalVisitors,
    pendingCount,
    approvedCount,
    rejectedCount,
    visitorPerDay, 
    purposeCount,  
  });
});

export const createVisitor = asyncHandler(async (req, res) => {
  const {
    visitorName,
    phoneNumber,
    email,
    numberOfAccompanyingVisitors,
    visitorType,
    visitorAddressOrCompany,
    purposeOfVisit,
    whomToMeet,
    status,
    department,
    subDepartment,
    checkInTime,
    checkOutTime,
  } = req.body;

  //   // Validation for required fields (optional if handled by Mongoose)
  //   if (
  //     !visitorName ||
  //     !phoneNumber ||
  //     !visitorType ||
  //     !visitorAddressOrCompany ||
  //     !purposeOfVisit ||
  //     !whomToMeet ||
  //     !department ||
  //     !subDepartment ||
  //     !checkInTime ||
  //     !checkOutTime
  //   ) {
  //     return res.status(400).json({ message: "All required fields must be filled." });
  //   }

  const visitorCreate = await Visitor.create({
    visitorName,
    phoneNumber,
    email,
    numberOfAccompanyingVisitors,
    visitorType,
    visitorAddressOrCompany,
    purposeOfVisit,
    whomToMeet,
    department,
    status,
    subDepartment,
    checkInTime,
    checkOutTime,
  });

  res.status(201).json({
    message: "Visitor added successfully",
    visitor: visitorCreate,
  });
});

export const visitorReport = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const pageSize = parseInt(req.query.pageSize) || 5;

  const skip = (page - 1) * pageSize;

  const totalVisitors = await Visitor.countDocuments();

  const visitors = await Visitor.find()
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(pageSize);

  res.status(200).json({
    message: "Visitor report fetched successfully",
    data: visitors,
    total: totalVisitors,
    currentPage: page,
    pageSize,
    totalPages: Math.ceil(totalVisitors / pageSize),
  });
});

export const visitorPendingReport = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const pageSize = parseInt(req.query.pageSize) || 5;

  const skip = (page - 1) * pageSize;
  const totalVisitors = await Visitor.countDocuments({ status: "pending" });
  const visitors = await Visitor.find({ status: "pending" })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(pageSize);

  res.status(200).json({
    message: "Visitor report fetched successfully",
    data: visitors,
    total: totalVisitors,
    currentPage: page,
    pageSize,
    totalPages: Math.ceil(totalVisitors / pageSize),
  });
});

export const visitorReportStatus = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const pageSize = parseInt(req.query.pageSize) || 5;

  const skip = (page - 1) * pageSize;
  const totalVisitors = await Visitor.countDocuments({ status: { $ne: "pending" } });
  const visitors = await Visitor.find({ status: { $ne: "pending" } })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(pageSize);

  res.status(200).json({
    message: "Visitor report fetched successfully",
    data: visitors,
    total: totalVisitors,
    currentPage: page,
    pageSize,
    totalPages: Math.ceil(totalVisitors / pageSize),
  });
});

export const updateVisitor = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    visitorType,
    visitorAddressOrCompany,
    purposeOfVisit,
    whomToMeet,
    status,
    department,
    subDepartment,
  } = req.body;

  const updatedVisitor = await Visitor.findByIdAndUpdate(
    id,
    {
      visitorType,
      visitorAddressOrCompany,
      purposeOfVisit,
      whomToMeet,
      status,
      department,
      subDepartment,
    },
    { new: true }
  );
  res.status(201).json({
    message: "Visitor Updated Successfully",
    visitor: updatedVisitor,
  });
});
