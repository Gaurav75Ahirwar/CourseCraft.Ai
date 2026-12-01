const User = require("../models/User");

const USERNAME_RE = /^[A-Za-z][A-Za-z0-9_]{2,19}$/;
const RESERVED = new Set([
    "admin",
    "administrator",
    "support",
    "root",
    "moderator",
    "coursecraft"
]);

const toProfile = (user, req) => ({
    username: user?.username ?? null,
    email: req.user.email ?? user?.email ?? null
});

// GET /api/me
const getMe = async (req, res, next) => {
    try {
        const user = await User.findOne({ sub: req.user.sub });
        res.status(200).json(toProfile(user, req));
    } catch (err) {
        next(err);
    }
};

// PUT /api/me  { username }  (sets the username the first time, changes it later)
const setUsername = async (req, res, next) => {
    const username =
        typeof req.body.username === "string" ? req.body.username.trim() : "";

    if (!USERNAME_RE.test(username)) {
        return res.status(400).json({
            message:
                "Usernames are 3 to 20 characters: letters, numbers and underscores, starting with a letter."
        });
    }

    if (RESERVED.has(username.toLowerCase())) {
        return res.status(400).json({
            message: "That username isn't available."
        });
    }

    const set = { username, usernameLower: username.toLowerCase() };
    if (req.user.email) set.email = req.user.email;
    if (req.user.name) set.name = req.user.name;

    try {
        const user = await User.findOneAndUpdate(
            { sub: req.user.sub },
            { $set: set },
            { upsert: true, new: true, runValidators: true }
        );
        res.status(200).json(toProfile(user, req));
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({
                message: "That username is already taken."
            });
        }
        next(err);
    }
};

module.exports = { getMe, setUsername };