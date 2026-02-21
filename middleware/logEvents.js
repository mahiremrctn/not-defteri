const fs = require('fs').promises;
const path = require('path');

const logEvents = async (req, res, next) => {
  const dateTime = new Date().toString();
  const logItem = `[${dateTime}] ${req.method} ${req.url} /n`;
  try {
    await fs.appendFile(path.join(__dirname,'..','logs','reqLog.log'), logItem);
  } catch(err) {
    console.log(err);
  }
  next();
};
module.exports =logEvents;