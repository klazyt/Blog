const express = require("express");
const pool = require("../db");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/:postId", auth, async (req, res) => {
    const { postId } = req.params;

    try {
        await pool.query(
            "INSERT INTO likes (user_id, post_id) VALUES ($1, $2)",
            [req.user.id, postId]
        );
        res.json({ success: true });
    } catch (err) {
        res.status(400).json({ error: "Already liked" });
    }
});

router.delete("/:postId", auth, async (req, res) => {
    const { postId } = req.params;

    await pool.query("DELETE FROM likes WHERE user_id=$1 AND post_id=$2", [
        req.user.id,
        postId,
    ]);
    res.json({ success: true });
});

module.exports = router;