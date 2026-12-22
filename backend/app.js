/*
GROUP 4: ARANSA GARCIA, JOSEPH P. PASAOA, KATHY PUMA, AND SERGIO SALAMA
Server App MAIN | Greenlist Registry (a full-stack sustainable material forum app)
*/


/* MODULE INITS */
const express = require('express');
  const app = express();
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const { COOKIE_SECRET } = require('./helpers/session');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser(COOKIE_SECRET));
app.use(express.static(path.join(__dirname, 'public'), {
    setHeaders: (res) => res.set('X-Content-Type-Options', 'nosniff')
}));


/* ROUTING */
    // imports
const creatorsRouter = require('./routes/creators');
const resourcersRouter = require('./routes/resourcers');
const productsRouter = require('./routes/products');
const reclaimsRouter = require('./routes/reclaims');
const materialsRouter = require('./routes/materials');
const photosRouter = require('./routes/photos');
const searchRouter = require('./routes/search');
    // connects
app.use('/creators', creatorsRouter);
app.use('/resourcers', resourcersRouter);
app.use('/products', productsRouter);
app.use('/reclaims', reclaimsRouter);
app.use('/materials', materialsRouter);
app.use('/photos', photosRouter);
app.use('/search', searchRouter);

/* ERROR HANDLING */
    // no-route catch
app.use((req, res) => {
    res.status(404).send(
      'error: no such route found on the Greenlist Registry server. Try again after fixing your route.'
    );
});

    // server error catch
app.use((err, req, res, next) => {
    res.status(err.status || 500);
    res.send('Server error. Please try again later.');
});


module.exports = app;
