const jwt = require("jsonwebtoken");
const config = require("../config/config");

const generateAccessToken = (userId) => {
  return jwt.sign({ id: userId }, config.JWT_SECRET, { expiresIn: "1d" });
};

const verifyAccessToken = (token) => {
  return jwt.verify(token, config.JWT_SECRET);
};

module.exports = { generateAccessToken, verifyAccessToken };