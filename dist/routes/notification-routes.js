"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const notification_controller_1 = require("../controllers/notification-controller");
const router = (0, express_1.Router)();
/**
 * @swagger
 * /api/notification:
 *   post:
 *     tags: [Notifications]
 *     summary: Create notification
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - message
 *             properties:
 *               userId:
 *                 type: string
 *               message:
 *                 type: string
 *     responses:
 *       201:
 *         description: Notification created successfully
 *
 * /api/notification/{userId}:
 *   get:
 *     tags: [Notifications]
 *     summary: Get user notifications
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of notifications
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Notification'
 */
// Route to create a new notification
router.post('/', notification_controller_1.createUserNotification);
// Route to get all notifications for a user
router.get('/:userId', notification_controller_1.getNotifications);
// Route to get a single notification by ID
router.get('/notification/:id', notification_controller_1.getNotificationById);
// Route to update a notification
router.patch('/read/:id', notification_controller_1.updateReadStatus);
// Route to delete a notification
router.delete('/:id', notification_controller_1.deleteNotification);
exports.default = router;
