import { Visitor } from "../models/visitor.model.js";
import asyncHandler from "../utils/aynchhandler.js";


export const visitorOverview = asyncHandler(async (req, res) => {
  const { from , to } = req.query; // use query params, not req.params()

  // If from & to exist, build filter, otherwise no filter
  let dateFilter = {};
  if (from && to) {
    const fromDate = new Date(from);
    fromDate.setHours(0, 0, 0, 0); // Start of the day

    const toDate = new Date(to);
    toDate.setHours(23, 59, 59, 999); // End of the day

    dateFilter = {
      createdAt: {
        $gte: fromDate,
        $lte: toDate,
      },
    };
  }



  const totalVisitors = await Visitor.countDocuments(dateFilter);
  const pendingCount = await Visitor.countDocuments({ status: "pending", ...dateFilter });
  const approvedCount = await Visitor.countDocuments({ status: "approved", ...dateFilter });
  const rejectedCount = await Visitor.countDocuments({ status: "rejected", ...dateFilter });
  const checkoutCount = await Visitor.countDocuments({ status: "checkout", ...dateFilter });

  const visitorInside = pendingCount + approvedCount
  const last7Days = new Date();
  last7Days.setDate(last7Days.getDate() - 7);

  const visitorPerDay = await Visitor.aggregate([
    {
      $match: {
        createdAt: { $gte: last7Days },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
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

  // Purpose count (last 7 days only)
  const purposeCount = await Visitor.aggregate([
    {
      $match: {
        createdAt: { $gte: last7Days },
      },
    },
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
    checkoutCount,
    visitorInside,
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
    badgeNumber,
    purposeOfVisitOther,
    departmentOther,
    visitorTypeOther,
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
    badgeNumber,
    department,
    status,
    subDepartment,
    checkInTime,
    checkOutTime,
    purposeOfVisitOther,
    departmentOther,
    visitorTypeOther,
  });

  res.status(201).json({
    message: "Visitor added successfully",
    visitor: visitorCreate,
  });
});

export const visitorReport = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const pageSize = parseInt(req.query.pageSize) || 5;
  const { fromDate, toDate , search } = req.query;

  const skip = (page - 1) * pageSize;

  // Build the filter
  let filter = {};
  if (fromDate && toDate) {
    filter.createdAt = {
      $gte: new Date(fromDate), // start of range
      $lte: new Date(toDate + "T23:59:59.999Z") // end of range inclusive
    };
  }

  if (search) {
    const regex = new RegExp(search, "i");
    filter.$and = [
      {
        $or: [
          { visitorName: regex },
          { phoneNumber: regex },
          { email: regex },
          { department: regex },
          { whomToMeet: regex },
          { badgeNumber: regex }

        ]
      }
    ];
  }

  const totalVisitors = await Visitor.countDocuments(filter);
  const visitors = await Visitor.find(filter)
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
  const totalVisitors = await Visitor.countDocuments({ status: { $nin: ["pending", "checkout"] } });
  const visitors = await Visitor.find({ status: { $nin: ["pending", "checkout"] } })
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
    visitorName,
    phoneNumber,
    email,
    numberOfAccompanyingVisitors,
    visitorType,
    visitorAddressOrCompany,
    purposeOfVisit,
    whomToMeet,
    badgeNumber,
    department,
    status,
    subDepartment,
    checkInTime,
    checkOutTime,
    purposeOfVisitOther,
    departmentOther,
    visitorTypeOther,
  } = req.body;

  const updatedVisitor = await Visitor.findByIdAndUpdate(
    id,
    {
      visitorName,
      phoneNumber,
      email,
      numberOfAccompanyingVisitors,
      visitorType,
      visitorAddressOrCompany,
      purposeOfVisit,
      whomToMeet,
      badgeNumber,
      department,
      status,
      subDepartment,
      checkInTime,
      checkOutTime,
      purposeOfVisitOther,
      departmentOther,
      visitorTypeOther,
    },
    { new: true }
  );
  res.status(201).json({
    message: "Visitor Updated Successfully",
    visitor: updatedVisitor,
  });
});


export const getCheckoutData = asyncHandler(async (req, res) => {
  const { from, to } = req.query; // use query params, not req.params()
  const page = parseInt(req.query.page) || 1;
  const pageSize = parseInt(req.query.pageSize) || 5;
  const skip = (page - 1) * pageSize;
  let dateFilter = {};
  if (from && to) {
    const fromDate = new Date(from);
    fromDate.setHours(0, 0, 0, 0); // Start of the day
    const toDate = new Date(to);
    toDate.setHours(23, 59, 59, 999); // End of the day

    dateFilter = {
      createdAt: {
        $gte: fromDate,
        $lte: toDate,
      },
    };
  }
  const filter = {
    // status: { $ne: "checkout" },
    // $or: [
    //   { checkOutTime: { $exists: false } },
    //   { checkOutTime: null }
    // ],
    ...dateFilter,
  };


  // Count total
  const totalVisitors = await Visitor.countDocuments(filter);

  // Fetch paginated results
  const visitorsWithoutCheckout = await Visitor.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(pageSize);

  res.status(200).json({
    success: true,
    page,
    pageSize,
    totalVisitors,
    totalPages: Math.ceil(totalVisitors / pageSize),
    data: visitorsWithoutCheckout
  });
});



export const updateVisitorStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    status,
    checkOutTime
  } = req.body;

  const updatedVisitor = await Visitor.findByIdAndUpdate(
    id,
    {
      status,
      checkOutTime
    },
    { new: true }
  );
  res.status(201).json({
    message: "Visitor Updated Successfully",
    visitor: updatedVisitor,
  });
});

export const searchData = asyncHandler(async (req, res) => {
  const search = req.query.search?.trim() || "";
  const page = parseInt(req.query.page) || 1;
  const pageSize = parseInt(req.query.pageSize) || 5;
  const skip = (page - 1) * pageSize;
  const { from, to } = req.query;
  let dateFilter = {};
  if (from && to) {
    const fromDate = new Date(from);
    fromDate.setHours(0, 0, 0, 0); // Start of the day
    const toDate = new Date(to);
    toDate.setHours(23, 59, 59, 999); // End of the day

    dateFilter = {
      createdAt: {
        $gte: fromDate,
        $lte: toDate,
      },
    };
  }
  const filter = {
    ...dateFilter
  };

  if (search) {
    const regex = new RegExp(search, "i");
    filter.$and = [
      {
        $or: [
          { visitorName: regex },
          { phoneNumber: regex },
          { email: regex },
          { department: regex },
          { whomToMeet: regex },
          { badgeNumber: regex }
        ]
      }
    ];
  }

  // Count total matching visitors
  const totalVisitors = await Visitor.countDocuments(filter);

  // Fetch paginated results
  const visitors = await Visitor.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(pageSize);

  res.status(200).json({
    success: true,
    page,
    pageSize,
    totalVisitors,
    totalPages: Math.ceil(totalVisitors / pageSize),
    data: visitors
  });
});


