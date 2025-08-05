// server.js

const express = require('express');
const mysql = require('mysql2'); // Using mysql2 for potentially better performance and features
const session = require('express-session');
const bcrypt = require('bcrypt');
const path = require('path');
const crypto = require('crypto'); // For generating a random session secret
const multer = require('multer'); // For handling file uploads
const fs = require('fs').promises; // Use fs.promises for async file operations
const fsSync = require('fs'); // For synchronous fs.existsSync (used carefully)
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 5000;

console.log('*** THIS IS THE LIVE SERVER.JS FILE - TIMESTAMP: ' + new Date().toISOString() + ' ***');

// --- Session Secret Generation (for development) ---
// In production, set this as a permanent environment variable (e.g., in Heroku, Docker, etc.)
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
if (!process.env.SESSION_SECRET) {
    console.warn("--- ⚠️ WARNING: SESSION_SECRET not set in environment variables. ---");
    console.warn("--- Using a randomly generated secret for development. This will ---");
    console.warn("--- invalidate existing sessions on server restart. For production, ---");
    console.warn("--- set SESSION_SECRET as a strong, permanent environment variable. ---");
    console.warn("------------------------------------------------------------------");
}

// --- MySQL Connection ---
// Crucial: Make the connection promise-based for async/await
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'password', // Your MySQL root password (or other user's password)
    database: 'mfocandb'
}).promise(); // Added .promise() here

db.connect() // Use .connect() from the promise-based connection
    .then(() => {
        console.log('✅ Connected to MySQL database: mfocandb');
    })
    .catch(err => {
        console.error('❌ Error connecting to MySQL database:', err);
        console.error('Make sure your MySQL database "mfocandb" is running and configured correctly.');
        console.error('Remember to create your `users`, `tblBusinessSupply`, `tblBusinessSupply_Details`, `tblBusiness`, `tblBusinessAd`, `tblBusinessAd_Details`, and `tblEvent_Performers` tables.');
        process.exit(1); // Exit process if DB connection fails
    });

// --- Middleware ---
app.use(express.json()); // To parse JSON request bodies
app.use(express.urlencoded({ extended: true })); // To parse URL-encoded request bodies

// Serve static files (your frontend HTML, CSS, JS, images)
const staticPath = path.join(__dirname, '..'); // Go up one level from mfocan-backend
app.use(express.static(staticPath));
console.log(`📁 Serving static files from: ${staticPath}`);

// Session middleware configuration
app.use(session({
    secret: SESSION_SECRET,
    resave: false, // Don't save session if unmodified
    saveUninitialized: false, // Don't create session until something stored
    cookie: {
        secure: process.env.NODE_ENV === 'production', // Use secure cookies in production (HTTPS)
        httpOnly: true, // Prevent client-side JS from reading the cookie
        maxAge: 1000 * 60 * 60 * 24 // 24 hours
    }
}));

// --- Multer Storage Configuration for Image Uploads ---
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Store images in the main frontend directory (where index.html is)
        cb(null, staticPath);
    },
    filename: function (req, file, cb) {
        // --- FIX: Generate a temporary unique filename here ---
        // We cannot rely on req.body here, as it's not yet parsed by the time Multer needs a filename.
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const fileExtension = path.extname(file.originalname);
        cb(null, file.fieldname + '-' + uniqueSuffix + fileExtension); // e.g., performerImage-1678888888-12345.png
        // --- END FIX ---
    }
});

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        // Accept any image file type
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'), false); // More generic error message
        }
    },
    limits: {
        fileSize: 5 * 1024 * 1024 // 5 MB file size limit
    }
});

// --- Authentication Middleware ---
function isAuthenticated(req, res, next) {
    if (req.session.loggedIn) {
        return next();
    }
    res.status(401).json({ success: false, message: 'Unauthorized. Please log in.' });
}

function isAdmin(req, res, next) {
    if (req.session.loggedIn && req.session.isAdmin) {
        return next();
    }
    res.status(403).json({ success: false, message: 'Forbidden. Admin access required.' });
}

// --- Routes ---

// Root route (serves your index.html)
app.get('/', (req, res) => {
    res.sendFile(path.join(staticPath, 'index.html'));
});

// Login Route
app.post('/login', async (req, res) => { // Added async
    const { username, password } = req.body;

    const query = 'SELECT username, password, isAdmin FROM users WHERE username = ?';

    try {
        const [rows] = await db.query(query, [username]); // Use await with db.query

        if (rows.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid username or password.' });
        }

        const user = rows[0];

        const passwordMatch = await bcrypt.compare(password, user.password);

        if (passwordMatch) {
            req.session.loggedIn = true;
            req.session.username = user.username;
            req.session.isAdmin = user.isAdmin; // Store isAdmin status in session

            res.status(200).json({ success: true, message: 'Login successful!', username: user.username, isAdmin: user.isAdmin });
        } else {
            res.status(401).json({ success: false, message: 'Invalid username or password.' });
        }
    } catch (err) {
        console.error('Login DB error:', err);
        return res.status(500).json({ success: false, message: 'Database error during login.' });
    }
});

