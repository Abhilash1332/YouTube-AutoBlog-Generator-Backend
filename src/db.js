const mysql=require('mysql2');


const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'findinproject',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });
  
  const promisePool = pool.promise();
  
  // Check connection
  promisePool.query('SELECT 1')
    .then(() => {
      console.log('MySQL pool connected successfully!');
    })
    .catch((err) => {
      console.error('MySQL pool connection failed:', err);
    });
  
  module.exports = promisePool;
  