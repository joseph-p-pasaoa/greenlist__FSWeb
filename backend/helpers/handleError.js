/*
GROUP 4: ARANSA GARCIA, JOSEPH P. PASAOA, KATHY PUMA, AND SERGIO SALAMA
Server Error Handler Helper | Greenlist Registry (a full-stack sustainable material forum app)
*/


const handleError = (err, req, res, next) => {
  // per documentation, checking for present headers and if so, passing
  if (res.headersSent) {
    console.log("err: res headers already exist. passing error to express");
    return next(err);
  }

  // catch and parse error.messages for relevant http code
  let [ code, msg = code ] = err.message.split('__');

  // without a status code prefix, the error was not thrown from a customized instance
  if (msg === code || !/^\d{3}$/.test(code)) {
    res.status(500);
    console.log("(back)", err); // details stay in the server log
    res.json({
        status: "fail",
        message: "(back) error: something went wrong on the server",
        payload: null
    });
  } else {
    // customized error handler
    res.status(parseInt(code));
    const codeClass = parseInt(code).toString()[0];
    if (codeClass === '4') {
      errorLocation = "(front)";
    } else {
      errorLocation = "(back)";
    }
    console.log(errorLocation, msg);
    res.json({
        status: "fail",
        message: msg,
        payload: null
    });
  }
};


module.exports = handleError;
