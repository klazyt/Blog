const express = require("express");
const pool = require("../db");
const auth = require("../middleware/auth");

const router = express.Router();

router.get("/", async (req, res) => {
    const result = await pool.query(
    `SELECT p.id, p.title, p.content, p.image_url, p.created_at, u.username AS author,
     COUNT(l.id) AS likes_count
     FROM posts p
     JOIN users u ON p.author_id = u.id
     LEFT JOIN likes l ON p.id = l.post_id
     GROUP BY p.id, u.username
     ORDER BY p.created_at DESC`
    );
    res.json(result.rows);
});

router.post("/", auth, async (req, res) => {
    const { title, content, image_url } = req.body;

    const result = await pool.query(
        "INSERT INTO posts (title, content, image_url, author_id) VALUES ($1,$2,$3,$4) RETURNING *",
        [title, content, image_url, req.user.id]
    );
    res.json(result.rows[0]);
});

router.put("/:id", auth, async (req, res) => {
    const { id } = req.params;
    const { title, content, image_url } = req.body;

    const check = await pool.query("SELECT * FROM posts WHERE id = $1", [id]);
    if (check.rows[0].author_id !== req.user.id) {
        return res.status(403).json({ error: "Not your post" });
    }

    const result = await pool.query(
        "UPDATE posts SET title=$1, content=$2, image_url=$3, updated_at=NOW() WHERE id=$4 RETURNING *",
        [title, content, image_url, id]
    );
    res.json(result.rows[0]);
});

router.delete("/:id", auth, async (req, res) => {
    const { id } = req.params;

    const check = await pool.query("SELECT * FROM posts WHERE id = $1", [id]);
    if (check.rows[0].author_id !== req.user.id) {
        return res.status(403).json({ error: "Not your post" });
    }

    await pool.query("DELETE FROM posts WHERE id = $1", [id]);
    res.json({ success: true });
});

module.exports = router;