// Signup Route
app.post('/signup', async (req, res) => { // Added async
    const { username, password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
        return res.status(400).json({ success: false, message: 'Passwords do not match.' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10); // Hash password with salt rounds = 10

        // Check if username already exists
        const checkUserQuery = 'SELECT username FROM users WHERE username = ?';
        const [userRows] = await db.query(checkUserQuery, [username]); // Use await with db.query

        if (userRows.length > 0) {
            return res.status(409).json({ success: false, message: 'Username already exists.' });
        }

        // Insert new user (isAdmin defaults to FALSE/0)
        const insertUserQuery = 'INSERT INTO users (username, password, isAdmin) VALUES (?, ?, ?)';
        await db.query(insertUserQuery, [username, hashedPassword, false]); // Use await with db.query

        console.log(`User ${username} signed up successfully.`);
        // Log the user in immediately after successful signup
        req.session.loggedIn = true;
        req.session.username = username;
        req.session.isAdmin = false; // New users are not admins by default
        res.status(201).json({ success: true, message: 'Sign up successful! You are now logged in.' });

    } catch (hashError) {
        console.error('Error hashing password:', hashError);
        // Check for duplicate entry from INSERT if not caught by SELECT check (e.g., race condition)
        if (hashError.code === 'ER_DUP_ENTRY') { // Changed err to hashError
            return res.status(409).json({ success: false, message: 'Username already exists.' });
        }
        res.status(500).json({ success: false, message: 'Server error during password processing.' });
    }
});

// Logout Route
app.post('/logout', isAuthenticated, (req, res) => {
    req.session.destroy(err => {
        if (err) {
            console.error('Logout error:', err);
            return res.status(500).json({ success: false, message: 'Failed to log out.' });
        }
        res.status(200).json({ success: true, message: 'Logged out successfully.' });
    });
});

// Session data (to check login status from frontend)
app.get('/session-data', (req, res) => {
    res.json({
        loggedIn: req.session.loggedIn || false,
        username: req.session.username || null,
        isAdmin: req.session.isAdmin || false
    });
});

// --- Admin API Endpoints (Protected by isAdmin middleware) ---

// API to add a new business supply name (e.g., "Construction Services")
app.post('/api/admin/business-supply', isAdmin, async (req, res) => { // Added async
    const { businessSupplyName } = req.body;

    if (!businessSupplyName) {
        return res.status(400).json({ success: false, message: 'Business supply name is required.' });
    }

    const query = 'INSERT INTO tblBusinessSupply (BusinessSupplyName) VALUES (?)';
    try {
        const [result] = await db.query(query, [businessSupplyName]); // Use await with db.query
        res.status(201).json({ success: true, message: 'Business supply name added successfully!', id: result.insertId });
    } catch (err) {
        console.error('DB error adding business supply name:', err);
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ success: false, message: 'Business supply name already exists.' });
        }
        return res.status(500).json({ success: false, message: 'Database error adding business supply name.' });
    }
});

// API to add details to a business supply (e.g., "Scaffolding" under "Construction Services")
app.post('/api/admin/business-supply-details', isAdmin, async (req, res) => { // Added async
    const { supplyCategory, businessSupplyName } = req.body;

    if (!supplyCategory || !businessSupplyName) {
        return res.status(400).json({ success: false, message: 'Supply category and business supply name are required.' });
    }

    const insertDetailQuery = 'INSERT INTO tblBusinessSupply_Details (SupplyCategory, BusinessSupplyName) VALUES (?, ?)';
    try {
        const [result] = await db.query(insertDetailQuery, [supplyCategory, businessSupplyName]); // Use await with db.query
        res.status(201).json({ success: true, message: 'Business supply detail added successfully!', id: result.insertId });
    } catch (err) {
        console.error('DB error adding business supply detail:', err);
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ success: false, message: 'This supply category already exists for this business supply.' });
        }
        return res.status(500).json({ success: false, message: 'Database error adding business supply detail.' });
    }
});

// API to get all business supply names (for dropdown on admin page)
app.get('/api/business-supply-names', async (req, res) => { // Added async
    const query = 'SELECT BusinessSupplyName FROM tblBusinessSupply ORDER BY BusinessSupplyName ASC';
    try {
        const [rows] = await db.query(query); // Use await with db.query
        const names = rows.map(row => row.BusinessSupplyName);
        res.json({ success: true, data: names });
    } catch (err) {
        console.error('DB error fetching business supply names:', err);
        return res.status(500).json({ success: false, message: 'Database error fetching business supply names.' });
    }
});

// Corrected API to get SupplyCategory names from tblBusinessSupply_Details, filtered by BusinessSupplyName
app.get('/api/supply-categories', async (req, res) => { // Added async
    const { businessSupplyName } = req.query;

    if (!businessSupplyName) {
        return res.status(400).json({ success: false, message: 'Supply category is required.' });
    }

    let query = 'SELECT SupplyCategory FROM tblBusinessSupply_Details WHERE BusinessSupplyName = ? ORDER BY SupplyCategory ASC';
    try {
        const [rows] = await db.query(query, [businessSupplyName]); // Use await with db.query
        const categories = rows.map(row => row.SupplyCategory);
        res.json({ success: true, data: categories });
    } catch (err) {
        console.error('DB error fetching supply categories:', err);
        return res.status(500).json({ success: false, message: 'Database error fetching supply categories.' });
    }
});

