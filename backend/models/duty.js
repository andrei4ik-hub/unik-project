module.exports = (sequelize, DataTypes) => {
  return sequelize.define("Duty", {
    date: DataTypes.DATEONLY,
    start_time: DataTypes.STRING,
    end_time: DataTypes.STRING,
  });
};
