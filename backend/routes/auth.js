const router = require("express").Router();
const { User } = require("../models");
const jwt = require("jsonwebtoken");

router.post("/register", async (req, res) => {
  const user = await User.create(req.body);
  res.json(user);
});

router.post("/login", async (req, res) => {
  const user = await User.findOne({ where: { email: req.body.email } });
  if (!user) return res.sendStatus(404);

  const token = jwt.sign({ id: user.id, role: user.role }, "secret");

  res.json({
    token,
    role: user.role,
  });
});
router.get("/pending", async (req, res) => {
  const users = await User.findAll({ where: { status: "pending" } });
  res.json(users);
});

router.post("/approve/:id", async (req, res) => {
  const user = await User.findByPk(req.params.id);
  user.status = "approved";
  user.role = "employee";
  await user.save();
  res.json(user);
});
const passport = require("../middleware/passport");

// Запуск OAuth
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] }),
);

// Callback
router.get(
  "/google/callback",
  passport.authenticate("google", { failureRedirect: "/" }),
  (req, res) => {
    res.redirect("http://localhost:3001"); // frontend
  },
);

module.exports = router;
