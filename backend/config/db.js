
const sql = require('mssql/msnodesqlv8');

let pool;

const connect = () => {
  if (!pool) {
    pool = new sql.ConnectionPool({
      server: process.env.DB_SERVER,
      database: process.env.DB_NAME,
      driver: 'ODBC Driver 18 for SQL Server',
      options: {
        trustedConnection: true,
        encrypt: false,
        trustServerCertificate: true,
        instanceName: 'SQLEXPRESS'
      },
      pool: {
        max: 5,
        min: 0
      }
    }).connect().catch(err => {
      pool = null;
      throw err;
    });
  }

  return pool;
};

const q = async (text, params = {}) => {
  const request = (await connect()).request();

  for (const [key, value] of Object.entries(params)) {
    if (key === 'pdf' || key === 'coverData') {
      request.input(key, sql.VarBinary(sql.MAX), value);
    } else {
      request.input(key, value ?? null);
    }
  }

  const result = await request.query(text);
  return result.recordset || [];
};

const log = (user, action, detail) =>
  q(
    'INSERT ActivityLogs(userId,action,detail) VALUES(@user,@action,@detail)',
    { user, action, detail }
  );

module.exports = { q, log, connect };
