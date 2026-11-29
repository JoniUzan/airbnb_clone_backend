"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.homeRoutes = void 0;
const express_1 = require("express");
const homes_controller_1 = require("../controllers/homes-controller");
const auth_middelware_1 = require("../middelware/auth-middelware");
exports.homeRoutes = (0, express_1.Router)();
/**
 * @swagger
 * /api/homes/24homes:
 *   get:
 *     tags: [Homes]
 *     summary: Get homes for homepage
 *     responses:
 *       200:
 *         description: List of homes
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Home'
 *
 * /api/homes/filters:
 *   get:
 *     tags: [Homes]
 *     summary: Get homes by filter
 *     parameters:
 *       - in: query
 *         name: price
 *         schema:
 *           type: number
 *       - in: query
 *         name: location
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Filtered homes list
 *
 * /api/homes/host:
 *   get:
 *     tags: [Homes]
 *     summary: Get homes by host
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of host's homes
 *
 * /api/homes/{homeId}:
 *   get:
 *     tags: [Homes]
 *     summary: Get home by ID
 *     parameters:
 *       - in: path
 *         name: homeId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Home details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Home'
 */
exports.homeRoutes.get("/24homes", homes_controller_1.getHomesForHomePage);
exports.homeRoutes.get("/filters", homes_controller_1.getAllHomesByFilter);
exports.homeRoutes.get("/host", auth_middelware_1.verifyToken, homes_controller_1.getHomesByHost);
exports.homeRoutes.get("/count", homes_controller_1.getAllHomesCountByFilter);
exports.homeRoutes.get("/:homeId", homes_controller_1.getHomeById);
exports.homeRoutes.post("/create", auth_middelware_1.verifyToken, homes_controller_1.CreateNewHome);
exports.homeRoutes.patch("/update/:homeId", auth_middelware_1.verifyToken, homes_controller_1.updateHome);
exports.homeRoutes.patch("/delete/:homeId", auth_middelware_1.verifyToken, homes_controller_1.deleteHomeById);
