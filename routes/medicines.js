const express = require("express");
const router = express.Router();
const db = require("../db");

/**
 * GET /api/medicines/search
 * Query params:
 *   name = medicine name
 *   district = district in Uganda
 */
router.get("/search", (req, res) => {
    const { name, district, town } = req.query;

    if (!name || !district) {
        return res.status(400).json({
            message: "Medicine name and district are required"
        });
    }

  let sql = `
    SELECT
        m.name AS medicine,
        p.name AS pharmacy,
        p.district,
        p.town,
        pm.quantity,
        pm.status
    FROM pharmacy_medicines pm
    JOIN medicines m ON pm.medicine_id = m.id
    JOIN pharmacies p ON pm.pharmacy_id = p.id
    JOIN locations l 
        ON p.district = l.district 
        AND p.town = l.town
    WHERE m.name LIKE ?
    AND p.district = ?
    AND pm.status = 'available'
`;

    db.query(sql, [`%${name}%`, `%${district}%`], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err });
        }

        if (results.length === 0) {
            return res.json({
                message: "No pharmacies found with this medicine in the selected location"
            });
        }

        res.json(results);
    });
});

module.exports = router;