// NEW API: Register Business (with image upload)
app.post('/api/register-business', isAuthenticated, upload.single('businessImage'), async (req, res) => { // Added async
    if (!req.file) {
        return res.status(400).json({ success: false, message: 'Business image is required.' });
    }

    const {
        businessName, address, email, phoneNumber, supplyCategory, // supplyCategory now comes from the second dropdown
        openFrom, openTill, sunday, monday, tuesday, wednesday,
        thursday, friday, saturday
    } = req.body;

    // --- FIX: Corrected filename generation for initial multer save, now rename later ---
    const originalUploadedPath = req.file.path; // Multer's initial save path
    const fileExtension = path.extname(req.file.originalname);
    const safeBusinessName = businessName ? businessName.replace(/[^a-zA-Z0-9]/g, '_') : `uploaded_image_${Date.now()}`;
    const newFileName = `${safeBusinessName}${fileExtension}`;
    const newFilePath = path.join(req.file.destination, newFileName);

    try {
        // Rename the file now that req.body is parsed
        await fs.rename(originalUploadedPath, newFilePath); // Use fs.promises.rename

        // Convert checkbox values to boolean (MySQL BOOLEAN is 0 or 1)
        const sundayBool = sunday === 'true' ? 1 : 0;
        const mondayBool = monday === 'true' ? 1 : 0;
        const tuesdayBool = tuesday === 'true' ? 1 : 0;
        const wednesdayBool = wednesday === 'true' ? 1 : 0;
        const thursdayBool = thursday === 'true' ? 1 : 0;
        const fridayBool = friday === 'true' ? 1 : 0;
        const saturdayBool = saturday === 'true' ? 1 : 0;

        // Get the username from the session (current logged-in user)
        const username = req.session.username;
        if (!username) {
            await fs.unlink(newFilePath).catch(e => console.error("Error cleaning up file:", e)); // Clean up uploaded file
            return res.status(401).json({ success: false, message: 'User not logged in to register business.' });
        }

        const query = `
            INSERT INTO tblBusiness (
                BusinessName, BusinessImageURL, Address, Email, PhoneNumber, SupplyCategory,
                OpenFromTime, OpenTillTime, Sunday, Monday, Tuesday, Wednesday, Thursday, Friday, Saturday,
                username
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const values = [
            businessName, newFileName, address, email, phoneNumber, supplyCategory,
            openFrom, openTill, sundayBool, mondayBool, tuesdayBool, wednesdayBool,
            thursdayBool, fridayBool, saturdayBool,
            username
        ];

        const [result] = await db.query(query, values); // Use await with db.query
        res.status(201).json({ success: true, message: 'Business registered successfully!', businessId: result.insertId });

    } catch (err) {
        console.error('DB error registering business:', err);
        // Clean up the uploaded file if DB insertion fails
        if (fsSync.existsSync(newFilePath)) { // Using fsSync.existsSync
            await fs.unlink(newFilePath).catch(e => console.error("Error cleaning up file:", e));
        }

        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ success: false, message: 'Business name already exists.' });
        }
        return res.status(500).json({ success: false, message: `Database error registering business: ${err.sqlMessage || err.message}` });
    }
});


// --- NEW API Endpoint: Get Businesses by Supply Category (MODIFIED) ---
// server.js (Modify this existing route)

app.get('/api/businesses-by-category', async (req, res) => { // Added async
    const { category } = req.query;

    if (!category) {
        return res.status(400).json({ success: false, message: 'Supply category is required.' });
    }

    const query = `
        SELECT
            BusinessID, BusinessName, BusinessImageURL, Address, Email, PhoneNumber,
            SupplyCategory, OpenFromTime, OpenTillTime, Sunday, Monday, Tuesday,
            Wednesday, Thursday, Friday, Saturday,
            username AS BusinessUserName -- <--- ADDED THIS LINE: Assumes 'username' column exists in tblBusiness
        FROM tblBusiness
        WHERE SupplyCategory = ?
    `;

    try {
        const [rows] = await db.query(query, [category]);

        const currentDateTime = new Date();
        const currentDayOfWeek = currentDateTime.getDay();
        const currentHours = currentDateTime.getHours();
        const currentMinutes = currentDateTime.getMinutes();

        const businessesWithStatus = rows.map(business => {
            let isOpen = false;
            let statusMessage = "Closed";

            let openTimeParts = null;
            let closeTimeParts = null;

            const operatesToday = (currentDayOfWeek === 0 && business.Sunday) ||
                                 (currentDayOfWeek === 1 && business.Monday) ||
                                 (currentDayOfWeek === 2 && business.Tuesday) ||
                                 (currentDayOfWeek === 3 && business.Wednesday) ||
                                 (currentDayOfWeek === 4 && business.Thursday) ||
                                 (currentDayOfWeek === 5 && business.Friday) ||
                                 (currentDayOfWeek === 6 && business.Saturday);

            if (operatesToday) {
                openTimeParts = business.OpenFromTime ? business.OpenFromTime.split(':') : null;
                closeTimeParts = business.OpenTillTime ? business.OpenTillTime.split(':') : null;

                if (openTimeParts && closeTimeParts) {
                    const openHour = parseInt(openTimeParts[0]);
                    const openMinute = parseInt(openTimeParts[1]);
                    const closeHour = parseInt(closeTimeParts[0]);
                    const closeMinute = parseInt(closeTimeParts[1]);

                    const currentTimeInMinutes = currentHours * 60 + currentMinutes;
                    const openTimeInMinutes = openHour * 60 + openMinute;
                    const closeTimeInMinutes = closeHour * 60 + closeMinute;

                    if (openTimeInMinutes < closeTimeInMinutes) {
                        isOpen = currentTimeInMinutes >= openTimeInMinutes && currentTimeInMinutes < closeTimeInMinutes;
                    } else {
                        isOpen = currentTimeInMinutes >= openTimeInMinutes || currentTimeInMinutes < closeTimeInMinutes;
                    }
                } else {
                    statusMessage = "Hours not specified";
                }
            } else {
                statusMessage = "Closed today";
            }

            if (isOpen) {
                statusMessage = "Open";
            } else if (operatesToday && openTimeParts && closeTimeParts) {
                statusMessage = `Closed (Opens ${business.OpenFromTime}, Closes ${business.OpenTillTime})`;
            }

            return {
                ...business,
                isOpen: isOpen,
                statusMessage: statusMessage
            };
        });

        res.json({ success: true, data: businessesWithStatus });
    } catch (err) {
        console.error('❌ DB error fetching businesses by category:', err);
        console.error('MySQL Error Code:', err.code);
        console.error('MySQL Error Message:', err.sqlMessage);
        console.error('SQL Query:', err.sql);
        return res.status(500).json({ success: false, message: 'Database error fetching businesses.' });
    }
});


// --- Admin API to Add BusinessAd (tblBusinessAd) ---
app.post('/api/admin/business-ad', isAdmin, async (req, res) => { // Added async
    const { businessAdName } = req.body;

    if (!businessAdName) {
        return res.status(400).json({ success: false, message: 'Business advertisement name is required.' });
    }

    const insertAdQuery = 'INSERT INTO tblBusinessAd (BusinessAdName) VALUES (?)';
    try {
        const [result] = await db.query(insertAdQuery, [businessAdName]); // Use await with db.query
        res.status(201).json({ success: true, message: 'Business advertisement added successfully!', id: result.insertId });
    } catch (err) {
        console.error('DB error adding business ad:', err);
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ success: false, message: 'Business advertisement name already exists.' });
        }
        return res.status(500).json({ success: false, message: 'Database error adding business advertisement.' });
    }
});

// --- Admin API to Add BusinessAd Details (tblBusinessAd_Details) ---
app.post('/api/admin/business-ad-details', isAdmin, async (req, res) => { // Added async
    const { adCategory, businessAdName } = req.body;

    if (!adCategory || !businessAdName) {
        return res.status(400).json({ success: false, message: 'Ad category and advertisement name are required.' });
    }

    // First, get BusinessAdID for given name
    const findIdQuery = 'SELECT BusinessAdID FROM tblBusinessAd WHERE BusinessAdName = ?';
    try {
        const [rows] = await db.query(findIdQuery, [businessAdName]); // Use await with db.query
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Business advertisement not found.' });
        }

        const businessAdId = rows[0].BusinessAdID;
        const insertDetailQuery = 'INSERT INTO tblBusinessAd_Details (BusinessAdID, AdCategory) VALUES (?, ?)';

        const [result] = await db.query(insertDetailQuery, [businessAdId, adCategory]); // Use await with db.query
        res.status(201).json({ success: true, message: 'Advertisement detail added successfully!', id: result.insertId });
    } catch (err) {
        console.error('DB error adding ad detail:', err);
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ success: false, message: 'Advertisement detail already exists for this ad type.' });
        }
        return res.status(500).json({ success: false, message: 'Database error adding advertisement detail.' });
    }
});

// --- Public API to Get Business Ad Names (for dropdown) ---
app.get('/api/business-ad-names', async (req, res) => { // Added async
    const query = 'SELECT BusinessAdName FROM tblBusinessAd ORDER BY BusinessAdName ASC';
    try {
        const [rows] = await db.query(query); // Use await with db.query
        const names = rows.map(row => row.BusinessAdName);
        res.json({ success: true, data: names });
    } catch (err) {
        console.error('DB error fetching ad names:', err);
        return res.status(500).json({ success: false, message: 'Database error fetching ad names.' });
    }
});


app.get('/api/ad-categories', async (req, res) => { // Added async
    const { businessAdName } = req.query;

    if (!businessAdName) {
        return res.status(400).json({ success: false, message: 'Missing businessAdName' });
    }

    const getIdQuery = 'SELECT BusinessAdID FROM tblBusinessAd WHERE BusinessAdName = ?';
    try {
        const [result] = await db.query(getIdQuery, [businessAdName]); // Use await with db.query
        if (result.length === 0) {
            return res.status(404).json({ success: false, message: 'Business Ad Type not found for categories.' });
        }

        const businessAdId = result[0].BusinessAdID;
        const categoryQuery = 'SELECT AdCategory FROM tblBusinessAd_Details WHERE BusinessAdID = ? ORDER BY AdCategory ASC';

        const [rows] = await db.query(categoryQuery, [businessAdId]); // Use await with db.query
        const categories = rows.map(row => row.AdCategory);
        res.json({ success: true, data: categories });
    } catch (err) {
        console.error("DB error fetching ad categories:", err);
        return res.status(500).json({ success: false, message: 'Database error fetching categories' });
    }
});


// API: Register Performer (for tblEvent_Performers - used by showRegisterBusinessAdPage)
// No admin access required, only isAuthenticated.
// server.js (Only the relevant section for /api/admin/register-performer)

// ... (other imports and middleware) ...

// API: Register Performer (for tblEvent_Performers - used by showRegisterBusinessAdPage)
// No admin access required, only isAuthenticated.
app.post('/api/admin/register-performer', isAuthenticated, upload.single('performerImage'), async (req, res) => {
    const {
        adCategory,
        performerName,
        address,
        email,
        phoneNumber,
        openFrom,
        openTill,
        eventDate,
        bookable, // <--- NEW: Now expect 'bookable'
        users     // <--- NEW: Now expect 'users' (username from frontend)
    } = req.body;

    if (!req.file) {
        return res.status(400).json({ success: false, message: 'Performer image is required.' });
    }

    // --- UPDATED VALIDATION: Include all required fields ---
    if (!adCategory || !performerName || !address || !email || !phoneNumber || !openFrom || !openTill || !eventDate || bookable === undefined || !users) {
        try { await fsSync.unlink(req.file.path); } catch (e) { console.error("Error deleting temp file after validation failure:", e); }
        // Ensure bookable is explicitly checked for undefined, as its boolean value could be false (0)
        return res.status(400).json({ success: false, message: 'All performer details (including bookable status and user) are required.' });
    }

    const originalUploadedPath = req.file.path;
    const fileExtension = path.extname(req.file.originalname);
    const safePerformerName = performerName.replace(/[^a-zA-Z0-9]/g, '_');
    const newFileName = `${safePerformerName}${fileExtension}`;
    const newFilePath = path.join(req.file.destination, newFileName);

    try {
        // 1. Rename the file on disk to its final name
        await fs.rename(originalUploadedPath, newFilePath);

        // Convert bookable from string '1'/'0' to boolean/number 1/0 for MySQL TINYINT(1)
        const isBookable = bookable === '1' ? 1 : 0;

        // 2. Insert data into tblEvent_Performers
        const insertPerformerQuery = `
            INSERT INTO tblEvent_Performers (
                EventPerformerName, EventPerformerImageURL, AdCategory,
                Address, Email, PhoneNumber,
                OpenFrom, OpenTill, EventPerformerDate,
                bookable, users  -- <--- NEW COLUMNS IN INSERT
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) -- <--- MATCH PLACEHOLDERS
        `;

        const values = [
            performerName,
            newFileName,
            adCategory,
            address,
            email,
            phoneNumber,
            openFrom,
            openTill,
            eventDate,
            isBookable, // Value for 'bookable'
            users       // Value for 'users'
        ];

        const [result] = await db.query(insertPerformerQuery, values);

        res.status(201).json({ success: true, message: 'Performer registered successfully!', performerId: result.insertId });

    } catch (error) {
        console.error('Error during performer registration process:', error);
        console.error('MySQL Error Code:', error.code);
        console.error('MySQL Error Message:', error.sqlMessage);
        console.error('SQL Query:', error.sql);

        // Attempt to clean up the uploaded file if an error occurred during DB operations
        if (fsSync.existsSync(newFilePath)) {
             try { await fs.unlink(newFilePath); } catch (e) { console.error("Error cleaning up renamed file:", e); }
        } else if (fsSync.existsSync(originalUploadedPath)) {
            try { await fs.unlink(originalUploadedPath); } catch (e) { console.error("Error cleaning up original uploaded file:", e); }
        }

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ success: false, message: 'Performer already exists.' });
        }
        if (error.code && error.sqlMessage) {
            return res.status(500).json({ success: false, message: `Database error: ${error.sqlMessage}` });
        }
        res.status(500).json({ success: false, message: 'An unexpected server error occurred during registration. Please check server console for details.' });
    }
});

// ... (rest of your server.js, including the fallback error handler) ...



// server.js (Add this new route to your server.js file)

// ... (previous routes) ...

// NEW API: Get Performers by AdCategory
app.get('/api/performers-by-ad-category', async (req, res) => {
    const { adCategory } = req.query;

    if (!adCategory) {
        return res.status(400).json({ success: false, message: 'Ad Category is required.' });
    }

    // Select all relevant columns from tblEvent_Performers
    const query = `
        SELECT
            EventPerformerID, EventPerformerName, EventPerformerImageURL, AdCategory,
            Address, Email, PhoneNumber,
            OpenFrom, OpenTill, EventPerformerDate
        FROM tblEvent_Performers
        WHERE AdCategory = ?
        ORDER BY EventPerformerName ASC
    `;

    try {
        const [rows] = await db.query(query, [adCategory]);

        if (rows.length === 0) {
            return res.json({ success: true, data: [], message: `No performers found for category "${adCategory}".` });
        }

        // You might want to add logic here similar to businessesByCategory to check open/closed status
        // based on OpenFrom, OpenTill, EventPerformerDate if applicable for performers.
        // For now, I'll just return the raw data.
        const performersWithStatus = rows.map(performer => {
            // Placeholder for status logic if needed.
            // Example: Is the event date today and within the time range?
            const eventDate = new Date(performer.EventPerformerDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0); // Normalize today to start of day

            let statusMessage = "Details available"; // Default message
            let isHappeningNow = false;

            if (eventDate.toDateString() === today.toDateString()) {
                // If the event is today, check times
                const currentHours = new Date().getHours();
                const currentMinutes = new Date().getMinutes();
                const currentTimeInMinutes = currentHours * 60 + currentMinutes;

                const openTimeParts = performer.OpenFrom ? performer.OpenFrom.split(':') : null;
                const closeTimeParts = performer.OpenTill ? performer.OpenTill.split(':') : null;

                if (openTimeParts && closeTimeParts) {
                    const openHour = parseInt(openTimeParts[0]);
                    const openMinute = parseInt(openTimeParts[1]);
                    const closeHour = parseInt(closeTimeParts[0]);
                    const closeMinute = parseInt(closeTimeParts[1]);

                    const openTimeInMinutes = openHour * 60 + openMinute;
                    const closeTimeInMinutes = closeHour * 60 + closeMinute;

                    if (openTimeInMinutes < closeTimeInMinutes) {
                        isHappeningNow = currentTimeInMinutes >= openTimeInMinutes && currentTimeInMinutes < closeTimeInMinutes;
                    } else { // Overnight event
                        isHappeningNow = currentTimeInMinutes >= openTimeInMinutes || currentTimeInMinutes < closeTimeInMinutes;
                    }

                    if (isHappeningNow) {
                        statusMessage = "Happening Now!";
                    } else {
                        statusMessage = `Scheduled for today from ${performer.OpenFrom} to ${performer.OpenTill}`;
                    }
                } else {
                    statusMessage = "Scheduled for today (times not specified)";
                }
            } else if (eventDate > today) {
                statusMessage = `Scheduled for ${eventDate.toLocaleDateString()}`;
            } else {
                statusMessage = `Event on ${eventDate.toLocaleDateString()} has passed`;
            }

            return {
                ...performer,
                statusMessage: statusMessage,
                isHappeningNow: isHappeningNow // Optional: provide a boolean flag
            };
        });


        res.json({ success: true, data: performersWithStatus });

    } catch (err) {
        console.error('❌ DB error fetching performers by ad category:', err);
        console.error('MySQL Error Code:', err.code);
        console.error('MySQL Error Message:', err.sqlMessage);
        console.error('SQL Query:', err.sql);
        return res.status(500).json({ success: false, message: 'Database error fetching performers.' });
    }
});

app.get('/api/performer-menu-items', async (req, res) => {
    const { performerName } = req.query; // Expect performerName from frontend

    if (!performerName) {
        return res.status(400).json({ success: false, message: 'Performer name is required.' });
    }

    // Query tblBusinessAd_Menu to get items for this performer
    // Assumes EventPerformerName in tblBusinessAd_Menu links to EventPerformerName in tblEvent_Performers
    const query = `
        SELECT MenuItem, Price, ItemImageUrl, SongDownloadURL
        FROM tblBusinessAd_Menu
        WHERE EventPerformerName = ?
        ORDER BY MenuItem ASC
    `;

    try {
        const [rows] = await db.query(query, [performerName]);
        res.json({ success: true, data: rows });
    } catch (err) {
        console.error('❌ DB error fetching performer menu items:', err);
        console.error('MySQL Error Code:', err.code);
        console.error('MySQL Error Message:', err.sqlMessage);
        console.error('SQL Query:', err.sql);
        return res.status(500).json({ success: false, message: 'Database error fetching performer menu items.' });
    }
});

app.post('/api/submit-request', isAuthenticated, upload.none(), async (req, res) => { // <--- ADDED upload.none() HERE
    const {
        supplyCategory,
        jobDescription,
        location,
        dateTime,
        userSentFrom // This comes from the frontend now
    } = req.body;

    // Validate required fields
    if (!supplyCategory || !jobDescription || !location || !dateTime || !userSentFrom) {
        return res.status(400).json({ success: false, message: 'All request details are required.' });
    }

    // Convert dateTime string to a format suitable for DATETIME in MySQL if necessary
    // Frontend datetime-local gives 'YYYY-MM-DDTHH:MM'
    const formattedDateTime = dateTime.replace('T', ' ') + ':00'; // Add seconds part

    const insertRequestQuery = `
        INSERT INTO tblRequest (
            SupplyCategory, JobDescription, Location, DateTime, userSentFrom
        ) VALUES (?, ?, ?, ?, ?)
    `;

    const values = [
        supplyCategory,
        jobDescription,
        location,
        formattedDateTime,
        userSentFrom
    ];

    try {
        const [result] = await db.query(insertRequestQuery, values);
        res.status(201).json({ success: true, message: 'Request submitted successfully!', requestId: result.insertId });
    } catch (error) {
        console.error('Error during request submission:', error);
        console.error('MySQL Error Code:', error.code);
        console.error('MySQL Error Message:', error.sqlMessage);
        console.error('SQL Query:', error.sql);

        if (error.code && error.sqlMessage) {
            return res.status(500).json({ success: false, message: `Database error: ${error.sqlMessage}` });
        }
        res.status(500).json({ success: false, message: 'An unexpected server error occurred during request submission. Please check server console for details.' });
    }
});


app.get('/api/proxy-search-address', async (req, res) => {
    const { q } = req.query; // The address query from the frontend

    if (!q) {
        return res.status(400).json({ success: false, message: 'Address query is required.' });
    }

    try {
        const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(q)}&limit=1`;
        const response = await fetch(nominatimUrl, {
            headers: {
                // IMPORTANT: Nominatim prefers a User-Agent header
                'User-Agent': 'MFOCAN_App/1.0 (your_email@example.com)' // Replace with your actual app name and contact email
            }
        });

        if (!response.ok) {
            console.error(`Nominatim search failed with status: ${response.status}`);
            return res.status(response.status).json({ success: false, message: `Geocoding service error: ${response.statusText}` });
        }

        const data = await response.json();
        res.json({ success: true, data: data });

    } catch (error) {
        console.error('Error proxying Nominatim search request:', error);
        res.status(500).json({ success: false, message: 'Server error while searching address.' });
    }
});

