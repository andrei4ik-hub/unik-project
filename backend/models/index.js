const { Sequelize, DataTypes } = require("sequelize");

const sequelize = new Sequelize("postgres://postgres:1234@localhost:5432/duty");

const User = require("./user")(sequelize, DataTypes);
const Duty = require("./duty")(sequelize, DataTypes);
const Tree = require("./tree")(sequelize, DataTypes);
const Zone = require("./zone")(sequelize, DataTypes);

User.hasMany(Duty);
Duty.belongsTo(User);

User.hasMany(Tree);
Tree.belongsTo(User);

Zone.hasMany(Duty);
Duty.belongsTo(Zone);

module.exports = { sequelize, User, Duty, Tree, Zone };
