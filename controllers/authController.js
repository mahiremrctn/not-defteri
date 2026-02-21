const fs = require("fs").promises;
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const usersPath = path.join(__dirname, "..", "models", "users.json");
const tokensPath = path.join(__dirname, "..", "models", "refreshTokens.json");

const login = async (req, res) => {
  const { email, password } = req.body;
  const users = JSON.parse(await fs.readFile(usersPath, "utf-8"));
  const user = users.find((u) => u.email === email);
  if (!user)
    return res.status(401).json({ message: "Invalid email or password" });
  const match = await bcrypt.compare(password, user.password);
  if (!match)
    return res.status(401).json({ message: "Invalid email or password" });

  // GENERATE TOKENS
  const accessToken = jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "15m" },
  );

  const refreshToken = jwt.sign(
    { id: user.id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: "7d" },
  );

  // SAVE REFRESH TOKEN
  const tokens = JSON.parse(await fs.readFile(tokensPath, "utf-8"));
  tokens.push({ userId: user.id, token: refreshToken });
  await fs.writeFile(tokensPath, JSON.stringify(tokens, null, 2));
  const { password: _, ...userWithoutPassword } = user;
  res.json({ user: userWithoutPassword, accessToken, refreshToken });
};

const refreshToken = async (req, res) => {
  const { refreshToken: incomingToken } = req.body;
  if (!incomingToken)
    return res.status(401).json({ message: "Token required" });

  let tokens = JSON.parse(await fs.readFile(tokensPath, "utf-8"));
  const tokenExists = tokens.find((t) => t.token === incomingToken);
  if (!tokenExists) return res.sendStatus(403);

  jwt.verify(
    incomingToken,
    process.env.JWT_REFRESH_SECRET,
    async (err, decoded) => {
      if (err) return res.sendStatus(403);

      // Remove old token, create new pair (Rotation)
      tokens = tokens.filter((t) => t.token !== incomingToken);

      const newAccessToken = jwt.sign(
        { id: decoded.id },
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: "15m" },
      );
      const newRefreshToken = jwt.sign(
        { id: decoded.id },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: "7d" },
      );

      tokens.push({ userId: decoded.id, token: newRefreshToken });
      await fs.writeFile(tokensPath, JSON.stringify(tokens, null, 2));

      res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
    },
  );
};

const register = async (req, res) => {
  const { username, email, password } = req.body;
  const data = await fs.readFile(usersPath, "utf-8");
  const users = JSON.parse(data || "[]");
  if (users.find((u) => u.email === email))
    return res.status(400).json({ message: "Email mevcut" });

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const newUser = { id: Date.now(), username, email, password: hashedPassword };
  users.push(newUser);
  await fs.writeFile(usersPath, JSON.stringify(users, null, 2));

  const { password: _, ...userWithoutPassword } = newUser;
  res.status(201).json(userWithoutPassword);
};

module.exports = { login, refreshToken, register };
