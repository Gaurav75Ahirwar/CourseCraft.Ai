const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        // Auth0 user id, e.g. "auth0|abc123" or "google-oauth2|123"
        sub: {
            type: String,
            required: true,
            unique: true
        },
        username: {
            type: String,
            required: true,
            trim: true
        },
        // Lowercase copy so "Gaurav" and "gaurav" count as the same name
        usernameLower: {
            type: String,
            required: true,
            unique: true
        },
        email: {
            type: String,
            trim: true
        },
        name: {
            type: String,
            trim: true
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);