"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyGoogle = verifyGoogle;
exports.signWithGoogle = signWithGoogle;
const google_auth_library_1 = require("google-auth-library");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const user_model_1 = __importDefault(require("../models/user-model"));
const SALT_ROUNDS = 10;
const { JWT_SECRET, GOOGLE_CLIENT_ID } = process.env;
// Verifies Google ID tokens (signature, expiry, issuer and audience)
const googleClient = new google_auth_library_1.OAuth2Client();
async function verifyGoogle(req, res, next) {
    const { credential } = req.body;
    if (!GOOGLE_CLIENT_ID) {
        console.error("GOOGLE_CLIENT_ID is not defined in the environment variables");
        return res.status(500).json({ error: "Google sign-in is not configured" });
    }
    if (!credential || typeof credential !== "string") {
        return res.status(400).json({ error: "Google credential is required" });
    }
    let credentialDecoded;
    try {
        // Checks the token was really issued by Google for this app
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        if (!payload?.email || !payload.email_verified) {
            return res.status(401).json({ error: "Google account email is not verified" });
        }
        credentialDecoded = {
            email: payload.email,
            given_name: payload.given_name ?? "",
            family_name: payload.family_name ?? "",
            picture: payload.picture ?? "",
        };
        req.credentialDecoded = credentialDecoded;
    }
    catch (err) {
        console.error("Google token verification failed:", err.message);
        return res.status(401).json({ error: "Invalid Google credential" });
    }
    try {
        const { email } = credentialDecoded;
        let user = await user_model_1.default.findOne({ email });
        if (user) {
            req.user = user;
        }
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
    next();
}
async function signWithGoogle(req, res) {
    const { credentialDecoded } = req;
    if (!credentialDecoded)
        return res.status(500).json({ error: "Authentication with Google failed" });
    const { email, given_name: firstName, family_name: lastName, picture: picture } = credentialDecoded;
    try {
        let user = req.user;
        if (!user) {
            const hashedPassword = await bcryptjs_1.default.hash(Math.random().toString(36).slice(-8), SALT_ROUNDS);
            user = new user_model_1.default({
                email,
                password: hashedPassword,
                firstName,
                lastName,
                birthday: new Date(),
                picture: picture
            });
            await user.save();
        }
        const token = jsonwebtoken_1.default.sign({ userId: user._id }, JWT_SECRET, {
            expiresIn: "5h",
        });
        res.status(201).json({ token });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: "Authentication with Google failed" });
    }
}
