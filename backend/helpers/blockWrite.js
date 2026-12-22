/*
Closed routes | Greenlist Registry
Supplier accounts were never built, so nobody can be authorized to change supplier,
product or single-photo records. The app does not call these routes. To reopen one,
replace blockWrite with a check that the caller owns the record.
*/


const blockWrite = (req, res) => {
  res.status(403).json({ status: "fail", message: "this action is not available", payload: null });
}


module.exports = blockWrite;
