const express = require("express");
const router = express.Router();
const db = require("../db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

/**
 * Pharmacy Registration
 */
router.post("/register", async (req, res) => {
    console.log("REQ BODY:", req.body);
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
        return res.status(400).json({ message: "All fields required" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = `
        INSERT INTO users (name, email, phone, password, role)
        VALUES (?, ?, ?, ?, 'pharmacy')
    `;

   db.query(sql, [name, email, phone, hashedPassword], (err) => {
    if (err) {
        // This log is your best friend right now:
        console.error("FULL DATABASE ERROR:", err); 

        if (err.code === "ER_DUP_ENTRY") {
            // This will tell you exactly which field (e.g., 'users.email' or 'users.phone')
            return res.status(400).json({ 
                message: "Duplicate entry found", 
                details: err.sqlMessage 
            });
        }
        return res.status(500).json(err);
    }
    res.json({ message: "Pharmacy registered successfully." });
    });
});

/**
 * Login
 */
router.post("/login", (req, res) => {
    const { email, password } = req.body;

    const sql = `
        SELECT * FROM users 
        WHERE email = ? AND role = 'pharmacy'
    `;

    db.query(sql, [email], async (err, results) => {
        if (err) return res.status(500).json(err);
        if (results.length === 0) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const user = results[0];
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET || "uganda_secret",
            { expiresIn: "1d" }
        );

        res.json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone
            }
        });
    });
});

module.exports = router;
