const express = require("express");
const router = express.Router();
const db = require("../db");
const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) return res.status(403).json({ message: "No token provided" });

    jwt.verify(token, process.env.JWT_SECRET || "uganda_secret", (err, decoded) => {
        if (err) return res.status(401).json({ message: "Unauthorized access" });
        req.user = decoded; // This stores the user ID from the token
        next();
    });
};

router.post("/update-profile", verifyToken, (req, res) => {
    const { name, location_id } = req.body;
    const userId = req.user.id;

    // 1. Update User Name
    db.query("UPDATE users SET name = ? WHERE id = ?", [name, userId], (err) => {
        // 2. Update or Insert Pharmacy Profile
        const sql = `
            INSERT INTO pharmacies (user_id, location_id) 
            VALUES (?, ?) 
            ON DUPLICATE KEY UPDATE location_id = ?
        `;
        db.query(sql, [userId, location_id, location_id], (err) => {
            if (err) return res.status(500).json(err);
            res.json({ message: "Profile saved" });
        });
    });
});
module.exports = router;