// PROXY API: Reverse Geocode via Nominatim
app.get('/api/proxy-reverse-geocode', async (req, res) => {
    const { lat, lon } = req.query; // Latitude and Longitude from the frontend

    if (!lat || !lon) {
        return res.status(400).json({ success: false, message: 'Latitude and Longitude are required.' });
    }

    try {
        const nominatimUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`;
        const response = await fetch(nominatimUrl, {
            headers: {
                // IMPORTANT: Nominatim prefers a User-Agent header
                'User-Agent': 'MFOCAN_App/1.0 (your_email@example.com)' // Replace with your actual app name and contact email
            }
        });

        if (!response.ok) {
            console.error(`Nominatim reverse geocode failed with status: ${response.status}`);
            return res.status(response.status).json({ success: false, message: `Geocoding service error: ${response.statusText}` });
        }

        const data = await response.json();
        res.json({ success: true, data: data });

    } catch (error) {
        console.error('Error proxying Nominatim reverse geocode request:', error);
        res.status(500).json({ success: false, message: 'Server error while reverse geocoding.' });
    }
});


// server.js (Add these new routes to your server.js file)

// ... (other imports, e.g., const db = require('./database'); const isAuthenticated = require('./middleware/auth');) ...

// NEW API: Get Business Supply Names with Pending Request Counts
app.get('/api/business-supply-pending-counts', isAuthenticated, async (req, res) => {
    try {
        // This query joins tblBusinessSupply, tblBusinessSupply_Details, and tblRequest
        // to count pending requests (Accepted = FALSE) for each BusinessSupplyName.
        // It's crucial that BusinessSupplyName in tblBusinessSupply is unique for this grouping.
        const query = `
            SELECT
                BS.BusinessSupplyName,
                COUNT(CASE WHEN TR.Accepted = FALSE THEN TR.RequestID ELSE NULL END) AS PendingRequestCount
            FROM tblBusinessSupply AS BS
            LEFT JOIN tblBusinessSupply_Details AS BSD ON BS.BusinessSupplyName = BSD.BusinessSupplyName
            LEFT JOIN tblRequest AS TR ON BSD.SupplyCategory = TR.SupplyCategory
            GROUP BY BS.BusinessSupplyName
            ORDER BY BS.BusinessSupplyName ASC;
        `;
        const [rows] = await db.query(query);
        res.json({ success: true, data: rows });
    } catch (err) {
        console.error('❌ DB error fetching business supply pending counts:', err);
        return res.status(500).json({ success: false, message: 'Database error fetching counts.' });
    }
});

// NEW API: Get Requests by Business Supply Name (will then be grouped by SupplyCategory on frontend)
app.get('/api/requests-by-business-supply-name', isAuthenticated, async (req, res) => {
    const { businessSupplyName } = req.query;

    if (!businessSupplyName) {
        return res.status(400).json({ success: false, message: 'Business Supply Name is required.' });
    }

    try {
        // Select all relevant columns from tblRequest that match the BusinessSupplyName
        // by joining through tblBusinessSupply_Details.
        const query = `
            SELECT
                TR.RequestID, TR.SupplyCategory, TR.JobDescription, TR.Location, TR.DateTime, TR.Accepted, TR.userSentFrom, TR.userAccepted
            FROM tblRequest AS TR
            JOIN tblBusinessSupply_Details AS BSD ON TR.SupplyCategory = BSD.SupplyCategory
            JOIN tblBusinessSupply AS BS ON BSD.BusinessSupplyName = BS.BusinessSupplyName
            WHERE BS.BusinessSupplyName = ?
            ORDER BY TR.SupplyCategory ASC, TR.DateTime DESC;
        `;
        const [rows] = await db.query(query, [businessSupplyName]);
        res.json({ success: true, data: rows });
    } catch (err) {
        console.error('❌ DB error fetching requests by business supply name:', err);
        return res.status(500).json({ success: false, message: 'Database error fetching requests.' });
    }
});

// server.js (Add these new routes to your server.js file)

// ... (other imports, e.g., const db = require('./database'); const isAuthenticated = require('./middleware/auth');) ...

// Helper function to get the current date and date two weeks from now
function getTwoWeeksFromNow() {
    const now = new Date();
    const twoWeeksLater = new Date();
    twoWeeksLater.setDate(now.getDate() + 14); // Add 14 days
    // Format to 'YYYY-MM-DD HH:MM:SS' for MySQL DATETIME comparison
    return twoWeeksLater.toISOString().slice(0, 19).replace('T', ' ');
}

// NEW API: Get Pending Requests relevant to the logged-in user (e.g., for their categories)
// This logic assumes a business user viewing notifications. You might need to refine this
// based on how your users (businesses) are associated with SupplyCategories.
// For now, it fetches ALL pending requests as a placeholder, or you can tailor it.



// NEW API: Get Accepted Requests by the logged-in user (Tender Allocated)
app.get('/api/user-accepted-requests', isAuthenticated, async (req, res) => {
    const loggedInUsername = req.session.username;

    if (!loggedInUsername) {
        return res.status(401).json({ success: false, message: 'User not logged in.' });
    }

    try {
        const acceptedRequestsQuery = `
            SELECT RequestID, SupplyCategory, JobDescription, Location, DateTime, userSentFrom, userAccepted
            FROM tblRequest
            WHERE Accepted = TRUE AND userAccepted = ?
            ORDER BY DateTime DESC;
        `;
        const [acceptedRequests] = await db.query(acceptedRequestsQuery, [loggedInUsername]);
        res.json({ success: true, data: acceptedRequests });
    } catch (err) {
        console.error('❌ DB error fetching user accepted requests:', err);
        return res.status(500).json({ success: false, message: 'Database error fetching accepted requests.' });
    }
});


// NEW API: Get Upcoming Events (next two weeks)
app.get('/api/upcoming-events', isAuthenticated, async (req, res) => {
    try {
        const twoWeeksFromNow = getTwoWeeksFromNow();
        const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

        const upcomingEventsQuery = `
            SELECT
                EventPerformerID, EventPerformerName, EventPerformerImageURL, AdCategory,
                Address, Email, PhoneNumber, OpenFrom, OpenTill, EventPerformerDate, bookable, users
            FROM tblEvent_Performers
            WHERE EventPerformerDate >= ? AND EventPerformerDate <= ?
            ORDER BY EventPerformerDate ASC, OpenFrom ASC;
        `;
        const [upcomingEvents] = await db.query(upcomingEventsQuery, [now, twoWeeksFromNow]);
        res.json({ success: true, data: upcomingEvents });
    } catch (err) {
        console.error('❌ DB error fetching upcoming events:', err);
        return res.status(500).json({ success: false, message: 'Database error fetching upcoming events.' });
    }
});


app.post('/api/submit-userspecific-request', isAuthenticated, upload.none(), async (req, res) => {
    const {
        supplyCategory,
        jobDescription,
        location,
        dateTime,
        userSentFrom, // This is expected from the frontend
        userSentTo    // <--- THIS IS THE NEW KEY FIELD FOR TARGETING
    } = req.body;

    // Validate required fields. userSentTo is now critical for this type of request.
    if (!supplyCategory || !jobDescription || !location || !dateTime || !userSentFrom || !userSentTo) {
        return res.status(400).json({ success: false, message: 'All request details, including recipient, are required.' });
    }

    const formattedDateTime = dateTime.replace('T', ' ') + ':00';

    const insertRequestQuery = `
        INSERT INTO tblRequest (
            SupplyCategory, JobDescription, Location, DateTime, userSentFrom, userSentTo
        ) VALUES (?, ?, ?, ?, ?, ?)
    `;

    const values = [
        supplyCategory,
        jobDescription,
        location,
        formattedDateTime,
        userSentFrom,
        userSentTo
    ];

    try {
        const [result] = await db.query(insertRequestQuery, values);
        res.status(201).json({ success: true, message: 'Targeted request submitted successfully!', requestId: result.insertId });
    } catch (error) {
        console.error('Error during user-specific request submission:', error);
        console.error('MySQL Error Code:', error.code);
        console.error('MySQL Error Message:', error.sqlMessage);
        console.error('SQL Query:', error.sql);

        if (error.code && error.sqlMessage) {
            return res.status(500).json({ success: false, message: `Database error: ${error.sqlMessage}` });
        }
        res.status(500).json({ success: false, message: 'An unexpected server error occurred during user-specific request submission. Please check server console for details.' });
    }
});

// server.js - ENSURE THESE DEBUG LOGS ARE PRESENT AND ACTIVE
app.get('/api/user-pending-requests', isAuthenticated, async (req, res) => {
    const loggedInUsername = req.session.username;

    console.log(`\n--- DEBUGGING /api/user-pending-requests Call ---`);
    console.log(`[DEBUG-PENDING] Server received call for user-pending-requests.`);
    console.log(`[DEBUG-PENDING] Session reports logged-in user as: "${loggedInUsername}"`);

    if (!loggedInUsername) {
        console.warn('[DEBUG-PENDING] No loggedInUsername found in session. Sending 401.');
        return res.status(401).json({ success: false, message: 'User not logged in.' });
    }

    try {
        const pendingRequestsQuery = `
            SELECT RequestID, SupplyCategory, JobDescription, Location, DateTime, userSentFrom, userSentTo
            FROM tblRequest
            WHERE Accepted = FALSE AND userSentTo = ?
            ORDER BY DateTime DESC;
        `;
        const queryParameter = [loggedInUsername];

        console.log(`[DEBUG-PENDING] SQL Query prepared: "${pendingRequestsQuery}"`);
        console.log(`[DEBUG-PENDING] Parameter for query (userSentTo): "${queryParameter[0]}"`);

        const [pendingRequests] = await db.query(pendingRequestsQuery, queryParameter);

        console.log(`[DEBUG-PENDING] Database returned ${pendingRequests.length} rows.`);
        if (pendingRequests.length > 0) {
            console.log(`[DEBUG-PENDING] First returned row: RequestID=${pendingRequests[0].RequestID}, userSentTo=${pendingRequests[0].userSentTo}, userSentFrom=${pendingRequests[0].userSentFrom}`);
        } else {
            console.log(`[DEBUG-PENDING] No specific pending requests found for "${loggedInUsername}".`);
        }
        console.log(`--- END DEBUGGING /api/user-pending-requests Call ---\n`);

        res.json({ success: true, data: pendingRequests });
    } catch (err) {
        console.error('❌ [ERROR] DB error fetching user pending requests:', err);
        console.error('MySQL Error Code:', err.code);
        console.error('MySQL Error Message:', err.sqlMessage);
        console.error('SQL Query that failed:', err.sql);
        return res.status(500).json({ success: false, message: 'Database error fetching pending requests.' });
    }
});
// NEW API: Get Requests SENT BY the logged-in user
app.get('/api/user-sent-requests', isAuthenticated, async (req, res) => {
    const loggedInUsername = req.session.username;

    if (!loggedInUsername) {
        return res.status(401).json({ success: false, message: 'User not logged in.' });
    }

    try {
        const sentRequestsQuery = `
            SELECT RequestID, SupplyCategory, JobDescription, Location, DateTime, Accepted, userSentFrom, userSentTo, userAccepted
            FROM tblRequest
            WHERE userSentFrom = ?
            ORDER BY DateTime DESC;
        `;
        const [sentRequests] = await db.query(sentRequestsQuery, [loggedInUsername]);
        res.json({ success: true, data: sentRequests });
    } catch (err) {
        console.error('❌ DB error fetching user sent requests:', err);
        return res.status(500).json({ success: false, message: 'Database error fetching sent requests.' });
    }
});

// ... (rest of your server.js, including other routes and fallback error handler) ...

// --- Fallback Error Handling Middleware (Place this at the very end, just before app.listen) ---
// This ensures any unhandled errors in other routes return JSON instead of HTML
app.use((err, req, res, next) => {
    console.error('🚨 Unhandled Server Error:', err.stack || err);
    if (res.headersSent) {
        return next(err); // If headers already sent, defer to default Express error handler
    }
    // For API requests, always respond with JSON
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || 'An unexpected server error occurred.',
        // In development, you might send more error details:
        // error: process.env.NODE_ENV === 'development' ? err : {}
    });
});


// --- Start Server ---
app.listen(PORT, () => {
    console.log(`🔥 Server running at http://localhost:${PORT}`);
    console.log('Ensure your MySQL database "mfocandb" is running and tables are created.');
});