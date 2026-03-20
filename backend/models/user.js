module.exports = (sequelize, DataTypes) => {
  return sequelize.define("User", {
    email: DataTypes.STRING,
    password: DataTypes.STRING,
    role: {
      type: DataTypes.STRING,
      defaultValue: "none",
    },
    status: {
      type: DataTypes.STRING,
      defaultValue: "pending",
    },
  });
};
