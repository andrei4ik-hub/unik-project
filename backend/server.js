const express = require("express");
const cors = require("cors");
const { sequelize } = require("./models");
const session = require("express-session");
const passport = require("./middleware/passport");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/auth", require("./routes/auth"));
app.use("/duties", require("./routes/duty"));
app.use("/trees", require("./routes/tree"));
app.use("/report", require("./routes/report"));

app.use(
  session({
    secret: "secret",
    resave: false,
    saveUninitialized: true,
  }),
);

app.use(passport.initialize());
app.use(passport.session());
sequelize.sync().then(() => {
  console.log("DB connected");

  // Создание менеджера по умолчанию
  const { User } = require("./models");
  User.findOne({ where: { email: "manager" } }).then((user) => {
    if (!user) {
      User.create({
        email: "manager",
        password: "12345",
        role: "manager",
        status: "approved",
      });
    }
  });

  app.listen(3000, () => console.log("Server started"));
});
