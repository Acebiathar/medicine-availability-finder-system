const express = require("express");
const router = express.Router();
const db = require("../db");

/**
 * Upload medicine stock
 */
router.post("/medicine", (req, res) => {
    const { pharmacy_id, medicine_name, description, quantity } = req.body;

    if (!pharmacy_id || !medicine_name || !quantity) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    // 1. Insert or get medicine
    const medSql = `
        INSERT INTO medicines (name, description)
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE id=id
    `;

    db.query(medSql, [medicine_name, description], (err, result) => {
        if (err) return res.status(500).json(err);

        const medicineId = result.insertId || result.insertId === 0
            ? result.insertId
            : result.insertId;

        // 2. Link medicine to pharmacy
        const stockSql = `
            INSERT INTO pharmacy_medicines
            (pharmacy_id, medicine_id, quantity, status)
            VALUES (?, ?, ?, 'available')
        `;

        db.query(stockSql, [pharmacy_id, medicineId, quantity], (err2) => {
            if (err2) return res.status(500).json(err2);

            res.json({ message: "Medicine uploaded successfully" });
        });
    });
});

module.exports = router;