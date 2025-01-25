/*
 * This is the main server file that starts our web application.
 * Think of it as the "brain" that controls everything.
 */

// Import the tools we need
const express = require('express');
const { PORT } = require('./config.js');

// Create a new web application
let app = express();

// Set up the application:
// 1. Serve static files (HTML, CSS, JS) from the 'wwwroot' folder
app.use(express.static('public'));

// 2. Set up our routes (like different pages in a book):
// - auth.js handles user authentication (logging in)
// - models.js handles 3D model operations
app.use(require('./routes/auth.js'));
app.use(require('./routes/models.js'));

// Start the server and listen for incoming requests
app.listen(PORT, function () { 
    console.log(`Server listening on port ${PORT}...`); 
});
