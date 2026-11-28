const ensureBody = (req, res, next) => {
  if (req.body === undefined) req.body = {};
  next();
};

module.exports = ensureBody;
