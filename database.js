const { Sequelize, DataTypes } = require('sequelize');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './geoshield.sqlite',
  logging: false
});

const User = sequelize.define('User', {
  username: { type: DataTypes.STRING, unique: true, allowNull: false },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  hashed_password: { type: DataTypes.STRING, allowNull: false },
  trust_score: { type: DataTypes.FLOAT, defaultValue: 100.0 },
  tier: { type: DataTypes.INTEGER, defaultValue: 1 }
});

const LocationLog = sequelize.define('LocationLog', {
  latitude: { type: DataTypes.FLOAT, allowNull: false },
  longitude: { type: DataTypes.FLOAT, allowNull: false },
  ip_address: { type: DataTypes.STRING },
  wifi_ssid: { type: DataTypes.STRING },
  cell_tower_id: { type: DataTypes.STRING },
  accuracy: { type: DataTypes.FLOAT },
  confidence_score: { type: DataTypes.FLOAT, defaultValue: 1.0 },
  is_spoofed: { type: DataTypes.BOOLEAN, defaultValue: false }
});

const SensorLog = sequelize.define('SensorLog', {
  accel_x: { type: DataTypes.FLOAT, defaultValue: 0.0 },
  accel_y: { type: DataTypes.FLOAT, defaultValue: 0.0 },
  accel_z: { type: DataTypes.FLOAT, defaultValue: 0.0 },
  gyro_x: { type: DataTypes.FLOAT, defaultValue: 0.0 },
  gyro_y: { type: DataTypes.FLOAT, defaultValue: 0.0 },
  gyro_z: { type: DataTypes.FLOAT, defaultValue: 0.0 },
  is_moving: { type: DataTypes.BOOLEAN, defaultValue: false }
});

const TrustScoreHistory = sequelize.define('TrustScoreHistory', {
  change_amount: { type: DataTypes.FLOAT, allowNull: false },
  reason: { type: DataTypes.STRING, allowNull: false },
  new_score: { type: DataTypes.FLOAT, allowNull: false }
});

const AnomalyReport = sequelize.define('AnomalyReport', {
  anomaly_type: { type: DataTypes.STRING, allowNull: false },
  severity: { type: DataTypes.FLOAT, defaultValue: 0.5 },
  description: { type: DataTypes.TEXT }
});

const FraudCluster = sequelize.define('FraudCluster', {
  cluster_id: { type: DataTypes.INTEGER, allowNull: false },
  users_involved: { type: DataTypes.TEXT, allowNull: false }, // JSON stringified array
  reason: { type: DataTypes.STRING, allowNull: false }
});

// Relationships
User.hasMany(LocationLog, { foreignKey: 'userId' });
LocationLog.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(SensorLog, { foreignKey: 'userId' });
SensorLog.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(TrustScoreHistory, { foreignKey: 'userId' });
TrustScoreHistory.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(AnomalyReport, { foreignKey: 'userId' });
AnomalyReport.belongsTo(User, { foreignKey: 'userId' });

const syncDb = async () => {
  await sequelize.sync({ alter: true });
  console.log("Database synchronized.");
};

module.exports = {
  sequelize,
  User,
  LocationLog,
  SensorLog,
  TrustScoreHistory,
  AnomalyReport,
  FraudCluster,
  syncDb
};
