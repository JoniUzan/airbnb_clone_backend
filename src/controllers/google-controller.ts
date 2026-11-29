import { NextFunction, Request, Response } from "express";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import bcryptjs from "bcryptjs";
import User, { IUser } from "../models/user-model";
import { Document } from "mongoose";

const SALT_ROUNDS = 10;
const { JWT_SECRET, GOOGLE_CLIENT_ID } = process.env;

// Verifies Google ID tokens (signature, expiry, issuer and audience)
const googleClient = new OAuth2Client();

interface GoogleCredential {
  email: string;
  given_name: string;
  family_name: string;
  picture: string
}

interface VerifyGoogleRequest extends Request {
  body: { credential: string };
  credentialDecoded?: GoogleCredential;
  user?: Document<unknown, {}, IUser> & IUser;
}

interface SignWithGoogleRequest extends Request {
  credentialDecoded?: GoogleCredential;
  user?: Document<unknown, {}, IUser> & IUser;
}

async function verifyGoogle(
  req: VerifyGoogleRequest,
  res: Response,
  next: NextFunction
) {
  const { credential } = req.body;

  if (!GOOGLE_CLIENT_ID) {
    console.error("GOOGLE_CLIENT_ID is not defined in the environment variables");
    return res.status(500).json({ error: "Google sign-in is not configured" });
  }

  if (!credential || typeof credential !== "string") {
    return res.status(400).json({ error: "Google credential is required" });
  }

  let credentialDecoded: GoogleCredential;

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
  } catch (err) {
    console.error("Google token verification failed:", (err as Error).message);
    return res.status(401).json({ error: "Invalid Google credential" });
  }

  try {
    const { email } = credentialDecoded;
    let user = await User.findOne({ email });

    if (user) {
      req.user = user;
    }
  } catch (err) {
    return res.status(500).json({ error: (err as Error).message });
  }

  next();
}

async function signWithGoogle(req: SignWithGoogleRequest, res: Response) {
  const { credentialDecoded } = req;

  if (!credentialDecoded)
    return res.status(500).json({ error: "Authentication with Google failed" });

  const {
    email,
    given_name: firstName,
    family_name: lastName,
    picture: picture
  } = credentialDecoded;

  try {
    let user = req.user;
    if (!user) {
      const hashedPassword = await bcryptjs.hash(
        Math.random().toString(36).slice(-8),
        SALT_ROUNDS
      );
      user = new User({
        email,
        password: hashedPassword,
        firstName,
        lastName,
        birthday: new Date(),
        picture: picture
      });
      await user.save();
    }
    const token = jwt.sign({ userId: user._id }, JWT_SECRET!, {
      expiresIn: "5h",
    });
    res.status(201).json({ token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Authentication with Google failed" });
  }
}

export { verifyGoogle, signWithGoogle };
