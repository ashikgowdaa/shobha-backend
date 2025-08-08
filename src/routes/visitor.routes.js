import { Router } from "express";
import { createVisitor, updateVisitor, visitorOverview, visitorPendingReport, visitorReport, visitorReportStatus } from "../controllers/visitorContoller.js";

const visitorRouter = Router();
visitorRouter.route("/visitor-overview").post(visitorOverview);
visitorRouter.route("/visitor").post(createVisitor);
visitorRouter.route("/visitor").get(visitorReport);
visitorRouter.route("/pending-visitor").get( visitorPendingReport);
visitorRouter.route("/visitor-status").get( visitorReportStatus);
visitorRouter.route("/visitor/:id").post(updateVisitor);



export default visitorRouter;
