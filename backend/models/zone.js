module.exports = (sequelize, DataTypes) => {
  return sequelize.define("Zone", {
    name: DataTypes.STRING,
    polygon: DataTypes.JSON,
  });
};
