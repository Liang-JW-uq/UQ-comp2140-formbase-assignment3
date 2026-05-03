const express = require('express');
const cors = require('cors');

// ---- initialize firebase admin
// firebase admin has to be initialize once
// const {initializeFirebase} = require( './services/fire.service.js');
// initializeFirebase();

// -- controllers
const formRoute = require('./routes/form.route.js');
const recordRoute = require('./routes/record.route.js');



// // --- setup express and route all controllers 
const app = express();
app.use(cors())
    .use(express.json())
    .use('/api/forms', formRoute)
    .use('/api/records', recordRoute)

// // === simple global exception handling
app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({
        success: 0,
        message: err.message || 'Api Error...',
    });
});


// --- start express
// must always rmb to default to process.env.PORT for external hosting and fall back to 8000 to local testing
const PORT = process.env.PORT || 8000;
app.listen(PORT, async () => {
     console.log(`Api listening on port ${PORT}`);
})