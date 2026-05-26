require('dotenv').config();

const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json()); 

// 連結資料庫
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
});

const dbQuery = (sql, params) => new Promise((resolve, reject) => {
    db.query(sql, params, (err, results) => {
        if (err) reject(err);
        else resolve(results);
    });
});

// -------------------------------------------------
// Login API
// -------------------------------------------------
app.post("/api/login", async (req, res) => {
    const { username, password } = req.body;
    try {
        const users = await dbQuery("SELECT * FROM Users WHERE user_id = ? AND password = ?", [username, password]);
        if (users.length > 0) {
            const user = users[0];
            const groupRes = await dbQuery("SELECT group_id FROM Group_Members WHERE user_id = ?", [user.user_id]);
            const groupId = groupRes.length > 0 ? groupRes[0].group_id : null;
            let groupName = null;
            if (groupId) {
                const nameRes = await dbQuery("SELECT group_name FROM Groups WHERE group_id = ?", [groupId]);
                groupName = nameRes.length > 0 ? nameRes[0].group_name : null;
            }
            res.json({ success: true, role: user.role_type, id: user.user_id, name: user.full_name, groupId, groupName });
        } else {
            res.status(401).json({ success: false, message: "Invalid credentials." });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// -------------------------------------------------
// Tasks API 
// -------------------------------------------------
app.get("/api/groups/:groupId/tasks", async (req, res) => {
    const sql = `SELECT t.*, u.full_name as assignee_name FROM Tasks t JOIN Users u ON t.assignee_id = u.user_id WHERE t.group_id = ?`;
    try { res.json(await dbQuery(sql, [req.params.groupId])); } catch(err) { res.status(500).json({error: err.message}); }
});

app.post("/api/groups/:groupId/tasks", async (req, res) => {
    const { title, assigneeId } = req.body;
    if (!title || !assigneeId) return res.status(400).json({ error: "Missing title or assigneeId" });
    try {
        const result = await dbQuery("INSERT INTO Tasks (group_id, assignee_id, title, status) VALUES (?, ?, ?, 'Pending')", [req.params.groupId, assigneeId, title]);
        res.json({ success: true, taskId: result.insertId });
    } catch(err) { res.status(500).json({error: err.message}); }
});

app.put("/api/tasks/:taskId", async (req, res) => {
    try {
        await dbQuery("UPDATE Tasks SET status = ? WHERE task_id = ?", [req.body.status, req.params.taskId]);
        res.json({ success: true, message: "Task updated!" });
    } catch(err) { res.status(500).json({error: "Failed to update"}); }
});

app.delete("/api/tasks/:taskId", async (req, res) => {
    try {
        await dbQuery("DELETE FROM Tasks WHERE task_id = ?", [req.params.taskId]);
        res.json({ success: true, message: "Task deleted successfully!" });
    } catch(err) { res.status(500).json({error: "Failed to delete task"}); }
});

// -------------------------------------------------
// Chat & Upload API (Spam Prevention)
// -------------------------------------------------
app.post("/api/interactions/upload", async (req, res) => {
    const { groupId, senderId, messageContent } = req.body;
    if (!messageContent) return res.status(400).json({ error: "Empty message" });
    
    const content = messageContent.trim();
    
    if (content.length <= 2) {
        return res.json({ success: true, ignored: true, reason: 'too_short' });
    }

    try {
        if (content.length >= 50) {
            const spamSql = `
                SELECT COUNT(*) as count FROM Interaction_Logs 
                WHERE sender_id = ? AND message_content = ? AND created_at >= NOW() - INTERVAL 5 MINUTE
            `;
            const spamRes = await dbQuery(spamSql, [senderId, content]);
            if (spamRes[0].count >= 3) {
                return res.json({ success: true, ignored: true, reason: 'spam' });
            }
        }

        const charCount = content.replace(/\s+/g, '').length;
        const sql = "INSERT INTO Interaction_Logs (group_id, sender_id, message_content, char_count) VALUES (?, ?, ?, ?)";
        await dbQuery(sql, [groupId, senderId, content, charCount]);
        res.json({ success: true, charCount });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get("/api/groups/:groupId/messages", async (req, res) => {
    const sql = `SELECT l.*, u.full_name, u.role_type, u.user_id FROM Interaction_Logs l JOIN Users u ON l.sender_id = u.user_id WHERE l.group_id = ? ORDER BY l.created_at ASC`;
    try { res.json(await dbQuery(sql, [req.params.groupId])); } catch(err) { res.status(500).json({error: err.message}); }
});

// Single Message Deletion API
app.delete("/api/messages/:logId", async (req, res) => {
    try {
        await dbQuery("DELETE FROM Interaction_Logs WHERE log_id = ?", [req.params.logId]);
        res.json({ success: true, message: "Message deleted" });
    } catch(err) { res.status(500).json({error: err.message}); }
});

// -------------------------------------------------
// Instructor API (Health Check & Overviews)
// -------------------------------------------------
app.delete("/api/groups/:groupId/messages", async (req, res) => {
    try {
        await dbQuery("DELETE FROM Interaction_Logs WHERE group_id = ?", [req.params.groupId]);
        res.json({ success: true, message: "Cleared" });
    } catch(err) { res.status(500).json({error: err.message}); }
});

app.get("/api/dashboard/overview", async (req, res) => {
    try {
        const groups = await dbQuery("SELECT g.group_id, g.group_name, u.full_name as leader_name FROM Groups g JOIN Users u ON g.leader_id = u.user_id", []);
        const overview = [];

        for (let g of groups) {
            const tasks = await dbQuery("SELECT status FROM Tasks WHERE group_id = ?", [g.group_id]);
            const completed = tasks.filter(t => t.status === 'Completed').length;
            const progress = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

            const members = await dbQuery("SELECT u.user_id, u.full_name FROM Group_Members gm JOIN Users u ON gm.user_id = u.user_id WHERE gm.group_id = ?", [g.group_id]);
            
            let healthStatus = 'Healthy Team';
            let hasAlert = false;
            let silentMembersList = [];

            if (members.length === 0) {
                healthStatus = 'Alert: No Members';
                hasAlert = true;
            } else {
                let minMsgs = Infinity, maxMsgs = 0;
                let allSpokeRecently = true;

                for (let m of members) {
                    const logs = await dbQuery("SELECT created_at FROM Interaction_Logs WHERE group_id = ? AND sender_id = ?", [g.group_id, m.user_id]);
                    const total = logs.length;
                    
                    if (total === 0) {
                        silentMembersList.push(m.full_name);
                    }
                    
                    const recent = logs.filter(l => (new Date() - new Date(l.created_at)) / (1000 * 60 * 60 * 24) <= 7).length;
                    if (total > 0 && recent === 0) allSpokeRecently = false;
                    
                    if (total < minMsgs) minMsgs = total;
                    if (total > maxMsgs) maxMsgs = total;
                }

                if (silentMembersList.length > 0) {
                    healthStatus = 'Alert: Silent Members';
                    hasAlert = true;
                } else if (!allSpokeRecently) {
                    healthStatus = 'Alert: Lacking Recent Comm';
                    hasAlert = true;
                } else if (maxMsgs > (minMsgs * 3) && maxMsgs > 5) {
                    healthStatus = 'Alert: High Disparity';
                    hasAlert = true;
                }
            }

            await dbQuery("UPDATE Groups SET status = ? WHERE group_id = ?", [healthStatus, g.group_id]);
            overview.push({ ...g, progress, healthStatus, isActive: !hasAlert, silentMembers: silentMembersList });
        }
        res.json(overview);
    } catch(err) { res.status(500).json({error: err.message}); }
});

app.get("/api/groups/:groupId/analytics", async (req, res) => {
    const sql = `
        SELECT u.user_id, u.full_name, u.role_type, 
               COUNT(l.log_id) as frequency, ROUND(AVG(l.char_count), 1) as avg_length, IFNULL(SUM(l.char_count), 0) as total_contribution
        FROM Group_Members gm 
        JOIN Users u ON gm.user_id = u.user_id 
        LEFT JOIN Interaction_Logs l ON u.user_id = l.sender_id AND l.group_id = ? 
        WHERE gm.group_id = ? GROUP BY u.user_id
    `;
    try { res.json(await dbQuery(sql, [req.params.groupId, req.params.groupId])); } catch(err) { res.status(500).json({error: err.message}); }
});

app.get("/api/groups/:groupId/analytics/daily", async (req, res) => {
    const sql = `
        SELECT u.user_id, l.created_at, l.char_count
        FROM Interaction_Logs l JOIN Users u ON l.sender_id = u.user_id
        WHERE l.group_id = ? AND l.created_at >= NOW() - INTERVAL 7 DAY
    `;
    try { res.json(await dbQuery(sql, [req.params.groupId])); } catch(err) { res.status(500).json({error: err.message}); }
});

app.get("/api/interactions/logs", async (req, res) => {
    const sql = `SELECT l.log_id, u.full_name, u.role_type, l.char_count, l.created_at, g.group_name FROM Interaction_Logs l JOIN Users u ON l.sender_id = u.user_id JOIN Groups g ON l.group_id = g.group_id ORDER BY l.created_at DESC LIMIT 15`;
    try { res.json(await dbQuery(sql, [])); } catch(err) { res.status(500).json({error: err.message}); }
});

// -------------------------------------------------
// Account Management APIs (Instructor)
// -------------------------------------------------
app.post("/api/users", async (req, res) => {
    const { id, name, role, password } = req.body;
    if (!id || !name || !password) return res.status(400).json({ error: "Missing fields" });
    try {
        await dbQuery("INSERT INTO Users (user_id, full_name, role_type, password) VALUES (?, ?, ?, ?)", [id, name, role || 'Team Member', password]);
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete("/api/users/:id", async (req, res) => {
    try {
        const result = await dbQuery("DELETE FROM Users WHERE user_id = ?", [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: "User not found" });
        res.json({ success: true, message: "User deleted" });
    } catch(err) { res.status(500).json({error: err.message}); }
});

// -------------------------------------------------
// Group Management APIs (Instructor)
// -------------------------------------------------
app.post("/api/groups", async (req, res) => {
    try {
        const result = await dbQuery("INSERT INTO Groups (group_name, leader_id) VALUES (?, ?)", [req.body.groupName, req.body.leaderId]);
        await dbQuery("INSERT INTO Group_Members (group_id, user_id) VALUES (?, ?)", [result.insertId, req.body.leaderId]);
        res.json({ success: true });
    } catch(err) { res.status(500).json({error: err.message}); }
});
app.delete("/api/groups/:id", async (req, res) => {
    try { await dbQuery("DELETE FROM Groups WHERE group_id = ?", [req.params.id]); res.json({ success: true }); } catch(err) { res.status(500).json({error: err.message}); }
});
app.post("/api/groups/:id/members", async (req, res) => {
    try { await dbQuery("INSERT INTO Group_Members (group_id, user_id) VALUES (?, ?)", [req.params.id, req.body.userId]); res.json({ success: true }); } catch(err) { res.status(500).json({error: err.message}); }
});
app.delete("/api/groups/:id/members/:userId", async (req, res) => {
    try { await dbQuery("DELETE FROM Group_Members WHERE group_id = ? AND user_id = ?", [req.params.id, req.params.userId]); res.json({ success: true }); } catch(err) { res.status(500).json({error: err.message}); }
});

const PORT = process.env.PORT || 3000; 
app.listen(PORT, () => {
    console.log(`TeamSync API Server running on port ${PORT}`);
});