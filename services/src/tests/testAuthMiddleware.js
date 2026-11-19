import express from "express";
import request from "supertest";
import jwt from "jsonwebtoken";
import authenticateUser from "../middleware/auth.middleware.js";
import dotenv from "dotenv";
dotenv.config();

const app = express();

app.get("/protected", authenticateUser, (req, res) => {
    res.status(200).json({
        message: "Access granted",
        user: req.user
    });
});

const testAuthMiddleware = async () => {
    try {
        const validToken = jwt.sign(
            {
                id: 1,
                email: "test@example.com"
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "15m"
            }
        );

        // Test 1: Valid token
        const validResponse = await request(app)
            .get("/protected")
            .set("Authorization", `Bearer ${validToken}`);

        console.log("Valid token:", validResponse.status);
        console.log(validResponse.body);

        // Test 2: Invalid token
        const invalidResponse = await request(app)
            .get("/protected")
            .set("Authorization", "Bearer invalid.token.value");

        console.log("Invalid token:", invalidResponse.status);
        console.log(invalidResponse.body);

        // Test 3: Missing token
        const missingResponse = await request(app)
            .get("/protected");

        console.log("Missing token:", missingResponse.status);
        console.log(missingResponse.body);

    } catch (error) {
        console.error("Authentication test failed:", error);
    }
};

testAuthMiddleware();