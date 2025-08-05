// js/script.js

// js/script.js

// Function to handle cookie acceptance
function acceptCookies() {
    localStorage.setItem('cookieAccepted', 'true');
    const cookieNotice = document.getElementById('cookie-notice');
    if (cookieNotice) {
        cookieNotice.style.display = 'none';
    }
}

/**
 * Renders the overall page layout including header, given content, and footer.
 * This helps keep the header/footer consistent across different dynamic pages.
 * @param {string} contentHtml - The HTML content to be injected into the main body area.
 */
function renderPageLayout(contentHtml) {
    const bodycontentDiv = document.getElementById("bodycontent");
    bodycontentDiv.innerHTML = `
        <div id="cookie-notice" style="background: #222; color: white; padding: 10px; text-align: center; display: none;">
            This device uses cookies to improve your experience. <button onclick="acceptCookies()" style="margin-left: 10px;">Got it</button>
        </div>

        <header style="width:100%; display: flex; justify-content: space-between; align-items: center; padding: 0 15px;" id="main-app-header">
            <a onclick="showNewNotifications()" style="font-size: 25px; cursor: pointer;"><i class='bx bxs-bell'></i></a>
            <center>
                <a href="#"><img src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
                <strong><p style="color: black">System Integrations</p></strong>
            </center>
            <div id="auth-status">
                </div>
        </header>

        ${contentHtml}

        <section class="end" style="width: 100%">
            <div class="last-text">
                <p>&copy;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
            </div>
            <div class="top">
                <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
            </div>
        </section>
    `;

    const cookieNotice = document.getElementById('cookie-notice');
    if (cookieNotice) {
        if (!localStorage.getItem('cookieAccepted')) {
            cookieNotice.style.display = 'block';
        }
    }
}

/**
 * Updates the authentication status display in the header.
 * @param {object} sessionData - Object containing loggedIn, username, isAdmin.
 */
function updateAuthStatus(sessionData) {
    const authStatusDiv = document.getElementById('auth-status');
    if (!authStatusDiv) {
        console.warn("auth-status div not found.");
        return;
    }

    if (sessionData.loggedIn) {
        authStatusDiv.innerHTML = `
            <span style="color: black; margin-right: 10px;">Welcome, ${sessionData.username}!</span>
            <button id="register-business-btn" class="menu-button1" style="font-size:16px; width:auto; margin-left: 10px;">Register Business</button>
            <button id="logout-btn" class="menu-button1" style="font-size:16px; width:auto; margin-left: 10px;">Logout</button>
        `;

        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async () => {
                try {
                    const logoutResponse = await fetch('/logout', { method: 'POST', credentials: 'include' });
                    if (logoutResponse.ok) {
                        window.location.reload();
                    } else {
                        const errorData = await logoutResponse.json();
                        alert('Logout failed: ' + (errorData.message || 'Unknown error'));
                    }
                } catch (err) {
                    console.error('Logout error:', err);
                    alert('An error occurred during logout.');
                }
            });
        }

        const registerBusinessBtn = document.getElementById('register-business-btn');
        if (registerBusinessBtn) {
            registerBusinessBtn.addEventListener('click', showRegisterBusinessPage);
        }

    } else {
        authStatusDiv.innerHTML = `<button id="login-btn" class="menu-button1" style="font-size:20px; width:auto;">Login / Sign Up</button>`;
        const loginBtn = document.getElementById('login-btn');
        if (loginBtn) {
            loginBtn.addEventListener('click', showSignInPage);
        }
    }
}


// Function to show the default main page content
function mainPageContent() {
    console.log("Rendering Main Page Content...");
    const contentHtml = `
        <section class="menu-body" style="padding-bottom: 30px; width: 100%;">
            <center>
                <div class="menu-content">
                    <a id="business-supply" onclick="businessSupply()">
                       <div class="row">
                            <img src="bus.png">
                            <div class="layer">
                                <h5 style="color: black;">BUSINESS SUPPLY</h5>
                            </div>
                       </div>
                    </a>
                    <a onclick="businessAd()">
                       <div class="row">
                            <img src="ad.jpg">
                            <div class="layer"></div>
                       </div>
                    </a>
                    <a onclick="requestPage()">
                       <div class="row">
                            <img src="SERV.jpeg">
                            <div class="layer">
                                <h5 style="color: black;">SERVICE REQUEST</h5>
                            </div>
                       </div>
                    </a>
                    <a onclick="showServices()">
                       <div class="row">
                            <img src="tender.jpeg">
                            <div class="layer">
                                <h5 style="color: black;">TENDER</h5>
                            </div>
                       </div>
                    </a>
                </div>
            </center>
        </section>
    `;
    renderPageLayout(contentHtml);
}

// Function to show the Sign In page
function showSignInPage() {
    console.log("Rendering Sign In page...");
    const contentHtml = `
        <div class="sign" style="min-height: 80vh; display: flex; align-items: center; justify-content: center;">
            <center>
                <form id="loginForm" action="/login" method="POST" class="sign-form" style="padding: 30px; background: rgba(0,0,0,0.7); border-radius: 10px; color: white;">
                    <h2>Sign In</h2>
                    <input type="text" class="enter-form" placeholder="Username" name="username" required><br><br>
                    <input type="password" class="enter-form" placeholder="Password" name="password" required><br><br>
                    <button class="btn" type="submit">Sign In</button><br>
                    <p id="loginMessage" style="color: red; margin-top: 10px;"></p>
                    <p style="margin-top: 15px;">Don't have an account? <a href="#" id="show-signup-form" style="color: blue; cursor: pointer;">Sign Up</a></p>
                </form>
            </center>
        </div>
    `;
    renderPageLayout(contentHtml);

    const loginForm = document.getElementById('loginForm');
    const loginMessageDisplay = document.getElementById('loginMessage');

    if (loginForm) {
        loginForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            loginMessageDisplay.textContent = '';
            loginMessageDisplay.style.color = 'red';

            const username = loginForm.username.value;
            const password = loginForm.password.value;

            try {
                const response = await fetch('/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    credentials: 'include',
                    body: JSON.stringify({ username, password })
                });

                const result = await response.json();

                if (response.ok) {
                    loginMessageDisplay.style.color = 'green';
                    loginMessageDisplay.textContent = result.message || 'Login successful! Redirecting...';
                    window.location.reload();
                } else {
                    loginMessageDisplay.textContent = result.message || 'Login failed. Please try again.';
                }
            } catch (error) {
                console.error('Error during login:', error);
                loginMessageDisplay.textContent = 'An unexpected error occurred. Please try again.';
            }
        });
    }

    const showSignupFormLink = document.getElementById('show-signup-form');
    if (showSignupFormLink) {
        showSignupFormLink.addEventListener('click', (event) => {
            event.preventDefault();
            showSignUpPage();
        });
    }
}

// Function to show the Sign Up page
function showSignUpPage() {
    console.log("Rendering Sign Up page...");
    const contentHtml = `
        <div class="sign" style="min-height: 80vh; display: flex; align-items: center; justify-content: center;">
            <center>
                <form id="signupForm" action="/signup" method="POST" class="sign-form" style="padding: 30px; background: rgba(0,0,0,0.7); border-radius: 10px; color: white;">
                    <h2>Sign Up</h2>
                    <input type="text" class="enter-form" placeholder="Username" name="username" required><br><br>
                    <input type="password" class="enter-form" placeholder="Password" name="password" required><br><br>
                    <input type="password" class="enter-form" placeholder="Confirm Password" name="confirmPassword" required><br><br>
                    <button class="btn" type="submit">Sign Up</button><br>
                    <p id="signupMessage" style="color: red; margin-top: 10px;"></p>
                    <p style="margin-top: 15px;">Already have an account? <a href="#" id="show-login-form" style="color: blue; cursor: pointer;">Sign In</a></p>
                </form>
            </center>
        </div>
    `;
    renderPageLayout(contentHtml);

    const signupForm = document.getElementById('signupForm');
    const signupMessageDisplay = document.getElementById('signupMessage');

    if (signupForm) {
        signupForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            signupMessageDisplay.textContent = '';
            signupMessageDisplay.style.color = 'red';

            const username = signupForm.username.value;
            const password = signupForm.password.value;
            const confirmPassword = signupForm.confirmPassword.value;

            try {
                const response = await fetch('/signup', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    credentials: 'include',
                    body: JSON.stringify({ username, password, confirmPassword })
                });

                const result = await response.json();

                if (response.ok) {
                    signupMessageDisplay.style.color = 'green';
                    signupMessageDisplay.textContent = result.message || 'Sign up successful! Redirecting...';
                    window.location.reload();
                } else {
                    signupMessageDisplay.textContent = result.message || 'Sign up failed. Please try again.';
                }
            } catch (error) {
                console.error('Error during sign up:', error);
                signupMessageDisplay.textContent = 'An unexpected error occurred. Please try again.';
            }
        });
    }

    const showLoginFormLink = document.getElementById('show-login-form');
    if (showLoginFormLink) {
        showLoginFormLink.addEventListener('click', (event) => {
            event.preventDefault();
            showSignInPage();
        });
    }
}

function showAdminPage() {
    console.log("Rendering Admin page...");
    const contentHtml = `
        <section style="background: linear-gradient(rgb(214, 22, 22), #ff3c00ad); min-height: 80vh; padding-bottom: 50px;">
            <a class="menu-button" style="width:auto" onclick="window.location.reload()">Back to Main</a>
            <center><h1 style="font-size: 50px;">ADMIN PANEL</h1></center>

            <section class="admin-forms-section" style="padding: 20px; color: white;">
                <center>

                    <!-- === BUSINESS SUPPLY SECTION === -->
                    <h2>Manage Business Supply</h2>

                    <div style="background: rgba(0,0,0,0.5); padding: 30px; border-radius: 10px; max-width: 600px;">
                        <h3>Add New Business Supply</h3>
                        <form id="addBusinessSupplyForm">
                            <label>Business Supply Name:</label>
                            <input type="text" id="newBusinessSupplyName" class="enter-form" required><br><br>
                            <button type="submit" class="btn">Add Supply Name</button>
                            <p id="addSupplyMessage"></p>
                        </form>
                    </div><br>

                    <div style="background: rgba(0,0,0,0.5); padding: 30px; border-radius: 10px; max-width: 600px;">
                        <h3>Add Business Supply Details</h3>
                        <form id="addSupplyDetailsForm">
                            <label>Supply Category:</label>
                            <input type="text" id="detailSupplyCategory" class="enter-form" required><br><br>

                            <label>Supply Name:</label>
                            <select id="detailBusinessSupplyName" class="enter-form" required>
                                <option value="">Loading...</option>
                            </select><br><br>

                            <button type="submit" class="btn">Add Supply Detail</button>
                            <p id="addDetailsMessage"></p>
                        </form>
                    </div><br>

                    <!-- === BUSINESS AD SECTION === -->
                    <h2>Manage Business Advertisement</h2>

                    <div style="background: rgba(0,0,0,0.5); padding: 30px; border-radius: 10px; max-width: 600px;">
                        <h3>Add New Business Ad</h3>
                        <form id="addBusinessAdForm">
                            <label>Ad Name:</label>
                            <input type="text" id="newBusinessAdName" class="enter-form" required><br><br>
                            <button type="submit" class="btn">Add Business Ad</button>
                            <p id="addAdMessage"></p>
                        </form>
                    </div><br>

                    <div style="background: rgba(0,0,0,0.5); padding: 30px; border-radius: 10px; max-width: 600px;">
                        <h3>Add Business Ad Details</h3>
                        <form id="addBusinessAdDetailsForm">
                            <label>Ad Category:</label>
                            <input type="text" id="adCategory" class="enter-form" required><br><br>

                            <label>Ad Name:</label>
                            <select id="adParentName" class="enter-form" required>
                                <option value="">Loading...</option>
                            </select><br><br>

                            <button type="submit" class="btn">Add Ad Detail</button>
                            <p id="addAdDetailsMessage"></p>
                        </form>
                    </div>

                </center>
            </section>
        </section>
    `;
    renderPageLayout(contentHtml);

    // === Load Dropdowns ===
    async function loadBusinessSupplyNames() {
        const select = document.getElementById('detailBusinessSupplyName');
        select.innerHTML = '<option value="">Loading...</option>';
        try {
            const res = await fetch('/api/business-supply-names');
            const { success, data } = await res.json();
            if (success) {
                select.innerHTML = '<option value="">-- Select --</option>';
                data.forEach(name => {
                    const opt = document.createElement('option');
                    opt.value = name;
                    opt.textContent = name;
                    select.appendChild(opt);
                });
            }
        } catch (err) {
            console.error('Failed to load supply names', err);
            select.innerHTML = '<option value="">Error loading</option>';
        }
    }

    async function loadBusinessAdNames() {
        const select = document.getElementById('adParentName');
        select.innerHTML = '<option value="">Loading...</option>';
        try {
            const res = await fetch('/api/business-ad-names');
            const { success, data } = await res.json();
            if (success) {
                select.innerHTML = '<option value="">-- Select --</option>';
                data.forEach(name => {
                    const opt = document.createElement('option');
                    opt.value = name;
                    opt.textContent = name;
                    select.appendChild(opt);
                });
            }
        } catch (err) {
            console.error('Failed to load ad names', err);
            select.innerHTML = '<option value="">Error loading</option>';
        }
    }

    loadBusinessSupplyNames();
    loadBusinessAdNames();

    // === SUBMIT: Add Business Supply ===
    document.getElementById('addBusinessSupplyForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('newBusinessSupplyName').value;
        const msg = document.getElementById('addSupplyMessage');
        msg.textContent = '';
        try {
            const res = await fetch('/api/admin/business-supply', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ businessSupplyName: name })
            });
            const result = await res.json();
            msg.style.color = res.ok ? 'green' : 'red';
            msg.textContent = result.message;
            if (res.ok) {
                document.getElementById('newBusinessSupplyName').value = '';
                loadBusinessSupplyNames();
            }
        } catch (err) {
            msg.textContent = 'Error occurred.';
        }
    });

    // === SUBMIT: Add Supply Details ===
    document.getElementById('addSupplyDetailsForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const category = document.getElementById('detailSupplyCategory').value;
        const name = document.getElementById('detailBusinessSupplyName').value;
        const msg = document.getElementById('addDetailsMessage');
        msg.textContent = '';
        try {
            const res = await fetch('/api/admin/business-supply-details', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ supplyCategory: category, businessSupplyName: name })
            });
            const result = await res.json();
            msg.style.color = res.ok ? 'green' : 'red';
            msg.textContent = result.message;
            if (res.ok) {
                document.getElementById('detailSupplyCategory').value = '';
                document.getElementById('detailBusinessSupplyName').value = '';
            }
        } catch (err) {
            msg.textContent = 'Error occurred.';
        }
    });

    // === SUBMIT: Add Business Ad ===
    document.getElementById('addBusinessAdForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('newBusinessAdName').value;
        const msg = document.getElementById('addAdMessage');
        msg.textContent = '';
        try {
            const res = await fetch('/api/admin/business-ad', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ businessAdName: name })
            });
            const result = await res.json();
            msg.style.color = res.ok ? 'green' : 'red';
            msg.textContent = result.message;
            if (res.ok) {
                document.getElementById('newBusinessAdName').value = '';
                loadBusinessAdNames();
            }
        } catch (err) {
            msg.textContent = 'Error occurred.';
        }
    });

    // === SUBMIT: Add Business Ad Details ===
    document.getElementById('addBusinessAdDetailsForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const category = document.getElementById('adCategory').value;
        const name = document.getElementById('adParentName').value;
        const msg = document.getElementById('addAdDetailsMessage');
        msg.textContent = '';
        try {
            const res = await fetch('/api/admin/business-ad-details', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ adCategory: category, businessAdName: name })
            });
            const result = await res.json();
            msg.style.color = res.ok ? 'green' : 'red';
            msg.textContent = result.message;
            if (res.ok) {
                document.getElementById('adCategory').value = '';
                document.getElementById('adParentName').value = '';
            }
        } catch (err) {
            msg.textContent = 'Error occurred.';
        }
    });
}

// Function to dynamically generate buttons from tblBusinessSupply
async function businessSupply() {
    const businessSupplyPageContent = `
        <section style="background: linear-gradient(white, #ff3c00ad); padding: 20px;">
            <header style="width:100%" id="business-supply-page-header">
                <a class="menu-button" style="width:auto" onclick="window.location.reload()">Back</a>
                <center>
                    <strong><p style="color: black">Business Supply Categories</p></strong>
                </center>
            </header>

            <section class="business-menu" style="min-height: 50vh;">
                <center>
                    <form action="#" method="get">
                        <div id="business-supply-names-container">
                            <p>Loading business supply names...</p>
                        </div>
                    </form>
                </center>
            </section>
        </section>
    `;

    const bodyContentContainer = document.getElementById("bodycontent");
    if (!bodyContentContainer) {
        console.error("Error: #bodycontent not found! Cannot render business supply page.");
        return;
    }

    renderPageLayout(businessSupplyPageContent);

    const businessSupplyNamesContainer = document.getElementById('business-supply-names-container');
    if (!businessSupplyNamesContainer) {
        console.error("Error: #business-supply-names-container not found after rendering business supply content!");
        return;
    }

    try {
        const response = await fetch('/api/business-supply-names', { credentials: 'include' });
        const data = await response.json();

        if (data.success && data.data && data.data.length > 0) {
            businessSupplyNamesContainer.innerHTML = '';

            data.data.forEach(name => {
                const button = document.createElement('button');
                button.className = 'menu-button';
                button.textContent = name;
                button.onclick = () => {
                    showSupplyCategoryPage(name);
                };
                businessSupplyNamesContainer.appendChild(button);
                businessSupplyNamesContainer.appendChild(document.createElement('br'));
                businessSupplyNamesContainer.appendChild(document.createElement('br'));
            });

        } else if (data.data && data.data.length === 0) {
            businessSupplyNamesContainer.innerHTML = '<p>No business supply names found.</p>';
        } else {
            businessSupplyNamesContainer.innerHTML = '<p style="color:red;">Failed to load business supply names.</p>';
            console.error('API response error:', data.message);
        }
    } catch (error) {
        console.error('Error fetching business supply names:', error);
        businessSupplyNamesContainer.innerHTML = '<p style="color:red;">Error loading business supply names. Please check server logs.</p>';
    }

    let currentSessionData = { loggedIn: false, isAdmin: false, username: null };
    try {
        const response = await fetch('/session-data', { credentials: 'include' });
        currentSessionData = await response.json();
    } catch (error) {
        console.error('Error re-fetching session data for updateAuthStatus in businessSupply:', error);
    }
    updateAuthStatus(currentSessionData);

    // Remove the logout button if present on this specific page
    if (currentSessionData.loggedIn) {
        const authStatusDiv = document.getElementById('auth-status');
        if (authStatusDiv) {
            const logoutBtn = document.getElementById('logout-btn');
            if (logoutBtn) {
                logoutBtn.remove();
            }
        }
    }
}


// Function to show supply categories for a specific business supply name
// MODIFIED FUNCTION: showSupplyCategoryPage
// Now calls showBusinessesByCategoryPage when a category button is clicked
async function showSupplyCategoryPage(businessSupplyName) {
    const pageTitle = `${businessSupplyName} Categories`;

    const supplyCategoryPageContent = `
        <section style="background: linear-gradient(white, #ff3c00ad); padding: 20px;">
            <header style="width:100%" id="category-page-header">
                <a class="menu-button" style="width:auto" onclick="businessSupply()">Back</a>
                <center>
                    <strong><p style="color: black">${pageTitle}</p></strong>
                </center>
            </header>

            <section class="business-menu" style="min-height: 50vh;">
                <center>
                    <form action="#" method="get">
                        <div id="dynamic-category-buttons-container">
                            <p>Loading categories for ${businessSupplyName}...</p>
                        </div>
                    </form>
                </center>
            </section>
        </section>
    `;

    const bodyContentContainer = document.getElementById("bodycontent");
    if (!bodyContentContainer) {
        console.error("Error: #bodycontent not found! Cannot render supply category page.");
        return;
    }

    renderPageLayout(supplyCategoryPageContent);

    const dynamicCategoryButtonsContainer = document.getElementById('dynamic-category-buttons-container');
    if (!dynamicCategoryButtonsContainer) {
        console.error("Error: #dynamic-category-buttons-container not found after rendering content for supply categories!");
        return;
    }

    try {
        const response = await fetch(`/api/supply-categories?businessSupplyName=${encodeURIComponent(businessSupplyName)}`, { credentials: 'include' });
        const data = await response.json();

        if (data.success && data.data && data.data.length > 0) {
            dynamicCategoryButtonsContainer.innerHTML = '';

            data.data.forEach(category => {
                const button = document.createElement('button');
                button.className = 'menu-button';
                button.textContent = category;
                // MODIFIED: Now calls showBusinessesByCategoryPage
                button.onclick = () => {
                    showBusinessesByCategoryPage(category);
                };
                dynamicCategoryButtonsContainer.appendChild(button);
                dynamicCategoryButtonsContainer.appendChild(document.createElement('br'));
                dynamicCategoryButtonsContainer.appendChild(document.createElement('br'));
            });

        } else if (data.data && data.data.length === 0) {
            dynamicCategoryButtonsContainer.innerHTML = `<p>No categories found for "${businessSupplyName}".</p>`;
        } else {
            dynamicCategoryButtonsContainer.innerHTML = '<p style="color:red;">Failed to load categories.</p>';
            console.error('API response error:', data.message);
        }
    } catch (error) {
        console.error('Error fetching supply categories:', error);
        dynamicCategoryButtonsContainer.innerHTML = '<p style="color:red;">Error loading categories. Please check server logs.</p>';
    }

    let currentSessionData = { loggedIn: false, isAdmin: false, username: null };
    try {
        const response = await fetch('/session-data', { credentials: 'include' });
        currentSessionData = await response.json();
    } catch (error) {
        console.error('Error re-fetching session data for updateAuthStatus in showSupplyCategoryPage:', error);
    }
    updateAuthStatus(currentSessionData);

    // Remove the logout button if present on this specific page
    if (currentSessionData.loggedIn) {
        const authStatusDiv = document.getElementById('auth-status');
        if (authStatusDiv) {
            const logoutBtn = document.getElementById('logout-btn');
            if (logoutBtn) {
                logoutBtn.remove();
            }
        }
    }
}


// NEW FUNCTION: showBusinessesByCategoryPage
async function showBusinessesByCategoryPage(categoryName) {
    const pageTitle = `Businesses in ${categoryName}`;

    const businessesPageContent = `
        <section style="background: linear-gradient(white, #ff3c00ad); padding: 20px;">
            <header style="width:100%" id="businesses-page-header">
                <a class="menu-button" style="width:auto" onclick="businessSupply()">Back to Categories</a>
                <center>
                    <strong><p style="color: black">${pageTitle}</p></strong>
                </center>
            </header>

            <section class="business-menu" style="min-height: 50vh;">
                <center>
                    <div id="dynamic-businesses-container">
                        <p>Loading businesses for ${categoryName}...</p>
                    </div>
                </center>
            </section>
        </section>
    `;

    renderPageLayout(businessesPageContent);

    const dynamicBusinessesContainer = document.getElementById('dynamic-businesses-container');
    if (!dynamicBusinessesContainer) {
        console.error("Error: #dynamic-businesses-container not found!");
        return;
    }

    try {
        const response = await fetch(`/api/businesses-by-category?category=${encodeURIComponent(categoryName)}`, { credentials: 'include' });
        const data = await response.json();

        if (data.success && data.data && data.data.length > 0) {
            dynamicBusinessesContainer.innerHTML = ''; // Clear loading message

            data.data.forEach(business => {
                const businessDiv = document.createElement('div');
                businessDiv.className = 'menu-item'; // You might want to style this class
                businessDiv.style = `
                    background: rgba(0,0,0,0.7);
                    color: white;
                    padding: 15px;
                    margin-bottom: 15px;
                    border-radius: 8px;
                    max-width: 400px;
                    text-align: left;
                    display: flex;
                    align-items: center;
                    cursor: pointer;
                `;

                // Display business image (if available)
                const imageUrl = business.BusinessImageURL ? business.BusinessImageURL : 'placeholder.png'; // Use a default image if none
                businessDiv.innerHTML = `
                    <img src="${imageUrl}" alt="${business.BusinessName}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 5px; margin-right: 15px;">
                    <div>
                        <h4 style="margin: 0; color: white;">${business.BusinessName}</h4>
                        <p style="margin: 5px 0 0; font-size: 0.9em; color: ${business.isOpen ? 'lightgreen' : 'red'};">
                            Status: ${business.statusMessage}
                        </p>
                        <p style="margin: 0; font-size: 0.8em; color: #ccc;">${business.Address || 'No address'}</p>
                    </div>
                `;

                // Attach click listener to show individual business details
                businessDiv.onclick = () => {
                    showBusinessDetails(business); // Pass the entire business object
                };

                dynamicBusinessesContainer.appendChild(businessDiv);
            });

        } else if (data.data && data.data.length === 0) {
            dynamicBusinessesContainer.innerHTML = `<p>No businesses found for "${categoryName}".</p>`;
        } else {
            dynamicBusinessesContainer.innerHTML = '<p style="color:red;">Failed to load businesses for this category.</p>';
            console.error('API response error:', data.message);
        }
    } catch (error) {
        console.error(`Error fetching businesses for category ${categoryName}:`, error);
        dynamicBusinessesContainer.innerHTML = '<p style="color:red;">Error loading businesses. Please check server logs.</p>';
    }

    // Standard session check and header update
    let currentSessionData = { loggedIn: false, isAdmin: false, username: null };
    try {
        const response = await fetch('/session-data', { credentials: 'include' });
        currentSessionData = await response.json();
    } catch (error) {
        console.error('Error re-fetching session data for updateAuthStatus in showBusinessesByCategoryPage:', error);
    }
    updateAuthStatus(currentSessionData);

    if (currentSessionData.loggedIn) {
        const authStatusDiv = document.getElementById('auth-status');
        if (authStatusDiv) {
            const logoutBtn = document.getElementById('logout-btn');
            if (logoutBtn) {
                logoutBtn.remove();
            }
        }
    }
}


// NEW FUNCTION: showBusinessDetails (using your provided template)
// MODIFIED FUNCTION: showBusinessDetails (make it async)
// script.js (Modify this existing function)

async function showBusinessDetails(businessData) {
    const isBusinessOpen = businessData.isOpen;
    const openCloseColor = isBusinessOpen ? 'lightgreen' : 'red';
    const contactClickAction = `showMessageModal('Contact ${businessData.BusinessName}', 'This will take you to the contact page for ${businessData.BusinessName}. You can reach them at ${businessData.Email} or ${businessData.PhoneNumber}.')`;
    const profileClickAction = `showMessageModal('Profile', 'This will take you to the Profile Page for ${businessData.BusinessName}.')`;

    // Format operating hours and days
    let operatingHoursText = "Hours not specified";
    if (businessData.OpenFromTime && businessData.OpenTillTime) {
        operatingHoursText = `Open: ${businessData.OpenFromTime.substring(0, 5)} - ${businessData.OpenTillTime.substring(0, 5)}`;
    }

    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const operatingDays = days.filter(day => businessData[day]);
    const operatingDaysText = operatingDays.length > 0 ? `Operates: ${operatingDays.join(', ')}` : "No operating days specified";

    document.getElementById("bodycontent").innerHTML = `
        <section style="background: linear-gradient(rgb(214, 22, 22), #ff3c00ad); min-height: 80vh;">
            <header style="width:100%" id="business-details-header">
                <a class="menu-button" style="width:auto" onclick="showBusinessesByCategoryPage('${encodeURIComponent(businessData.SupplyCategory)}')">Back</a>
                <center>
                    <h1 style="font-size: 50px;">${businessData.BusinessName}</h1>
                    <strong><p style="color: black;">${businessData.SupplyCategory}</p></strong>
                </center>
            </header>

            <section class="business-menu" style="padding: 20px;">
                <center>
                    <p style="color: ${openCloseColor}; font-weight: bold; margin-bottom: 15px;">Status: ${businessData.statusMessage}</p>
                    <p style="color: white; margin-bottom: 5px;">Address: ${businessData.Address || 'Not available'}</p>
                    <p style="color: white; margin-bottom: 5px;">Email: ${businessData.Email || 'Not available'}</p>
                    <p style="color: white; margin-bottom: 15px;">Phone: ${businessData.PhoneNumber || 'Not available'}</p>
                    <p style="color: white; margin-bottom: 5px;">${operatingHoursText}</p>
                    <p style="color: white; margin-bottom: 15px;">${operatingDaysText}</p>

                    <a onclick="${contactClickAction}" style="color: blue; cursor: pointer; margin-right: 10px;">Contact</a> |
                    <a onclick="${profileClickAction}" style="color: blue; cursor: pointer;">View Profile</a><br><br>

                    <img class="order-image" src="${businessData.BusinessImageURL || 'placeholder.png'}" alt="${businessData.BusinessName}" style="max-width: 100%; height: auto; border-radius: 8px;"><br><br>

                    <a class="menu-button1" id="requestOrderBtn">Request Order</a>
                    <a class="menu-button1">View Pricelist</a>

                    <!-- --- START: Embedded Request Form --- -->
                    <div id="embeddedRequestFormContainer" style="display: none; background: rgba(0,0,0,0.7); color: white; padding: 20px; border-radius: 10px; max-width: 500px; margin-top: 20px;">
                        <h4 style="color: white; text-align: center; margin-bottom: 15px;">Send Request to ${businessData.BusinessName}</h4>
                        <p id="embeddedRequestMessage" style="color: red; margin-bottom: 15px;"></p>

                        <form id="directRequestForm" onsubmit="event.preventDefault();">
                            <h4 style="width: 100%; text-align: left;">JOB DESCRIPTION</h4>
                            <textarea id="directJobDescription" name="jobDescription" class="enter-form" placeholder="e.g., Need 5 tons of cement delivered by 3 PM" rows="3" required></textarea><br><br>

                            <h4 style="width: 100%; text-align: left;">LOCATION</h4>
                            <input type="text" id="directLocation" name="location" class="enter-form" placeholder="e.g., Cape Town, SA" required><br><br>

                            <h4 style="width: 100%; text-align: left;">DATE AND TIME</h4>
                            <input type="datetime-local" name="dateTime" id="directDateTime" class="enter-form" style="background:white; color:black;" required><br><br>

                            <button type="submit" class="btn" id="submitDirectRequestBtn">SEND REQUEST</button>
                            <button type="button" class="btn" id="cancelDirectRequestBtn" style="background: #6c757d; margin-left: 10px;">CANCEL</button>
                        </form>
                    </div>
                    <!-- --- END: Embedded Request Form --- -->

                </center>
            </section>

            <section class="end">
                <div class="last-text">
                    <p>&copy;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
                </div>
                <div class="top">
                    <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
                </div>
            </section>
        </section>
    `;
    renderPageLayout(document.getElementById("bodycontent").innerHTML); // Correct way to render content

    // Get elements for the new embedded form
    const requestOrderBtn = document.getElementById('requestOrderBtn');
    const embeddedRequestFormContainer = document.getElementById('embeddedRequestFormContainer');
    const directRequestForm = document.getElementById('directRequestForm');
    const submitDirectRequestBtn = document.getElementById('submitDirectRequestBtn');
    const cancelDirectRequestBtn = document.getElementById('cancelDirectRequestBtn');
    const embeddedRequestMessage = document.getElementById('embeddedRequestMessage');

    let currentLoggedInUsername = null; // To store the logged-in user's name

    // Standard session check and header update
    let currentSessionData = { loggedIn: false, isAdmin: false, username: null };
    try {
        const response = await fetch('/session-data', { credentials: 'include' });
        currentSessionData = await response.json();
        updateAuthStatus(currentSessionData);
        if (currentSessionData.loggedIn) {
            currentLoggedInUsername = currentSessionData.username;
        } else {
            // If not logged in, perhaps disable the request button or show a message
            requestOrderBtn.style.display = 'none'; // Hide if not logged in
            // showMessageModal('Login Required', 'Please log in to send a request to this business.');
        }
    } catch (error) {
        console.error('Error re-fetching session data for updateAuthStatus in showBusinessDetails:', error);
        // Fallback or error message
    }

    // --- Event Listeners for the Embedded Request Form ---

    // Toggle visibility of the embedded form
    requestOrderBtn.addEventListener('click', () => {
        if (!currentLoggedInUsername) {
            showMessageModal('Login Required', 'You must be logged in to send a request.');
            return;
        }
        embeddedRequestFormContainer.style.display = embeddedRequestFormContainer.style.display === 'none' ? 'block' : 'none';
        embeddedRequestMessage.textContent = ''; // Clear previous messages
        directRequestForm.reset(); // Clear form fields
    });

    // Cancel button hides the form
    cancelDirectRequestBtn.addEventListener('click', () => {
        embeddedRequestFormContainer.style.display = 'none';
        embeddedRequestMessage.textContent = '';
        directRequestForm.reset();
    });

    // Submit handler for the direct request form
    submitDirectRequestBtn.addEventListener('click', async () => {
        embeddedRequestMessage.textContent = '';
        embeddedRequestMessage.style.color = 'red';

        const jobDescription = document.getElementById('directJobDescription').value.trim();
        const location = document.getElementById('directLocation').value.trim();
        const dateTime = document.getElementById('directDateTime').value.trim();

        if (!jobDescription || !location || !dateTime) {
            embeddedRequestMessage.textContent = 'Please fill in all fields.';
            return;
        }

        if (!currentLoggedInUsername) {
            embeddedRequestMessage.textContent = 'Error: Not logged in. Cannot send request.';
            return;
        }
        if (!businessData.BusinessUserName) {
            embeddedRequestMessage.textContent = 'Error: Business owner information not available.';
            console.error('BusinessUserName is missing for:', businessData);
            return;
        }

        const formData = new FormData();
        formData.append('supplyCategory', businessData.SupplyCategory);
        formData.append('jobDescription', jobDescription);
        formData.append('location', location);
        formData.append('dateTime', dateTime);
        formData.append('userSentFrom', currentLoggedInUsername);
        formData.append('userSentTo', businessData.BusinessUserName); // Target the specific business owner

        embeddedRequestMessage.textContent = 'Sending request...';
        embeddedRequestMessage.style.color = 'orange';

        try {
            const response = await fetch('/api/submit-userspecific-request', {
                method: 'POST',
                body: formData
            });
            const result = await response.json();

            if (response.ok) {
                embeddedRequestMessage.style.color = 'green';
                embeddedRequestMessage.textContent = result.message || 'Request sent successfully!';
                directRequestForm.reset();
                embeddedRequestFormContainer.style.display = 'none'; // Hide form on success
                showMessageModal('Request Sent', 'Your request has been sent to ' + businessData.BusinessName + '!');
            } else {
                embeddedRequestMessage.textContent = result.message || 'Failed to send request.';
            }
        } catch (err) {
            console.error('Direct request submission error:', err);
            embeddedRequestMessage.textContent = 'Unexpected error during request submission. Check console for details.';
        }
    });

    // Global "Register Business" button behavior override (if applicable in your app)
    const globalRegisterBusinessButton = document.getElementById('register-business-btn');
    if (globalRegisterBusinessButton) {
        globalRegisterBusinessButton.removeEventListener('click', showRegisterBusinessPage);
        globalRegisterBusinessButton.addEventListener('click', () => {
            showRegisterBusinessAdPage({});
        });
    }
}


// NEW/MODIFIED FUNCTION: showRegisterBusinessPage (with cascading dropdowns and any image type)
async function showRegisterBusinessPage() {
    const registerBusinessPageContent = `
        <section style="background: linear-gradient(white, #ff3c00ad); padding: 20px; min-height: 80vh;">
            <header style="width:100%" id="register-business-page-header">
                <a class="menu-button" style="width:auto" onclick="window.location.reload()">Back to Main</a>
                <center>
                    <strong><p style="color: black">Register Your Business</p></strong>
                </center>
            </header>

            <section class="business-menu" style="padding: 20px;">
                <center>
                    <form id="registerBusinessForm" class="sign-form" style="background: rgba(0,0,0,0.7); color: white; padding: 30px; border-radius: 10px; max-width: 600px;">
                        <h2>Business Details</h2>
                        <p id="registerBusinessMessage" style="color: red; margin-bottom: 15px;"></p>

                        <label for="regBusinessName" style="display: block; text-align: left; margin-bottom: 5px;">Business Name:</label>
                        <input type="text" id="regBusinessName" name="businessName" class="enter-form" placeholder="e.g., My Awesome Company" required><br><br>

                        <label for="regBusinessImage" style="display: block; text-align: left; margin-bottom: 5px;">Business Image (Any image type, max 5MB):</label>
                        <input type="file" id="regBusinessImage" name="businessImage" accept="image/*" class="enter-form" style="background: white; color: black; padding: 5px;" required><br><br>

                        <label for="regAddress" style="display: block; text-align: left; margin-bottom: 5px;">Address:</label>
                        <input type="text" id="regAddress" name="address" class="enter-form" placeholder="e.g., 123 Main St, City" required><br><br>

                        <label for="regEmail" style="display: block; text-align: left; margin-bottom: 5px;">Email:</label>
                        <input type="email" id="regEmail" name="email" class="enter-form" placeholder="e.g., info@company.com" required><br><br>

                        <label for="regPhoneNumber" style="display: block; text-align: left; margin-bottom: 5px;">Phone Number:</label>
                        <input type="tel" id="regPhoneNumber" name="phoneNumber" class="enter-form" placeholder="e.g., +27 12 345 6789" required><br><br>

                        <label for="regBusinessSupplyNameDropdown" style="display: block; text-align: left; margin-bottom: 5px;">Business Supply Type:</label>
                        <select id="regBusinessSupplyNameDropdown" class="enter-form" style="background: white; color: black; border-style: none; height: 40px; border-radius: 5px;" required>
                            <option value="">Loading types...</option>
                        </select><br><br>

                        <label for="regSupplyCategoryDropdown" style="display: block; text-align: left; margin-bottom: 5px;">Specific Supply Category:</label>
                        <select id="regSupplyCategoryDropdown" name="supplyCategory" class="enter-form" style="background: white; color: black; border-style: none; height: 40px; border-radius: 5px;" disabled required>
                            <option value="">-- Select a type first --</option>
                        </select><br><br>

                        <label style="display: block; text-align: left; margin-bottom: 10px;">Operating Hours:</label>
                        <div style="display: flex; justify-content: space-around; margin-bottom: 15px;">
                            <label for="regOpenFrom">From:</label>
                            <input type="time" id="regOpenFrom" name="openFrom" class="enter-form" style="width: 45%; background: white; color: black;" required>
                            <label for="regOpenTill">Till:</label>
                            <input type="time" id="regOpenTill" name="openTill" class="enter-form" style="width: 45%; background: white; color: black;" required>
                        </div>

                        <label style="display: block; text-align: left; margin-bottom: 10px;">Operating Days:</label>
                        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; max-width: 400px; margin: 0 auto 20px;">
                            <div style="width: 48%; margin-bottom: 10px;"><input type="checkbox" id="regSunday" name="sunday" value="true"> <label for="regSunday">Sunday</label></div>
                            <div style="width: 48%; margin-bottom: 10px;"><input type="checkbox" id="regMonday" name="monday" value="true"> <label for="regMonday">Monday</label></div>
                            <div style="width: 48%; margin-bottom: 10px;"><input type="checkbox" id="regTuesday" name="tuesday" value="true"> <label for="regTuesday">Tuesday</label></div>
                            <div style="width: 48%; margin-bottom: 10px;"><input type="checkbox" id="regWednesday" name="wednesday" value="true"> <label for="regWednesday">Wednesday</label></div>
                            <div style="width: 48%; margin-bottom: 10px;"><input type="checkbox" id="regThursday" name="thursday" value="true"> <label for="regThursday">Thursday</label></div>
                            <div style="width: 48%; margin-bottom: 10px;"><input type="checkbox" id="regFriday" name="friday" value="true"> <label for="regFriday">Friday</label></div>
                            <div style="width: 48%; margin-bottom: 10px;"><input type="checkbox" id="regSaturday" name="saturday" value="true"> <label for="regSaturday">Saturday</label></div>
                        </div>

                        <button type="submit" class="btn">Register Business</button>
                    </form>
                </center>
            </section>
        </section>
    `;

    const bodyContentContainer = document.getElementById("bodycontent");
    if (!bodyContentContainer) {
        console.error("Error: #bodycontent not found! Cannot render register business page.");
        return;
    }

    renderPageLayout(registerBusinessPageContent);

    // Get references to the new dropdowns
    const regBusinessSupplyNameDropdown = document.getElementById('regBusinessSupplyNameDropdown');
    const regSupplyCategoryDropdown = document.getElementById('regSupplyCategoryDropdown');

    // Function to load Business Supply Names into the first dropdown
    async function loadBusinessSupplyNamesForRegistration() {
        regBusinessSupplyNameDropdown.innerHTML = '<option value="">Loading types...</option>';
        try {
            const response = await fetch('/api/business-supply-names', { credentials: 'include' });
            const data = await response.json();
            if (data.success && data.data && data.data.length > 0) {
                regBusinessSupplyNameDropdown.innerHTML = '<option value="">-- Select Business Supply Type --</option>';
                data.data.forEach(name => {
                    const option = document.createElement('option');
                    option.value = name;
                    option.textContent = name;
                    regBusinessSupplyNameDropdown.appendChild(option);
                });
            } else {
                regBusinessSupplyNameDropdown.innerHTML = '<option value="">No business supply types available</option>';
                console.error('Failed to load business supply names for registration form:', data.message);
            }
        } catch (error) {
            console.error('Error fetching business supply names for registration form:', error);
            regBusinessSupplyNameDropdown.innerHTML = '<option value="">Error loading types</option>';
        }
    }

    // Function to load Supply Categories into the second dropdown based on first selection
    async function loadSupplyCategoriesForRegistration(selectedBusinessSupplyName) {
        regSupplyCategoryDropdown.innerHTML = '<option value="">Loading categories...</option>';
        regSupplyCategoryDropdown.disabled = true; // Disable until loaded

        if (!selectedBusinessSupplyName) {
            regSupplyCategoryDropdown.innerHTML = '<option value="">-- Select a type first --</option>';
            return;
        }

        try {
            const response = await fetch(`/api/supply-categories?businessSupplyName=${encodeURIComponent(selectedBusinessSupplyName)}`, { credentials: 'include' });
            const data = await response.json();
            if (data.success && data.data && data.data.length > 0) {
                regSupplyCategoryDropdown.innerHTML = '<option value="">-- Select Specific Category --</option>';
                data.data.forEach(category => {
                    const option = document.createElement('option');
                    option.value = category;
                    option.textContent = category;
                    regSupplyCategoryDropdown.appendChild(option);
                });
                regSupplyCategoryDropdown.disabled = false; // Enable if categories are found
            } else {
                regSupplyCategoryDropdown.innerHTML = '<option value="">No categories for this type</option>';
                console.warn(`No supply categories found for "${selectedBusinessSupplyName}"`);
            }
        } catch (error) {
            console.error(`Error fetching supply categories for "${selectedBusinessSupplyName}":`, error);
            regSupplyCategoryDropdown.innerHTML = '<option value="">Error loading categories</option>';
        }
    }

    // Load initial business supply names when the page loads
    loadBusinessSupplyNamesForRegistration();

    // Add event listener to the first dropdown for changes
    regBusinessSupplyNameDropdown.addEventListener('change', (event) => {
        const selectedBusinessSupplyName = event.target.value;
        loadSupplyCategoriesForRegistration(selectedBusinessSupplyName);
    });

    // Attach form submission listener
    const registerBusinessForm = document.getElementById('registerBusinessForm');
    const registerBusinessMessage = document.getElementById('registerBusinessMessage');

    if (registerBusinessForm) {
        registerBusinessForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            registerBusinessMessage.textContent = '';
            registerBusinessMessage.style.color = 'red';

            const formData = new FormData(registerBusinessForm);

            // Manual addition of 'supplyCategory' from the second dropdown
            // Ensure the name attribute matches the column in tblBusiness
            formData.set('supplyCategory', regSupplyCategoryDropdown.value);


            const businessName = formData.get('businessName');
            if (!businessName) {
                registerBusinessMessage.textContent = 'Business Name is required for image naming.';
                return;
            }

            // Basic validation for dropdowns to ensure something is selected
            if (!formData.get('supplyCategory')) {
                registerBusinessMessage.textContent = 'Please select a specific supply category.';
                return;
            }
            if (!regBusinessSupplyNameDropdown.value) { // Validate first dropdown selection
                registerBusinessMessage.textContent = 'Please select a business supply type.';
                return;
            }


            try {
                const response = await fetch('/api/register-business', {
                    method: 'POST',
                    body: formData // FormData automatically sets Content-Type: multipart/form-data
                });

                const result = await response.json();

                if (response.ok) {
                    registerBusinessMessage.style.color = 'green';
                    registerBusinessMessage.textContent = result.message || 'Business registered successfully!';
                    registerBusinessForm.reset(); // Clear the form
                    // Reset dropdowns after successful submission
                    loadBusinessSupplyNamesForRegistration(); // Re-load first dropdown
                    regSupplyCategoryDropdown.innerHTML = '<option value="">-- Select a type first --</option>';
                    regSupplyCategoryDropdown.disabled = true;

                } else {
                    registerBusinessMessage.textContent = result.message || 'Business registration failed.';
                }
            } catch (error) {
                console.error('Error registering business:', error);
                registerBusinessMessage.textContent = 'An unexpected error occurred during registration.';
            }
        });
    }

    // Re-fetch session data and update auth status for this page
    let currentSessionData = { loggedIn: false, isAdmin: false, username: null };
    try {
        const response = await fetch('/session-data', { credentials: 'include' });
        currentSessionData = await response.json();
    } catch (error) {
        console.error('Error re-fetching session data for updateAuthStatus in registerBusinessPage:', error);
    }
    updateAuthStatus(currentSessionData);

    // Remove the logout button if present on this specific page (since renderPageLayout adds it back)
    if (currentSessionData.loggedIn) {
        const authStatusDiv = document.getElementById('auth-status');
        if (authStatusDiv) {
            const logoutBtn = document.getElementById('logout-btn');
            if (logoutBtn) {
                logoutBtn.remove();
            }
        }
    }
}

// Main logic on page load
document.addEventListener('DOMContentLoaded', async () => {
    let sessionData = { loggedIn: false, isAdmin: false, username: null };
    try {
        const response = await fetch('/session-data', { credentials: 'include' });
        sessionData = await response.json();
    } catch (error) {
        console.error('Error checking session status:', error);
    }

    // Function to decide which main page to show based on admin status
    function showMainOrAdminPage() {
        if (sessionData.loggedIn && sessionData.isAdmin) {
            showAdminPage();
        } else {
            mainPageContent();
        }
    }

    // Call this function at the start to render the appropriate main page
    showMainOrAdminPage();

    // Update auth status to show login/signup or welcome/logout/register buttons
    updateAuthStatus(sessionData);
});


// --- REAL login status check using fetch
async function checkLoginStatus() {
    try {
        const response = await fetch('/api/auth/status', {
            credentials: 'include' // allow sending cookies
        });

        const loginBtn = document.getElementById("login-btn");

        if (response.ok) {
            const data = await response.json();

            if (data.loggedIn) {
                loginBtn.textContent = `Welcome, ${data.username}`;
                loginBtn.disabled = true;
            } else {
                loginBtn.textContent = "Login / Sign In";
                loginBtn.disabled = false;
            }
        } else {
            throw new Error("Failed to check login status.");
        }
    } catch (err) {
        console.error("Login check failed:", err);
    }
}

// --- REAL login action: redirect to login page
function handleLogin() {
    try {
        window.location.href = "/Sign-In.html"; // or your actual login route
    } catch (err) {
        console.error("Redirect to login failed:", err);
    }
}

document.addEventListener("DOMContentLoaded", function () {
    fetch('/session-data')
        .then(res => res.json())
        .then(data => {
            const authStatus = document.getElementById('auth-status');
            if (data.loggedIn) {
                authStatus.innerHTML = `<span style="font-size: 18px; font-weight: bold;">Welcome, ${data.username}</span>`;
            } else {
                authStatus.innerHTML = `<button id="login-btn" onclick="showSignInPage()" style="font-size:20px; width:auto;" class="menu-button1">Login / Sign In</button>`;
            }
        })
        .catch(err => {
            console.error("Session check failed:", err);
        });
});

 window.onload = function () {
        fetch('/api/auth/status')
            .then(response => response.json())
            .then(data => {
                if (data.loggedIn) {
                    const loginBtn = document.getElementById('login-btn');
                    loginBtn.textContent = data.username;
                    loginBtn.disabled = true;
                }
            });
    };



var transportJob = 0;
var cateringJob=0;
var constructionJob=0;
var beautyJob=0;
var cleaningJob = 0;
var signed = false;
var user;
var pass;
var cpass;
const Jobs = [];
console.log(Jobs);


// js/script.js - Locate your businessSupply function and replace it with this:


function mainPage() {
    document.getElementById("bodycontent").innerHTML=`
      <!-- ✅ Cookie Message -->
    <div id="cookie-notice" style="background: #222; color: white; padding: 10px; text-align: center; display: none;">
        This device uses cookies to improve your experience. <button onclick="acceptCookies()" style="margin-left: 10px;">Got it</button>
    </div>

    <!-- ✅ Header with Login/Sign-in Button -->
    <header style="width:100%" id="#">
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 0 15px;">
            <a onclick="showNewNotifications()" style="font-size: 25px;"><i class='bx bxs-bell'></i></a>
            <center>
                <a href="#"><img src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
                <strong><p style="color: black">System Integrations</p></strong>
            </center>
            <button id="login-btn" onclick="handleLogin()" style="font-size:20px; width:auto;" class="menu-button1">Login / Sign In</button>
        </div>
    </header>
    <section class="menu-body" style="padding-bottom: 30px; width: 100%;">
        <center>
       
        <div class="menu-content">
          
            <a  id="business-supply" onclick="businessSupply()">
             <div class="row">
                 <img src="bus.png">
                 <div class="layer">
                     <h5 style="color: black;">BUSINESS SUPPLY</h5>
                 </div>
             </div>
            </a>
 
            <a onclick="businessAd()">
             <div class="row">
                 <img src="ad.jpg">
                 <div class="layer">
                    
                 </div>
             </div>
            </a>
         
 
            <a onclick="requestPage()">
             <div class="row">
                 <img src="SERV.jpeg">
                 <div class="layer">
                     <h5 style="color: black;">SERVICE REQUEST</h5>
                 </div>
             </div>
            </a>
 
            <a onclick="showServices()">
             <div class="row">
                 <img src="tender.jpeg">
                 <div class="layer">
                     <h5 style="color: black;">TENDER</h5>
                 </div>
             </div>
            </a>
       
 
         </div>
        </center>
    </section>

     <section  class="end">
    <div class="last-text">
    <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
    </div>

    <div class="top">
        <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
    </div>
</section>
    `;
    
}

// --- Start of businessAd() (Override behavior) ---
async function businessAd() {
    const businessAdPageContent = `
        <section style="background: linear-gradient(white, #ff3c00ad); padding: 20px;">
            <header style="width:100%" id="business-ad-page-header">
                <a class="menu-button" style="width:auto" onclick="window.location.reload()">Back</a>
                <center>
                    <strong><p style="color: black">Business Advertising Categories</p></strong>
                </center>
            </header>

            <section class="business-menu" style="min-height: 50vh;">
                <center>
                    <form action="#" method="get">
                        <div id="business-ad-names-container">
                            <p>Loading business ad names...</p>
                        </div>
                    </form>
                </center>
            </section>
        </section>
    `;

    const bodyContentContainer = document.getElementById("bodycontent");
    if (!bodyContentContainer) {
        console.error("Error: #bodycontent not found! Cannot render business ad page.");
        return;
    }

    renderPageLayout(businessAdPageContent);

    const businessAdNamesContainer = document.getElementById('business-ad-names-container');
    if (!businessAdNamesContainer) {
        console.error("Error: #business-ad-names-container not found!");
        return;
    }

    try {
        const response = await fetch('/api/business-ad-names', { credentials: 'include' });
        const data = await response.json();

        if (data.success && data.data && data.data.length > 0) {
            businessAdNamesContainer.innerHTML = '';

            data.data.forEach(adType => {
                const button = document.createElement('button');
                button.className = 'menu-button';
                button.textContent = adType;
                button.onclick = () => {
                    showAdCategoryPage(adType); // This button shows ad categories for a type
                };
                businessAdNamesContainer.appendChild(button);
                businessAdNamesContainer.appendChild(document.createElement('br'));
                businessAdNamesContainer.appendChild(document.createElement('br'));
            });

        } else {
            businessAdNamesContainer.innerHTML = '<p>No business ads found.</p>';
        }
    } catch (error) {
        console.error('Error fetching business ad names:', error);
        businessAdNamesContainer.innerHTML = '<p style="color:red;">Error loading business ads.</p>';
    }

    let currentSessionData = { loggedIn: false, isAdmin: false, username: null };
    try {
        const sessionResponse = await fetch('/session-data', { credentials: 'include' });
        currentSessionData = await sessionResponse.json();
    } catch (error) {
        console.error('Error re-fetching session data:', error);
    }
    updateAuthStatus(currentSessionData); // This call will set the DEFAULT behavior first

    // --- CONTEXT-SPECIFIC OVERRIDE FOR "Register Business" button on THIS page ---
    const registerBusinessButton = document.getElementById('register-business-btn');
    if (registerBusinessButton) {
        registerBusinessButton.removeEventListener('click', showRegisterBusinessPage); // Remove default listener
        registerBusinessButton.addEventListener('click', () => {
            showRegisterBusinessAdPage({}); // Add specific listener for ad registration
        });
        console.log("Global 'Register Business' button onclick *overridden* for Business Ad page.");
    }
    // --- END CONTEXT-SPECIFIC OVERRIDE ---
}
// --- End of businessAd() ---


// --- Start of showAdCategoryPage() (Override behavior) ---
// Modify existing function:
async function showAdCategoryPage(businessAdName) {
    const pageTitle = `${businessAdName} Categories`;

    const adCategoryPageContent = `
        <section style="background: linear-gradient(white, #ff3c00ad); padding: 20px;">
            <header style="width:100%" id="ad-category-page-header">
                <a class="menu-button" style="width:auto" onclick="businessAd()">Back</a>
                <center>
                    <strong><p style="color: black">${pageTitle}</p></strong>
                </center>
            </header>

            <section class="business-menu" style="min-height: 50vh;">
                <center>
                    <form action="#" method="get">
                        <div id="ad-category-buttons-container">
                            <p>Loading ad categories for ${businessAdName}...</p>
                        </div>
                    </form>
                </center>
            </section>
        </section>
    `;

    const bodyContentContainer = document.getElementById("bodycontent");
    if (!bodyContentContainer) {
        console.error("Error: #bodycontent not found! Cannot render ad category page.");
        return;
    }

    renderPageLayout(adCategoryPageContent);

    const adCategoryButtonsContainer = document.getElementById('ad-category-buttons-container');
    if (!adCategoryButtonsContainer) {
        console.error("Error: #ad-category-buttons-container not found!");
        return;
    }

    try {
        const response = await fetch(`/api/ad-categories?businessAdName=${encodeURIComponent(businessAdName)}`, { credentials: 'include' });
        const data = await response.json();

        if (data.success && Array.isArray(data.data) && data.data.length > 0) {
            adCategoryButtonsContainer.innerHTML = '';

            data.data.forEach(category => {
                const button = document.createElement('button');
                button.className = 'menu-button';
                button.textContent = category;
                button.onclick = () => {
                    // --- MODIFIED: Call new function to show performers by ad category ---
                    showPerformersByAdCategoryPage(category);
                };
                adCategoryButtonsContainer.appendChild(button);
                adCategoryButtonsContainer.appendChild(document.createElement('br'));
                adCategoryButtonsContainer.appendChild(document.createElement('br'));
            });
        } else {
            adCategoryButtonsContainer.innerHTML = `<p>No ad categories found for "${businessAdName}".</p>`;
        }
    } catch (error) {
        console.error('Error fetching ad categories:', error);
        adCategoryButtonsContainer.innerHTML = '<p style="color:red;">Error loading ad categories.</p>';
    }

    try {
        const sessionResponse = await fetch('/session-data', { credentials: 'include' });
        const sessionData = await sessionResponse.json();
        updateAuthStatus(sessionData); // This call will set the DEFAULT behavior first
    } catch (err) {
        console.error("Error updating auth status in showAdCategoryPage:", err);
    }

    // --- CONTEXT-SPECIFIC OVERRIDE FOR "Register Business" button on THIS page ---
    const registerBusinessButton = document.getElementById('register-business-btn');
    if (registerBusinessButton) {
        registerBusinessButton.removeEventListener('click', showRegisterBusinessPage); // Remove default listener
        registerBusinessButton.addEventListener('click', () => {
            showRegisterBusinessAdPage({}); // Add specific listener for ad registration (no prefill from global header)
        });
        console.log("Global 'Register Business' button onclick *overridden* for Ad Category page.");
    }
    // --- END CONTEXT-SPECIFIC OVERRIDE ---
}


// New function to display performers by AdCategory
async function showPerformersByAdCategoryPage(adCategory) {
    const pageTitle = `Performers in ${adCategory}`;

    const performersPageContent = `
        <section style="background: linear-gradient(white, #ff3c00ad); padding: 20px;">
            <header style="width:100%" id="performers-page-header">
                <!-- Back button to go to Ad Categories (assuming you came from there) -->
                <a class="menu-button" style="width:auto" onclick="businessAd()">Back to Ad Types</a>
                <center>
                    <strong><p style="color: black">${pageTitle}</p></strong>
                </center>
            </header>

            <section class="business-menu" style="min-height: 50vh;">
                <center>
                    <div id="dynamic-performers-container">
                        <p>Loading performers for ${adCategory}...</p>
                    </div>
                </center>
            </section>
        </section>
    `;

    renderPageLayout(performersPageContent);

    const dynamicPerformersContainer = document.getElementById('dynamic-performers-container');
    if (!dynamicPerformersContainer) {
        console.error("Error: #dynamic-performers-container not found!");
        return;
    }

    try {
        // --- NEW API CALL to fetch performers by AdCategory ---
        const response = await fetch(`/api/performers-by-ad-category?adCategory=${encodeURIComponent(adCategory)}`, { credentials: 'include' });
        const data = await response.json();

        if (data.success && data.data && data.data.length > 0) {
            dynamicPerformersContainer.innerHTML = ''; // Clear loading message

            data.data.forEach(performer => {
                const performerDiv = document.createElement('div');
                performerDiv.className = 'menu-item'; // Use a consistent styling class
                performerDiv.style = `
                    background: rgba(0,0,0,0.7);
                    color: white;
                    padding: 15px;
                    margin-bottom: 15px;
                    border-radius: 8px;
                    max-width: 400px;
                    text-align: left;
                    display: flex;
                    align-items: center;
                    cursor: pointer;
                `;

                // Display performer image (if available)
                // Assuming performer.EventPerformerImageURL stores the filename
                const imageUrl = performer.EventPerformerImageURL ? performer.EventPerformerImageURL : 'https://placehold.co/80x80/cccccc/ffffff?text=No+Image';
                performerDiv.innerHTML = `
                    <img src="${imageUrl}" alt="${performer.EventPerformerName}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 5px; margin-right: 15px;">
                    <div>
                        <h4 style="margin: 0; color: white;">${performer.EventPerformerName}</h4>
                        <p style="margin: 5px 0 0; font-size: 0.9em; color: white;">
                            Category: ${performer.AdCategory}
                        </p>
                        <p style="margin: 0; font-size: 0.8em; color: #ccc;">${performer.Address || 'No address'}</p>
                        <p style="margin: 0; font-size: 0.8em; color: #ccc;">Event Date: ${new Date(performer.EventPerformerDate).toLocaleDateString() || 'N/A'}</p>
                    </div>
                `;

                // Attach click listener to show individual performer details (implement this function later if needed)
                performerDiv.onclick = () => {
                    // showPerformerDetails(performer); // Placeholder if you want a detailed view
                    console.log('Clicked performer:', performer);
                };

                dynamicPerformersContainer.appendChild(performerDiv);
            });

        } else if (data.data && data.data.length === 0) {
            dynamicPerformersContainer.innerHTML = `<p>No performers found for "${adCategory}".</p>`;
        } else {
            dynamicPerformersContainer.innerHTML = '<p style="color:red;">Failed to load performers for this category.</p>';
            console.error('API response error:', data.message || 'Unknown error');
        }
    } catch (error) {
        console.error(`Error fetching performers for category ${adCategory}:`, error);
        dynamicPerformersContainer.innerHTML = '<p style="color:red;">Error loading performers. Please check server logs.</p>';
    }

    // Standard session check and header update
    let currentSessionData = { loggedIn: false, isAdmin: false, username: null };
    try {
        const response = await fetch('/session-data', { credentials: 'include' });
        currentSessionData = await response.json();
    } catch (error) {
        console.error('Error re-fetching session data for updateAuthStatus in showPerformersByAdCategoryPage:', error);
    }
    updateAuthStatus(currentSessionData);

    // This section is for hiding the logout button on specific pages, if that's desired
    if (currentSessionData.loggedIn) {
        const authStatusDiv = document.getElementById('auth-status');
        if (authStatusDiv) {
            const logoutBtn = document.getElementById('logout-btn');
            if (logoutBtn) {
                logoutBtn.remove();
            }
        }
    }
}


// =========================================================
// SCRIPT.JS - Frontend Code
// =========================================================

async function showRegisterBusinessAdPage(prefillData = {}) {
    const registerPageContent = `
        <section style="background: linear-gradient(white, #ff3c00ad); padding: 20px; min-height: 80vh;">
            <header style="width:100%" id="register-ad-page-header">
                <a class="menu-button" style="width:auto" onclick="window.location.reload()">Back to Main</a>
                <center><strong><p style="color: black">Register Performer Under Business Ad</p></strong></center>
            </header>

            <section class="business-menu" style="padding: 20px;">
                <center>
                    <form id="registerPerformerForm" class="sign-form" style="background: rgba(0,0,0,0.7); color: white; padding: 30px; border-radius: 10px; max-width: 600px;">
                        <h2>Performer Details</h2>
                        <p id="registerPerformerMessage" style="color: red; margin-bottom: 15px;"></p>

                        <label for="regBusinessAdName" style="display: block; text-align: left;">Business Ad Type:</label>
                        <select id="regBusinessAdName" name="businessAdName" class="enter-form" required style="background:white; color:black;">
                            <option value="">-- Select Business Ad Type --</option>
                        </select><br><br>

                        <div id="ad-category-dropdown-container" style="display: none;">
                            <label for="regAdCategory" style="display: block; text-align: left;">Ad Category:</label>
                            <select id="regAdCategory" name="adCategory" class="enter-form" required style="background:white; color:black;">
                                <option value="">-- Select Ad Category --</option>
                            </select><br><br>
                        </div>

                        <label for="regPerformerName" style="display: block; text-align: left;">Performer Name:</label>
                        <input type="text" id="regPerformerName" name="performerName" class="enter-form" placeholder="e.g., DJ Ace" required><br><br>

                        <label for="regPerformerImage" style="display: block; text-align: left;">Performer Image:</label>
                        <input type="file" id="regPerformerImage" name="performerImage" accept="image/*" class="enter-form" style="background:white; color:black;" required><br><br>

                        <label for="regAddress" style="display: block; text-align: left;">Address:</label>
                        <input type="text" id="regAddress" name="address" class="enter-form" placeholder="e.g., Cape Town, SA" required><br><br>

                        <label for="regEmail" style="display: block; text-align: left;">Email:</label>
                        <input type="email" id="regEmail" name="email" class="enter-form" placeholder="e.g., djace@example.com" required><br><br>

                        <label for="regPhoneNumber" style="display: block; text-align: left;">Phone Number:</label>
                        <input type="tel" id="regPhoneNumber" name="phoneNumber" class="enter-form" placeholder="e.g., +27 71 234 5678" required><br><br>

                        <label for="regOpenFrom" style="display: block; text-align: left;">Start Time:</label>
                        <input type="time" id="regOpenFrom" name="openFrom" class="enter-form" style="background:white; color:black;" required><br><br>

                        <label for="regOpenTill" style="display: block; text-align: left;">End Time:</label>
                        <input type="time" id="regOpenTill" name="openTill" class="enter-form" style="background:white; color:black;" required><br><br>

                        <label for="regEventDate" style="display: block; text-align: left;">Event Date:</label>
                        <input type="date" id="regEventDate" name="eventDate" class="enter-form" style="background:white; color:black;" required><br><br>

                        <!-- --- START NEW: Bookable Checkbox --- -->
                        <div style="display: flex; align-items: center; justify-content: flex-start; max-width: 600px; margin: 10px auto;">
                            <input type="checkbox" id="regBookable" name="bookable" style="width: auto; margin-right: 10px; accent-color: #ff3c00;">
                            <label for="regBookable" style="text-align: left; margin: 0; display: inline;">Is this performer/event bookable?</label>
                        </div>
                        <br><br>
                        <!-- --- END NEW: Bookable Checkbox --- -->

                        <button type="submit" class="btn">Register Performer</button>
                    </form>
                </center>
            </section>
        </section>
    `;

    renderPageLayout(registerPageContent); // Render the new page content

    const regBusinessAdDropdown = document.getElementById('regBusinessAdName');
    const adCategoryDropdownContainer = document.getElementById('ad-category-dropdown-container');
    const regAdCategoryDropdown = document.getElementById('regAdCategory');
    const registerForm = document.getElementById('registerPerformerForm');
    const registerMessage = document.getElementById('registerPerformerMessage');
    let currentLoggedInUsername = null; // Variable to store username


    // Function to load business ad types (e.g., "Events", "Performers")
    async function loadBusinessAdNames() {
        try {
            const response = await fetch('/api/business-ad-names', { credentials: 'include' });
            const data = await response.json();
            regBusinessAdDropdown.innerHTML = '<option value="">-- Select Business Ad Type --</option>';
            if (data.success && data.data.length > 0) {
                data.data.forEach(adName => {
                    const option = document.createElement('option');
                    option.value = adName;
                    option.textContent = adName;
                    regBusinessAdDropdown.appendChild(option);
                });
                if (prefillData.businessAdName) {
                    regBusinessAdDropdown.value = prefillData.businessAdName;
                    regBusinessAdDropdown.dispatchEvent(new Event('change'));
                }
            } else {
                regBusinessAdDropdown.innerHTML = '<option value="">No ad types found</option>';
            }
        } catch (err) {
            console.error('Error loading business ad names:', err);
            regBusinessAdDropdown.innerHTML = '<p style="color:red;">Error loading ad types.</p>';
        }
    }

    // Function to load ad categories based on selected businessAdName
    async function loadAdCategories(businessAdName) {
        if (!businessAdName) {
            adCategoryDropdownContainer.style.display = 'none';
            regAdCategoryDropdown.innerHTML = '<option value="">-- Select Ad Category --</option>';
            return;
        }

        try {
            const response = await fetch(`/api/ad-categories?businessAdName=${encodeURIComponent(businessAdName)}`, { credentials: 'include' });
            const data = await response.json();

            regAdCategoryDropdown.innerHTML = '<option value="">-- Select Ad Category --</option>';
            if (data.success && data.data.length > 0) {
                data.data.forEach(category => {
                    const option = document.createElement('option');
                    option.value = category;
                    option.textContent = category;
                    regAdCategoryDropdown.appendChild(option);
                });
                adCategoryDropdownContainer.style.display = 'block';
                if (prefillData.adCategory) {
                    regAdCategoryDropdown.value = prefillData.adCategory;
                }
            } else {
                adCategoryDropdownContainer.style.display = 'none';
                regAdCategoryDropdown.innerHTML = '<option value="">No categories found</option>';
            }
        } catch (err) {
            console.error('Error loading ad categories:', err);
            adCategoryDropdownContainer.style.display = 'none';
            regAdCategoryDropdown.innerHTML = '<p style="color:red;">Error loading categories.</p>';
        }
    }

    regBusinessAdDropdown.addEventListener('change', (event) => {
        const selectedBusinessAdName = event.target.value;
        loadAdCategories(selectedBusinessAdName);
    });

    loadBusinessAdNames();


    // --- Fetch session data early to get username ---
    try {
        const sessionResponse = await fetch('/session-data', { credentials: 'include' });
        const sessionData = await sessionResponse.json();
        updateAuthStatus(sessionData); // Update header
        if (sessionData.loggedIn) {
            currentLoggedInUsername = sessionData.username; // Store username
        } else {
            // Redirect or show message if not logged in, as this page requires authentication
            showMessageModal('Authentication Required', 'You must be logged in to register a performer/event.');
            // Optionally redirect to login or home page:
            // window.location.hash = '#login';
        }
    } catch (err) {
        console.error('Session fetch error:', err);
        showMessageModal('Error', 'Failed to retrieve session data. Please try logging in again.');
    }


    // Form submission handler
    registerForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        registerMessage.textContent = '';
        registerMessage.style.color = 'red';

        if (!currentLoggedInUsername) {
            registerMessage.textContent = 'You must be logged in to register a performer/event.';
            return;
        }

        const formData = new FormData(registerForm);

        formData.delete('businessAdName'); // Still delete this as it's not stored in tblEvent_Performers

        // Add the 'bookable' checkbox value
        const isBookable = document.getElementById('regBookable').checked;
        formData.append('bookable', isBookable ? '1' : '0'); // Append as '1' or '0' for boolean in MySQL

        // Add the logged-in username
        formData.append('users', currentLoggedInUsername); // Append the username


        try {
            const response = await fetch('/api/admin/register-performer', {
                method: 'POST',
                body: formData
            });
            const result = await response.json();

            if (response.ok) {
                registerMessage.style.color = 'green';
                registerMessage.textContent = result.message || 'Performer registered!';
                registerForm.reset();
                regAdCategoryDropdown.innerHTML = '<option value="">-- Select Ad Category --</option>';
                adCategoryDropdownContainer.style.display = 'none';
            } else {
                registerMessage.textContent = result.message || 'Registration failed.';
            }
        } catch (err) {
            console.error('Registration error:', err);
            registerMessage.textContent = 'Unexpected error during registration. Check console for details.';
        }
    });

    // Global "Register Business" button behavior override for this page
    const globalRegisterBusinessButton = document.getElementById('register-business-btn');
    if (globalRegisterBusinessButton) {
        globalRegisterBusinessButton.removeEventListener('click', showRegisterBusinessPage);
        globalRegisterBusinessButton.addEventListener('click', () => {
            showRegisterBusinessAdPage({});
        });
    }
}

function showMessageModal(title, message) {
    // Implement a simple modal or message box here.
    // For now, let's just log to console and optionally append to body
    console.log(`[MESSAGE] ${title}: ${message}`);

    const modalHtml = `
        <div id="custom-message-modal" style="
            position: fixed;
            top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        ">
            <div style="
                background: white;
                color: black;
                padding: 20px;
                border-radius: 10px;
                max-width: 400px;
                text-align: center;
                box-shadow: 0 4px 8px rgba(0,0,0,0.2);
            ">
                <h3 style="margin-top: 0; color: #ff3c00;">${title}</h3>
                <p>${message}</p>
                <button onclick="document.getElementById('custom-message-modal').remove()"
                        style="
                            background: #ff3c00;
                            color: white;
                            padding: 8px 15px;
                            border: none;
                            border-radius: 5px;
                            cursor: pointer;
                            margin-top: 15px;
                        ">
                    OK
                </button>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
}

// --- Helper function for "sent" confirmation (replaces showSentScreen with a modal) ---
function showSentScreen(message = "Your request has been sent!") {
    showMessageModal("Confirmation", message);
}

// --- MODIFIED: showPerformersByAdCategoryPage ---
// Now makes each performer pressable to show details
async function showPerformersByAdCategoryPage(adCategory) {
    const pageTitle = `Performers in ${adCategory}`;

    const performersPageContent = `
        <section style="background: linear-gradient(white, #ff3c00ad); padding: 20px;">
            <header style="width:100%" id="performers-page-header">
                <a class="menu-button" style="width:auto" onclick="businessAd()">Back to Ad Types</a>
                <center>
                    <strong><p style="color: black">${pageTitle}</p></strong>
                </center>
            </header>

            <section class="business-menu" style="min-height: 50vh;">
                <center>
                    <div id="dynamic-performers-container">
                        <p>Loading performers for ${adCategory}...</p>
                    </div>
                </center>
            </section>
        </section>
    `;

    renderPageLayout(performersPageContent);

    const dynamicPerformersContainer = document.getElementById('dynamic-performers-container');
    if (!dynamicPerformersContainer) {
        console.error("Error: #dynamic-performers-container not found!");
        return;
    }

    try {
        const response = await fetch(`/api/performers-by-ad-category?adCategory=${encodeURIComponent(adCategory)}`, { credentials: 'include' });
        const data = await response.json();

        if (data.success && data.data && data.data.length > 0) {
            dynamicPerformersContainer.innerHTML = ''; // Clear loading message

            data.data.forEach(performer => {
                const performerDiv = document.createElement('div');
                performerDiv.className = 'menu-item';
                performerDiv.style = `
                    background: rgba(0,0,0,0.7);
                    color: white;
                    padding: 15px;
                    margin-bottom: 15px;
                    border-radius: 8px;
                    max-width: 400px;
                    text-align: left;
                    display: flex;
                    align-items: center;
                    cursor: pointer;
                `;

                const imageUrl = performer.EventPerformerImageURL ? performer.EventPerformerImageURL : 'https://placehold.co/80x80/cccccc/ffffff?text=No+Image';
                performerDiv.innerHTML = `
                    <img src="${imageUrl}" alt="${performer.EventPerformerName}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 5px; margin-right: 15px;">
                    <div>
                        <h4 style="margin: 0; color: white;">${performer.EventPerformerName}</h4>
                        <p style="margin: 5px 0 0; font-size: 0.9em; color: white;">
                            Category: ${performer.AdCategory}
                        </p>
                        <p style="margin: 0; font-size: 0.8em; color: #ccc;">${performer.Address || 'No address'}</p>
                        <p style="margin: 0; font-size: 0.8em; color: #ccc;">Event Date: ${new Date(performer.EventPerformerDate).toLocaleDateString() || 'N/A'}</p>
                        <p style="margin: 0; font-size: 0.8em; color: ${performer.isHappeningNow ? 'lightgreen' : '#ccc'};">Status: ${performer.statusMessage}</p>
                    </div>
                `;

                // --- MODIFIED: Attach click listener to show individual performer details ---
                performerDiv.onclick = () => {
                    showPerformerDetails(performer); // Pass the entire performer object
                };

                dynamicPerformersContainer.appendChild(performerDiv);
            });

        } else if (data.data && data.data.length === 0) {
            dynamicPerformersContainer.innerHTML = `<p>No performers found for "${adCategory}".</p>`;
        } else {
            dynamicPerformersContainer.innerHTML = '<p style="color:red;">Failed to load performers for this category.</p>';
            console.error('API response error:', data.message || 'Unknown error');
        }
    } catch (error) {
        console.error(`Error fetching performers for category ${adCategory}:`, error);
        dynamicPerformersContainer.innerHTML = '<p style="color:red;">Error loading performers. Please check server logs.</p>';
    }

    let currentSessionData = { loggedIn: false, isAdmin: false, username: null };
    try {
        const response = await fetch('/session-data', { credentials: 'include' });
        currentSessionData = await response.json();
    } catch (error) {
        console.error('Error re-fetching session data for updateAuthStatus in showPerformersByAdCategoryPage:', error);
    }
    updateAuthStatus(currentSessionData);

    if (currentSessionData.loggedIn) {
        const authStatusDiv = document.getElementById('auth-status');
        if (authStatusDiv) {
            const logoutBtn = document.getElementById('logout-btn');
            if (logoutBtn) {
                logoutBtn.remove();
            }
        }
    }
}


// --- NEW FUNCTION: showPerformerDetails(performer) ---
// Displays detailed info for a single performer/event.
async function showPerformerDetails(performer) {
    const isBookablePerformer = performer.bookable === 1 || performer.bookable === true;

    // Contact text adapts based on bookable status
    const contactActionText = isBookablePerformer ? 'Contact for Booking' : 'Contact Event Organizer';

    // --- Conditional Button HTML ---
    let actionButtonHtml = '';
    if (isBookablePerformer) {
        actionButtonHtml = `
            <button class="menu-button1" style="background: green; color: white; border-color: green;"
                    onclick="showSentScreen('Booking request for ${performer.EventPerformerName} has been sent!')">
                Book ${performer.EventPerformerName}
            </button>
        `;
    } else {
        actionButtonHtml = `
            <button class="menu-button1" style="background: #ff3c00; color: white; border-color: #ff3c00;"
                    onclick="showSentScreen('RSVP/Ticket request for ${performer.EventPerformerName} has been sent!')">
                RSVP / Buy Tickets
            </button>
        `;
    }


    const detailsPageContent = `
        <section class="backgrd" style="background: linear-gradient(white, #ff3c00ad); padding: 20px; min-height: 80vh;">
            <header style="width:100%" id="performer-details-header">
                <!-- Back button to go back to the list of performers in the same category -->
                <a class="menu-button" style="width:auto" onclick="showPerformersByAdCategoryPage('${performer.AdCategory}')">Back to Performers</a>
                <center>
                    <h1 style="font-size: 50px;">${performer.EventPerformerName}</h1>
                    <strong><p style="color: black">${performer.AdCategory}</p></strong>
                </center>
            </header>

            <section class="business-menu" style="min-height: 50vh; padding: 20px;">
                <center>
                    <!-- Action Links for Profile, Contact, Music Updates -->
                    <div style="margin-bottom: 20px;">
                        <a href="#" style="color: black; margin: 0 10px; text-decoration: underline;"
                           onclick="showMessageModal('Profile', 'This would navigate to a dedicated profile page for ${performer.EventPerformerName}.')">View Profile</a> |

                        <a href="#" style="color: black; margin: 0 10px; text-decoration: underline;"
                           onclick="showMessageModal('Contact', '${performer.EventPerformerName} can be contacted at ${performer.Email} or ${performer.PhoneNumber}.')">${contactActionText}</a> |

                        <a href="#" style="color: black; margin: 0 10px; text-decoration: underline;"
                           id="music-updates-link">Music/Event Updates</a>
                    </div>

                    <img class="order-image" src="${performer.EventPerformerImageURL || 'https://placehold.co/200x200/cccccc/ffffff?text=No+Image'}" alt="${performer.EventPerformerName}" style="max-width: 90%; height: auto; border-radius: 10px;"><br><br>

                    <p style="color: white; text-align: left; max-width: 600px; margin: 0 auto 10px;"><strong>Address:</strong> ${performer.Address || 'N/A'}</p>
                    <p style="color: white; text-align: left; max-width: 600px; margin: 0 auto 10px;"><strong>Email:</strong> ${performer.Email || 'N/A'}</p>
                    <p style="color: white; text-align: left; max-width: 600px; margin: 0 auto 10px;"><strong>Phone:</strong> ${performer.PhoneNumber || 'N/A'}</p>
                    <p style="color: white; text-align: left; max-width: 600px; margin: 0 auto 10px;"><strong>Event Date:</strong> ${new Date(performer.EventPerformerDate).toLocaleDateString('en-ZA', { year: 'numeric', month: 'long', day: 'numeric' }) || 'N/A'}</p>
                    <p style="color: white; text-align: left; max-width: 600px; margin: 0 auto 20px;"><strong>Time:</strong> ${performer.OpenFrom || 'N/A'} - ${performer.OpenTill || 'N/A'}</p>
                    <p style="color: white; text-align: left; max-width: 600px; margin: 0 auto 20px;"><strong>Registered By:</strong> ${performer.users || 'N/A'}</p>

                    <!-- --- MODIFIED: Dynamically render the action button HTML --- -->
                    ${actionButtonHtml}<br><br><br>

                    <!-- Container for dynamically loaded music/event updates -->
                    <div id="performer-menu-items-container" style="max-width: 600px; margin: 20px auto; background: rgba(255,255,255,0.1); padding: 15px; border-radius: 8px;">
                        <h3 style="color: white; text-align: center;">Music & Event Offerings</h3>
                        <p style="color: #ccc; text-align: center;">Click "Music/Event Updates" above to load offerings.</p>
                    </div>

                </center>
            </section>

            <section class="end">
                <div class="last-text">
                    <p>&copy;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
                </div>
                <div class="top">
                    <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
                </div>
            </section>
        </section>
    `;

    renderPageLayout(detailsPageContent);

    const menuItemsContainer = document.getElementById('performer-menu-items-container');
    const musicUpdatesLink = document.getElementById('music-updates-link');

    if (musicUpdatesLink) {
        musicUpdatesLink.addEventListener('click', async (event) => {
            event.preventDefault();
            menuItemsContainer.innerHTML = '<p style="color: #ccc; text-align: center;">Fetching offerings...</p>';
            try {
                const response = await fetch(`/api/performer-menu-items?performerName=${encodeURIComponent(performer.EventPerformerName)}`, { credentials: 'include' });
                const data = await response.json();

                if (data.success && data.data && data.data.length > 0) {
                    menuItemsContainer.innerHTML = '<h3 style="color: white; text-align: center;">Music & Event Offerings</h3>';
                    data.data.forEach(item => {
                        const itemDiv = document.createElement('div');
                        itemDiv.style = `
                            background: rgba(0,0,0,0.5);
                            padding: 10px;
                            margin-bottom: 10px;
                            border-radius: 5px;
                            display: flex;
                            align-items: center;
                            justify-content: space-between;
                        `;
                        const itemImageUrl = item.ItemImageUrl ? `/uploads/${item.ItemImageUrl}` : 'https://placehold.co/50x50/cccccc/ffffff?text=Item';
                        itemDiv.innerHTML = `
                            <div style="display: flex; align-items: center;">
                                <img src="${itemImageUrl}" alt="${item.MenuItem}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 3px; margin-right: 10px;">
                                <div>
                                    <p style="margin: 0; color: white;">${item.MenuItem}</p>
                                    ${item.Price ? `<p style="margin: 0; font-size: 0.9em; color: #ff3c00;">R${parseFloat(item.Price).toFixed(2)}</p>` : ''}
                                </div>
                            </div>
                            ${item.SongDownloadURL ? `<a href="${item.SongDownloadURL}" target="_blank" class="menu-button" style="padding: 5px 10px; background: #555;">Download Song</a>` : ''}
                        `;
                        menuItemsContainer.appendChild(itemDiv);
                    });
                } else {
                    menuItemsContainer.innerHTML = '<h3 style="color: white; text-align: center;">Music & Event Offerings</h3><p style="color: #ccc; text-align: center;">No specific offerings or music updates available.</p>';
                }
            } catch (error) {
                console.error('Error fetching performer menu items:', error);
                menuItemsContainer.innerHTML = '<h3 style="color: white; text-align: center;">Music & Event Offerings</h3><p style="color:red; text-align: center;">Error loading offerings.</p>';
            }
        });
    }

    let currentSessionData = { loggedIn: false, isAdmin: false, username: null };
    try {
        const response = await fetch('/session-data', { credentials: 'include' });
        currentSessionData = await response.json();
    } catch (error) {
        console.error('Error re-fetching session data for updateAuthStatus in showPerformerDetails:', error);
    }
    updateAuthStatus(currentSessionData);

    const globalRegisterBusinessButton = document.getElementById('register-business-btn');
    if (globalRegisterBusinessButton) {
        globalRegisterBusinessButton.removeEventListener('click', showRegisterBusinessPage);
        globalRegisterBusinessButton.addEventListener('click', () => {
            showRegisterBusinessAdPage({});
        });
    }
}

// =========================================================
// SCRIPT.JS - Frontend Code (Updated showServices function - Links instead of Buttons)
// =========================================================

// Ensure mainPage, renderPageLayout, updateAuthStatus, showMessageModal are defined.

async function showServices() {
    const servicesPageContent = `
        <section style="background: linear-gradient(rgb(243, 234, 234), #42231aad); padding: 20px; min-height: 80vh;">
            <header style="width:100%" id="services-page-header">
                <a class="menu-button" style="width:auto" onclick="mainPage()">Back</a>
                <center><h1 style="font-size: 30px;">NOTIFICATIONS</h1>
                    <strong><p style="color: black">Services Available</p></strong>
                </center>
            </header>

            <section class="business-menu" style="min-height: 50vh;">
                <center>
                    <p id="servicesMessage" style="color: red; margin-bottom: 15px;"></p>
                    <div id="business-supply-buttons-container" style="width: 100%; max-width: 600px; padding-top: 20px;">
                        <p style="color: black;">Loading service types...</p>
                    </div>
                </center>
            </section>

            <section class="end">
                <div class="last-text">
                    <p>&copy;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
                </div>
                <div class="top">
                    <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
                </div>
            </section>
        </section>
    `;

    renderPageLayout(servicesPageContent);

    const businessSupplyButtonsContainer = document.getElementById('business-supply-buttons-container');
    const servicesMessage = document.getElementById('servicesMessage');
    let currentLoggedInUsername = null; // For session check

    // Fetch session data
    try {
        const sessionResponse = await fetch('/session-data', { credentials: 'include' });
        const sessionData = await sessionResponse.json();
        updateAuthStatus(sessionData);
        if (sessionData.loggedIn) {
            currentLoggedInUsername = sessionData.username;
        } else {
            servicesMessage.textContent = 'You must be logged in to view services.';
            servicesMessage.style.color = 'red';
            businessSupplyButtonsContainer.innerHTML = '<p style="color:black;">Please log in to view services.</p>';
            return;
        }
    } catch (err) {
        console.error('Session fetch error in showServices:', err);
        servicesMessage.textContent = 'Error retrieving session data.';
        servicesMessage.style.color = 'red';
        return;
    }

    // Fetch and display business supply names with pending counts
    try {
        const response = await fetch('/api/business-supply-pending-counts', { credentials: 'include' });
        const data = await response.json();

        if (data.success && data.data && data.data.length > 0) {
            businessSupplyButtonsContainer.innerHTML = ''; // Clear loading message

            data.data.forEach(item => {
                const link = document.createElement('a'); // Changed to <a> tag
                link.href = "#"; // Prevent default navigation
                link.style = `
                    display: block;
                    width: 100%;
                    max-width: 350px; /* Adjust width as needed */
                    color: black; /* Changed from white to black as per screenshot suggestion */
                    text-decoration: underline; /* Make it look like a link */
                    padding: 10px 0;
                    margin-bottom: 10px; /* Spacing between links */
                    font-size: 1.2em; /* Adjust font size for readability */
                    cursor: pointer;
                `;
                // Display name and count, making count bold/distinct
                link.innerHTML = `${item.BusinessSupplyName} <strong style="color: #ff3c00;">(${item.PendingRequestCount})</strong>`;
                link.onclick = (event) => {
                    event.preventDefault(); // Prevent default link behavior
                    showCategoryRequestsPage(item.BusinessSupplyName);
                };
                businessSupplyButtonsContainer.appendChild(link);
            });
        } else {
            businessSupplyButtonsContainer.innerHTML = '<p style="color:black;">No business types with pending requests found.</p>';
        }
    } catch (error) {
        console.error('Error fetching business supply pending counts:', error);
        servicesMessage.textContent = 'Error loading service types. Please check server logs.';
        servicesMessage.style.color = 'red';
    }
}

// =========================================================
// SCRIPT.JS - Frontend Code (NEW showCategoryRequestsPage function)
// =========================================================

async function showCategoryRequestsPage(businessSupplyName) {
    const pageTitle = `Requests for ${businessSupplyName}`;

    const requestsPageContent = `
        <section style="background: linear-gradient(rgb(214, 22, 22), #ff3c00ad); padding: 20px; min-height: 80vh;">
            <header style="width:100%" id="requests-category-page-header">
                <a class="menu-button" style="width:auto" onclick="showServices()">Back to Service Types</a>
                <center>
                    <strong><p style="color: black">${pageTitle}</p></strong>
                </center>
            </header>

            <section class="business-menu" style="min-height: 50vh;">
                <center>
                    <p id="requestsMessage" style="color: red; margin-bottom: 15px;"></p>
                    <div id="requests-list-container" style="width: 100%; max-width: 800px; text-align: left;">
                        <p style="color: white;">Loading requests for ${businessSupplyName}...</p>
                    </div>
                </center>
            </section>

            <section class="end">
                <div class="last-text">
                    <p>&copy;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
                </div>
                <div class="top">
                    <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
                </div>
            </section>
        </section>
    `;

    renderPageLayout(requestsPageContent);

    const requestsListContainer = document.getElementById('requests-list-container');
    const requestsMessage = document.getElementById('requestsMessage');
    let currentLoggedInUsername = null; // To store the logged-in user's name

    // Fetch session data (essential for update actions)
    try {
        const sessionResponse = await fetch('/session-data', { credentials: 'include' });
        const sessionData = await sessionResponse.json();
        updateAuthStatus(sessionData);
        if (sessionData.loggedIn) {
            currentLoggedInUsername = sessionData.username;
        } else {
            requestsMessage.textContent = 'You must be logged in to manage requests.';
            requestsMessage.style.color = 'red';
            requestsListContainer.innerHTML = '<p style="color:white;">Please log in to manage requests.</p>';
            return;
        }
    } catch (err) {
        console.error('Session fetch error in showCategoryRequestsPage:', err);
        requestsMessage.textContent = 'Error retrieving session data.';
        requestsMessage.style.color = 'red';
        return;
    }

    // Function to fetch and display requests for the selected BusinessSupplyName
    async function fetchAndDisplayRequestsForCategory() {
        requestsListContainer.innerHTML = '<p style="color: white;">Fetching requests...</p>';
        requestsMessage.textContent = ''; // Clear previous messages

        try {
            // Fetch requests using the new backend API
            const response = await fetch(`/api/requests-by-business-supply-name?businessSupplyName=${encodeURIComponent(businessSupplyName)}`, { credentials: 'include' });
            const data = await response.json();

            if (data.success && data.data && data.data.length > 0) {
                // Group requests by SupplyCategory (from tblRequest itself)
                const requestsBySupplyCategory = data.data.reduce((acc, request) => {
                    const category = request.SupplyCategory || 'Uncategorized';
                    if (!acc[category]) {
                        acc[category] = [];
                    }
                    acc[category].push(request);
                    return acc;
                }, {});

                requestsListContainer.innerHTML = ''; // Clear loading message

                // Iterate over grouped categories and display them
                for (const supplyCategory in requestsBySupplyCategory) {
                    const categoryDiv = document.createElement('div');
                    categoryDiv.style = `
                        margin-bottom: 30px;
                        padding: 15px;
                        background: rgba(0,0,0,0.5);
                        border-radius: 10px;
                    `;
                    categoryDiv.innerHTML = `
                        <h3 style="color: white; border-bottom: 2px solid #ff3c00; padding-bottom: 10px; margin-bottom: 20px;">
                            Supply Category: ${supplyCategory}
                        </h3>
                        <div id="requests-for-supply-${supplyCategory.replace(/\s/g, '-')}" style="width: 100%;"></div>
                    `;
                    requestsListContainer.appendChild(categoryDiv);

                    const currentSupplyCategoryRequestsContainer = categoryDiv.querySelector(`#requests-for-supply-${supplyCategory.replace(/\s/g, '-')}`);

                    requestsBySupplyCategory[supplyCategory].forEach(request => {
                        const requestDiv = document.createElement('div');
                        requestDiv.style = `
                            background: rgba(255,255,255,0.1);
                            color: white;
                            padding: 15px;
                            margin-bottom: 15px;
                            border-radius: 8px;
                            border: 1px solid ${request.Accepted ? 'lightgreen' : '#ff3c00'};
                            display: flex;
                            flex-direction: column;
                            gap: 10px;
                        `;
                        requestDiv.setAttribute('data-request-id', request.RequestID);

                        const dateTime = new Date(request.DateTime).toLocaleDateString('en-ZA', {
                            year: 'numeric', month: 'long', day: 'numeric',
                            hour: '2-digit', minute: '2-digit'
                        });

                        requestDiv.innerHTML = `
                            <p style="margin: 0;"><strong>Job:</strong> ${request.JobDescription || 'N/A'}</p>
                            <p style="margin: 0;"><strong>Location:</strong> ${request.Location || 'N/A'}</p>
                            <p style="margin: 0;"><strong>Date/Time:</strong> ${dateTime}</p>
                            <p style="margin: 0;"><strong>Sent By:</strong> ${request.userSentFrom || 'N/A'}</p>
                            <p style="margin: 0; color: ${request.Accepted ? 'lightgreen' : 'red'};">
                                <strong>Status:</strong> ${request.Accepted ? `Accepted by ${request.userAccepted || 'Unknown'}` : 'Pending'}
                            </p>
                            <div style="display: flex; gap: 10px; margin-top: 10px;">
                                ${!request.Accepted ? `
                                    <button class="btn accept-btn" style="background: green; color: white; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer;"
                                            data-request-id="${request.RequestID}">Accept</button>
                                    <button class="btn ignore-btn" style="background: #dc3545; color: white; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer;"
                                            data-request-id="${request.RequestID}">Ignore</button>
                                ` : ''}
                            </div>
                        `;
                        currentSupplyCategoryRequestsContainer.appendChild(requestDiv);
                    });
                }

                // Attach event listeners to Accept/Ignore buttons after rendering
                document.querySelectorAll('.accept-btn').forEach(button => {
                    button.addEventListener('click', async (event) => {
                        const requestId = event.target.getAttribute('data-request-id');
                        await handleAcceptReject(requestId, true); // true for accept
                    });
                });

                document.querySelectorAll('.ignore-btn').forEach(button => {
                    button.addEventListener('click', async (event) => {
                        const requestId = event.target.getAttribute('data-request-id');
                        await handleAcceptReject(requestId, false); // false for ignore
                    });
                });

            } else if (data.data && data.data.length === 0) {
                requestsListContainer.innerHTML = '<p style="color:white;">No requests found for this business supply type.</p>';
            } else {
                requestsMessage.textContent = data.message || 'Failed to load requests.';
                requestsMessage.style.color = 'red';
            }
        } catch (error) {
            console.error('Error fetching requests by business supply name:', error);
            requestsMessage.textContent = 'Error loading requests. Please check server logs.';
            requestsMessage.style.color = 'red';
        }
    }

    // Function to handle Accept/Reject actions (re-used from previous showJobs logic)
    async function handleAcceptReject(requestId, accepted) {
        requestsMessage.textContent = 'Processing...';
        requestsMessage.style.color = 'orange';

        if (!currentLoggedInUsername) {
            requestsMessage.textContent = 'Error: No logged-in user to process request.';
            requestsMessage.style.color = 'red';
            return;
        }

        try {
            const response = await fetch(`/api/requests/${requestId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    accepted: accepted,
                    userAccepted: accepted ? currentLoggedInUsername : null
                }),
                credentials: 'include'
            });
            const result = await response.json();

            if (response.ok) {
                requestsMessage.textContent = result.message || `Request ${accepted ? 'accepted' : 'ignored'} successfully!`;
                requestsMessage.style.color = 'green';
                fetchAndDisplayRequestsForCategory(); // Re-fetch and display to update UI
            } else {
                requestsMessage.textContent = result.message || `Failed to ${accepted ? 'accept' : 'ignore'} request.`;
                requestsMessage.style.color = 'red';
            }
        } catch (error) {
            console.error(`Error handling request ${requestId}:`, error);
            requestsMessage.textContent = 'Unexpected error during request update.';
            requestsMessage.style.color = 'red';
        }
    }

    // Initial fetch and display of requests for the specific business supply type
    fetchAndDisplayRequestsForCategory();
}

function request() {
    var selectElement = document.getElementById("request");
    const jobselected = selectElement.value;

    selectElement = document.getElementById("location");
    const locationselected = selectElement.value;

    selectElement = document.getElementById("schedule");
    const dateselected = selectElement.value;

    
  
    switch (jobselected) {
      case "transport":
         transportJob++;
         Jobs.push({ job: jobselected, location: locationselected, date: dateselected });
        
         showSentScreen();
        break;
      case "construction":
          constructionJob++;
          Jobs.push({ job: jobselected, location: locationselected, date: dateselected });
          //alert('Your request has been sent, await feedback from receiving company');
          showSentScreen();
        break;
        case "beauty":
          beautyJob++;
          Jobs.push({ job: jobselected, location: locationselected, date: dateselected });
          //alert('Your request has been sent, await feedback from receiving company');
          showSentScreen();
        break;
        case "cleaning":
          cleaningJob++;
          Jobs.push({ job: jobselected, location: locationselected, date: dateselected });
          //alert('Your request has been sent, await feedback from receiving company');
          showSentScreen();
        break;
        case "catering":
          cateringJob++;
          Jobs.push({ job: jobselected, location: locationselected, date: dateselected });
          showSentScreen();
        break;
     
      default:
         alert("nothing was selected");
        break;
    }
    
    console.log("Selected value:", selectedValue); 
      
}
function showThumbsUp() {
    const thumbsUpContainer = document.getElementById('thumbs-up-container');
    thumbsUpContainer.style.display = 'block';

    // Hide the GIF after 2 seconds
    setTimeout(() => {
        thumbsUpContainer.style.display = 'none';
    }, 2000);
}





// =========================================================
// SCRIPT.JS - Frontend Code
// =========================================================

async function requestPage() {
    const requestPageContent = `
        <section style="background: linear-gradient(rgb(214, 22, 22), #ff3c00ad); padding: 20px; min-height: 80vh;">
            <header style="width:100%" id="request-page-header">
                <a class="menu-button" style="width:auto" onclick="mainPage()">Back</a>
                <center><h1 style="font-size: 50px;">BUSINESS</h1>
                    <strong><p style="color: black">TENDER REQUEST</p></strong>
                </center>
            </header>

            <section class="business-menu" style="min-height: 50vh;">
                <center>
                    <form id="requestForm" class="sign-form" style="background: rgba(0,0,0,0.7); color: white; padding: 30px; border-radius: 10px; max-width: 600px;">
                        <p id="requestMessage" style="color: red; margin-bottom: 15px;"></p>

                        <h4 style="width: 100%; text-align: left;">BUSINESS SUPPLY TYPE</h4>
                        <select name="businessSupplyName" id="businessSupplyName" class="enter-form" required style="background:white; color:black;">
                            <option value="">Loading business types...</option>
                        </select><br><br>

                        <h4 style="width: 100%; text-align: left;">SUPPLY CATEGORY</h4>
                        <div id="supply-category-dropdown-container" style="display: none;">
                            <select name="supplyCategory" id="supplyCategory" class="enter-form" required style="background:white; color:black;">
                                <option value="">-- Select Supply Category --</option>
                            </select>
                        </div>
                        <br><br>

                        <h4 style="width: 100%; text-align: left;">JOB DESCRIPTION</h4>
                        <textarea id="jobDescription" name="jobDescription" class="enter-form" placeholder="e.g., Need 5 tons of cement delivered by 3 PM" rows="3" required></textarea><br><br>

                        <h4 style="width: 100%; text-align: left;">LOCATION</h4>
                        <input type="text" id="location" name="location" class="enter-form" placeholder="e.g., Cape Town, SA" required><br><br>
                        <!-- Original was a select, but if it's a specific job location, text input is more flexible -->

                        <h4 style="width: 100%; text-align: left;">DATE AND TIME</h4>
                        <input type="datetime-local" name="dateTime" id="dateTime" class="enter-form" style="background:white; color:black;" required><br><br>

                        <button type="submit" class="btn">SUBMIT REQUEST</button>
                    </form>
                </center>
            </section>

            <section class="end">
                <div class="last-text">
                    <p>&copy;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
                </div>
                <div class="top">
                    <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
                </div>
            </section>
        </section>
    `;

    renderPageLayout(requestPageContent);

    const businessSupplyNameDropdown = document.getElementById('businessSupplyName');
    const supplyCategoryDropdownContainer = document.getElementById('supply-category-dropdown-container');
    const supplyCategoryDropdown = document.getElementById('supplyCategory');
    const requestForm = document.getElementById('requestForm');
    const requestMessage = document.getElementById('requestMessage');
    let currentLoggedInUsername = null; // To store the logged-in user's name


    // Fetch session data early to get username
    try {
        const sessionResponse = await fetch('/session-data', { credentials: 'include' });
        const sessionData = await sessionResponse.json();
        updateAuthStatus(sessionData); // Update header
        if (sessionData.loggedIn) {
            currentLoggedInUsername = sessionData.username; // Store username
        } else {
            showMessageModal('Authentication Required', 'You must be logged in to make a request.');
            // Optionally redirect to login or home page:
            // window.location.hash = '#login';
            return; // Stop execution if not logged in
        }
    } catch (err) {
        console.error('Session fetch error:', err);
        showMessageModal('Error', 'Failed to retrieve session data. Please try logging in again.');
        return; // Stop execution on error
    }


    // Function to load Business Supply Names
    async function loadBusinessSupplyNames() {
        try {
            const response = await fetch('/api/business-supply-names', { credentials: 'include' });
            const data = await response.json();
            businessSupplyNameDropdown.innerHTML = '<option value="">-- Select Business Supply Type --</option>';
            if (data.success && data.data.length > 0) {
                data.data.forEach(name => {
                    const option = document.createElement('option');
                    option.value = name;
                    option.textContent = name;
                    businessSupplyNameDropdown.appendChild(option);
                });
            } else {
                businessSupplyNameDropdown.innerHTML = '<option value="">No business types found</option>';
            }
        } catch (err) {
            console.error('Error loading business supply names:', err);
            businessSupplyNameDropdown.innerHTML = '<p style="color:red;">Error loading types.</p>';
        }
    }

    // Function to load Supply Categories based on selected Business Supply Name
    async function loadSupplyCategories(selectedBusinessSupplyName) {
        if (!selectedBusinessSupplyName) {
            supplyCategoryDropdownContainer.style.display = 'none';
            supplyCategoryDropdown.innerHTML = '<option value="">-- Select Supply Category --</option>';
            return;
        }

        try {
            const response = await fetch(`/api/supply-categories?businessSupplyName=${encodeURIComponent(selectedBusinessSupplyName)}`, { credentials: 'include' });
            const data = await response.json();

            supplyCategoryDropdown.innerHTML = '<option value="">-- Select Supply Category --</option>';
            if (data.success && data.data.length > 0) {
                data.data.forEach(category => {
                    const option = document.createElement('option');
                    option.value = category;
                    option.textContent = category;
                    supplyCategoryDropdown.appendChild(option);
                });
                supplyCategoryDropdownContainer.style.display = 'block'; // Show the dropdown
            } else {
                supplyCategoryDropdownContainer.style.display = 'none'; // Hide if no categories
                supplyCategoryDropdown.innerHTML = '<option value="">No categories found</option>';
            }
        } catch (err) {
            console.error('Error loading supply categories:', err);
            supplyCategoryDropdownContainer.style.display = 'none';
            supplyCategoryDropdown.innerHTML = '<p style="color:red;">Error loading categories.</p>';
        }
    }

    // Event listener for the Business Supply Name dropdown
    businessSupplyNameDropdown.addEventListener('change', (event) => {
        const selectedName = event.target.value;
        loadSupplyCategories(selectedName);
    });

    // Initial load of business supply names
    loadBusinessSupplyNames();

    // Form submission handler
    requestForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        requestMessage.textContent = '';
        requestMessage.style.color = 'red';

        if (!currentLoggedInUsername) {
            requestMessage.textContent = 'You must be logged in to submit a request.';
            return;
        }

        const formData = new FormData(requestForm);

        // Add the sender's username to form data
        formData.append('userSentFrom', currentLoggedInUsername);
        // Accepted is default FALSE, no need to send from frontend on initial request

        try {
            const response = await fetch('/api/submit-request', { // New API endpoint
                method: 'POST',
                body: formData
            });
            const result = await response.json();

            if (response.ok) {
                requestMessage.style.color = 'green';
                requestMessage.textContent = result.message || 'Request submitted successfully!';
                requestForm.reset(); // Clear the form
                // Reset dependent dropdowns
                supplyCategoryDropdown.innerHTML = '<option value="">-- Select Supply Category --</option>';
                supplyCategoryDropdownContainer.style.display = 'none';
            } else {
                requestMessage.textContent = result.message || 'Failed to submit request.';
            }
        } catch (err) {
            console.error('Request submission error:', err);
            requestMessage.textContent = 'Unexpected error during request submission. Check console for details.';
        }
    });

    // Update authentication status in the header (if your renderPageLayout doesn't handle it already)
    // This is often redundant if updateAuthStatus is called after renderPageLayout.
    // Keeping it here for completeness based on previous patterns.
    try {
        const sessionResponse = await fetch('/session-data', { credentials: 'include' });
        const sessionData = await sessionResponse.json();
        updateAuthStatus(sessionData);
    } catch (err) {
        console.error('Session fetch error in requestPage:', err);
    }
}

function showCatering() {

    document.getElementById("bodycontent").innerHTML=`
    <section style="background: linear-gradient(white, #ff3c00ad);">
    <header style="width:100%" id="#">
   <a class="menu-button" style="width:auto" onclick="businessSupply()">Back</a>
        <center><a href=#><img src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
         <strong><p style="color: black">Catering Services</p></strong>
        </center>
         
    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <form action="#" method="get">
                <button class="menu-button" onclick="showfastFoods()">Fast-Foods</button><br></br>
                <button class="menu-button">Restaurants</button><br></br>
                <button class="menu-button">Chisanyamas</button><br></br>
                <button class="menu-button">Bakeries</button><br></br>
                <button class="menu-button">Mobile Kitchens</button><br></br>
                <button class="menu-button">Catering Suppliers</button><br></br>
            </form>
        </center>
    </section>
    
     <section  class="end">
    <div class="last-text">
    <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
    </div>

    <div class="top">
        <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
    </div>
</section>
</section>
    `;
    
}

function showfastFoods() {

    document.getElementById("bodycontent").innerHTML=`
    <section style="background: linear-gradient(white, #ff3c00ad);">
    <header style="width:100%" id="#">
   <a class="menu-button" style="width:auto" onclick="showCatering()">Back</a>
        <center><a href=#><img src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
         <strong><p style="color: black">Catering Services</p></strong>
        </center>
         
    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <form action="#" method="get">
                <button class="menu-button">Italian Boy<span style="color: green; font-size: 15px;">  Open.</span></button><br></br>
                <button class="menu-button">Dipitseng<span style="color: green; font-size: 15px;">  Open.</button><br></br>
                <button class="menu-button" onclick="showAkwande()">Akwande Lifestyle<span style="color: green; font-size: 15px;">  Open.</button><br></br>
                <button class="menu-button">Dee's Kota<span style="color: green; font-size: 15px;">  Open.</button><br></br>
                <button class="menu-button">Tities Fast Food<span style="color: green; font-size: 15px;">  Open.</button><br></br>
                <button class="menu-button">Flora's Cakes<span style="color: green; font-size: 15px;">  Open.</button><br></br>
            </form>
        </center>
    </section>
    
     <section  class="end">
    <div class="last-text">
    <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
    </div>

    <div class="top">
        <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
    </div>
</section>
</section>
    `;
    
}

function showAkwande() {

    document.getElementById("bodycontent").innerHTML=`
    <section style="background: linear-gradient(rgb(214, 22, 22), #ff3c00ad);">
    <header style="width:100%" id="#">
        <a class="menu-button" style="width:auto" onclick="showfastFoods()">Back</a>
        <center><h1 style="font-size: 50px;">Akwande Lifestyle</h1> 
            <strong><p style="color: black">Catering Services</p></strong>
        </center>

    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <a onclick="alert('This will take you to the contact page')">Contact</a> | 
            <a onclick="alert('This will take you to the Profile Page')">View Profile</a><br>
            <img class="order-image" src="img/burger.jpg" alt=""><br></br>
            <a class="menu-button1" onclick="showSentScreen()">Request Order</a>
            <a class="menu-button1">View Pricelist</a>

        </center>
       
    </section>
       
       

    <section  class="end">
        <div class="last-text">
        <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
        </div>
    
        <div class="top">
            <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
        </div>
    </section>
</section>
    
    `;
    
}

function showTransportation() {

    document.getElementById("bodycontent").innerHTML=`
    <section style="background: linear-gradient(white, #ff3c00ad);">
    <header style="width:100%" id="#">
   <a class="menu-button" style="width:auto" onclick="businessSupply()">Back</a>
        <center><a href=#><img src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
         <strong><p style="color: black">Transport Services</p></strong>
        </center>
         
    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <form action="#" method="get">
                <button class="menu-button" onclick="showlocalDeliveries()">Local Deliveries</button><br></br>
                <button class="menu-button">Goods Removal</button><br></br>
                <button class="menu-button" >Local Shuttles</button><br></br>
                <button class="menu-button">Water and Sand Supply</button><br></br>
                <button class="menu-button">Staff Transport</button><br></br>
                <button class="menu-button">Emergency Transport</button><br></br>
            </form>
        </center>
    </section>
    
     <section  class="end">
    <div class="last-text">
    <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
    </div>

    <div class="top">
        <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
    </div>
</section>
</section>
    `;
    
}

function showlocalDeliveries() {

    document.getElementById("bodycontent").innerHTML=`
    <section style="background: linear-gradient(white, #ff3c00ad);">
    <header style="width:100%" id="#">
   <a class="menu-button" style="width:auto" onclick="showTransportation()">Back</a>
        <center><a href=#><img src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
         <strong><p style="color: black">Local Deliveries</p></strong>
        </center>
         
    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <form action="#" method="get">
                <button class="menu-button">Busquets</button><br></br>
                <button class="menu-button" onclick="showR8M()">RBM Associated Logistics</button><br></br>
                <button class="menu-button">Moja Deliveries</button><br></br>
                <button class="menu-button">Msiza Integrated</button><br></br>
                <button class="menu-button">PRP 555 Transport</button><br></br>
                <button class="menu-button">Green Scorpion</button><br></br>
            </form>
        </center>
    </section>
    
     <section  class="end">
    <div class="last-text">
    <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
    </div>

    <div class="top">
        <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
    </div>
</section>
</section>
    `;
    
}

function showR8M() {

    document.getElementById("bodycontent").innerHTML=`
    <section style="background: linear-gradient(rgb(214, 22, 22), #ff3c00ad);">
    <header style="width:100%" id="#">
        <a class="menu-button" style="width:auto" onclick="showlocalDeliveries()">Back</a>
        <center><h1 style="font-size: 50px;">RBM ASSOCIATED LOGISTICS</h1> 
            <strong><p style="color: black">Transportation Services</p></strong>
        </center>

    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <a onclick="alert('This will take you to the contact page')">Contact</a> | 
            <a onclick="alert('This will take you to the Profile Page')">View Profile</a> | 
            <a onclick="alert('Choose a date to schedule in')">Schedule</a><br>
            <img class="order-image" src="img/r8m.jpg" alt=""><br></br>
            <a class="menu-button1" onclick="showSentScreen()">Request Transport</a><br></br>
            <a class="menu-button1">View Transportation Pricelist</a>

        </center>
       
    </section>
       
       

    <section  class="end">
        <div class="last-text">
        <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
        </div>
    
        <div class="top">
            <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
        </div>
    </section>
</section>
    
    `;
}

function showZakesHairStudio() {

    document.getElementById("bodycontent").innerHTML=`
    <section style="background: linear-gradient(rgb(214, 22, 22), #ff3c00ad);">
    <header style="width:100%" id="#">
        <a class="menu-button" style="width:auto" onclick="showBarbers()">Back</a>
        <center><h1 style="font-size: 50px;">Zakes Hair Studio</h1> 
            <strong><p style="color: black">Barber</p></strong>
        </center>

    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <a onclick="alert('This will take you to the Contact Page')">Contact</a> | 
            <a onclick="alert('This will take you to the Profile Page')">View Profile</a> | 
            <a onclick="alert('Choose a date to schedule in')">Schedule</a><br>
            <img class="order-image" src="img/barber.jpg" alt=""><br></br>
            <a class="menu-button1" onclick="showSentScreen()">Book Appointment</a><br></br>
            <a class="menu-button1">View Catalog & Pricelist</a>

        </center>
       
    </section>
       
       

    <section  class="end">
        <div class="last-text">
        <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
        </div>
    
        <div class="top">
            <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
        </div>
    </section>
</section>
    
    `;
}
function showBarbers() {

    document.getElementById("bodycontent").innerHTML=`
    <section style="background: linear-gradient(white, #ff3c00ad);">
    <header style="width:100%" id="#">
   <a class="menu-button" style="width:auto" onclick="showhealth()">Back</a>
        <center><a href=#><img src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
         <strong><p style="color: black">Health & Beauty</p></strong>
        </center>
         
    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <form action="#" method="get">
                <button class="menu-button" onclick="showZakesHairStudio()">Zakes Hair Studio</button><br></br>
                <button class="menu-button">Art King Barber</button><br></br>
                <button class="menu-button">Rozzet Nails</button><br></br>
                <button class="menu-button">Douza's Salon</button><br></br>
                <button class="menu-button">Chock Salon</button><br></br>
                <button class="menu-button">Queeneva</button><br></br>
            </form>
        </center>
    </section>
    
     <section  class="end">
    <div class="last-text">
    <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
    </div>

    <div class="top">
        <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
    </div>
</section>
</section>
    `;
    
}
function showhealth() {

    document.getElementById("bodycontent").innerHTML=`
    <section style="background: linear-gradient(white, #ff3c00ad);">
    <header style="width:100%" id="#">
   <a class="menu-button" style="width:auto" onclick="businessSupply()">Back</a>
        <center><a href=#><img src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
         <strong><p style="color: black">Health & Beauty</p></strong>
        </center>
         
    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <form action="#" method="get">
                <button class="menu-button" onclick="showBarbers()">Barbers</button><br></br>
                <button class="menu-button">Salon's</button><br></br>
                <button class="menu-button">Make-up Artists</button><br></br>
                <button class="menu-button">Spa Treatments</button><br></br>
                <button class="menu-button">Health Products</button><br></br>
                <button class="menu-button">Healthy Lifestyle</button><br></br>
            </form>
        </center>
    </section>
    
     <section  class="end">
    <div class="last-text">
    <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
    </div>

    <div class="top">
        <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
    </div>
</section>
</section>
    `;
    
}
function showKwaNdebele() {
    document.getElementById("bodycontent").innerHTML=`
    <section class="backgrd">
    <header style="width:100%" id="#">
        <a class="menu-button" style="width:auto" onclick="showEvents()">Back</a>
        <center><h1 style="font-size: 50px;">KwaNdebele Festive Friends</h1> 
            <strong><p style="color: black">KFF EVENT</p></strong>
        </center>

    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <a>Trends</a> | 
            <a onclick="alert('This will take you to the Profile Page')">View Profile</a> | 
            <a>Location</a><br>
            <img class="order-image" src="img/club.jpg" alt=""><br></br>
            <a class="menu-button1" onclick="showSentScreen()">Request Bookings</a><br></br>
            <a class="menu-button1">Upcoming Events</a>

        </center>
       
    </section>
       
       

    <section  class="end">
        <div class="last-text">
        <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
        </div>
    
        <div class="top">
            <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
        </div>
    </section>
</section>
    
    `;
}
function showEvents() {

    document.getElementById("bodycontent").innerHTML=`
    <section class="backgrd">
    <header style="width:100%" id="#">
   <a class="menu-button" style="width:auto" onclick="businessAd()">Back</a>
        <center><a href=#><img src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
         <strong><p style="color: black">EVENTS</p></strong>
        </center>
         
    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <form action="#" method="get">
                <button class="menu-button" onclick="showSocial()">Social Events</button><br></br>
                <button class="menu-button">Business Seminars</button><br></br>
                <button class="menu-button">Recreational Events</button><br></br>
                <button class="menu-button">Religious Events</button><br></br>
                <button class="menu-button">Cultural Events</button><br></br>
                <button class="menu-button">Night Prayer Service</button><br></br>
            </form>
        </center>
    </section>
    
     <section  class="end">
    <div class="last-text">
    <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
    </div>

    <div class="top">
        <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
    </div>
</section>
</section>
    `;
    
}
function showSocial() {

    document.getElementById("bodycontent").innerHTML=`
    <section class="backgrd">
    <header style="width:100%" id="#">
   <a class="menu-button" style="width:auto" onclick="showEvents()">Back</a>
        <center><a href=#><img src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
         <strong><p style="color: black">SOCIAL EVENTS</p></strong>
        </center>
         
    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <form action="#" method="get">
                <button class="menu-button">Vintage Events</button><br></br>
                <button class="menu-button" onclick="showKwaNdebele()">KwaNdebele Festive</button><br></br>
                <button class="menu-button">Easter Tournament</button><br></br>
                <button class="menu-button">2K Lifestyle</button><br></br>
                <button class="menu-button">OSWAB events</button><br></br>
                <button class="menu-button">Night Prayer Service</button><br></br>
            </form>
        </center>
    </section>
    
     <section  class="end">
    <div class="last-text">
    <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
    </div>

    <div class="top">
        <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
    </div>
</section>
</section>
    `;
    
}

function showDubai() {
    document.getElementById("bodycontent").innerHTML=`
    <section class="backgrd">
    <header style="width:100%" id="#">
        <a class="menu-button" style="width:auto" onclick="showGuestHouse()">Back</a>
        <center><h1 style="font-size: 50px;">Dubai</h1> 
            <strong><p style="color: black">Guest House</p></strong>
        </center>

    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            
            <a onclick="alert('This will take you to the Profile Page')">View Profile</a> | 
            <a onclick="alert('Dubai Guest House has been alerted and they will contact you shortly')">Contact</a><br>
            <img class="order-image" src="img/dubai.jpg" alt=""><br></br>
            <a class="menu-button1" onclick="showSentScreen()">Book Reservations</a><br></br>
            <a class="menu-button1">View Pricelist</a>

        </center>
       
    </section>
       
       

    <section  class="end">
        <div class="last-text">
        <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
        </div>
    
        <div class="top">
            <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
        </div>
    </section>
</section>
    
    `;
}
function showTravel() {

    document.getElementById("bodycontent").innerHTML=`
    <section class="backgrd">
    <header style="width:100%" id="#">
   <a class="menu-button" style="width:auto" onclick="businessAd()">Back</a>
        <center><a href=#><img src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
         <strong><p style="color: black">EVENTS</p></strong>
        </center>
         
    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <form action="#" method="get">
                <button class="menu-button" onclick="showPubsAndGrills()">Pubs and Grills</button><br></br>
                <button class="menu-button">Lodges</button><br></br>
                <button class="menu-button">Resorts</button><br></br>
                <button class="menu-button" onclick="showGuestHouse()">Guest Houses</button><br></br>
                <button class="menu-button">Bed & Breakfast</button><br></br>
                <button class="menu-button">Holiday INN</button><br></br>
            </form>
        </center>
    </section>
    
     <section  class="end">
    <div class="last-text">
    <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
    </div>

    <div class="top">
        <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
    </div>
</section>
</section>
    `;
    
}
function showPubsAndGrills() {

    document.getElementById("bodycontent").innerHTML=`
    <section class="backgrd">
    <header style="width:100%" id="#">
   <a class="menu-button" style="width:auto" onclick="showTravel()">Back</a>
        <center><a href=#><img src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
         <strong><p style="color: black">Pubs and Grills</p></strong>
        </center>
         
    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <form action="#" method="get">
                <button class="menu-button">Craven A</button><br></br>
                <button class="menu-button">Jimmy's Pub and Grill</button><br></br>
                <button class="menu-button">Florence Palms</button><br></br>
                <button class="menu-button">Enkandla</button><br></br>
                <button class="menu-button">Maiphephi</button><br></br>
                <button class="menu-button">Amongst Us</button><br></br>
            </form>
        </center>
    </section>
    
     <section  class="end">
    <div class="last-text">
    <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
    </div>

    <div class="top">
        <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
    </div>
</section>
</section>
    `;
    
}
function showGuestHouse() {

    document.getElementById("bodycontent").innerHTML=`
    <section class="backgrd">
    <header style="width:100%" id="#">
   <a class="menu-button" style="width:auto" onclick="showTravel()">Back</a>
        <center><a href=#><img src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
         <strong><p style="color: black">Guest Houses</p></strong>
        </center>
         
    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <form action="#" method="get">
                <button class="menu-button" onclick="showDubai()">Dubai</button><br></br>
            </form>
        </center>
    </section>
    
     <section  class="end">
    <div class="last-text">
    <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
    </div>

    <div class="top">
        <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
    </div>
</section>
</section>
    `;
    
}

function showGabbana() {
    document.getElementById("bodycontent").innerHTML=`
    <section class="backgrd">
    <header style="width:100%" id="#">
        <a class="menu-button" style="width:auto" onclick="showDJProducer()">Back</a>
        <center><h1 style="font-size: 50px;">Gabbana</h1> 
            <strong><p style="color: black">DJ and Producer</p></strong>
        </center>

    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <a>Music Updates</a> | 
            <a onclick="alert('This will take you to the Profile Page')">View Profile</a> | 
            <a onclick="alert('Dubai Guest House has been alerted and they will contact you shortly')">Contact</a><br>
            <img class="order-image" src="img/Gabanna.jpg" alt=""><br></br>
            <a class="menu-button1" onclick="showSentScreen()" style="color: green; border-color: green;">Book Gabbana</a><br></br><br></br>
            <a class="menu-button1">Gabbana - Deep Sessions Vol 1</a><br></br>
            <a class="menu-button1">Gabbana - Deep Sessions Vol 2</a><br></br>
            <a class="menu-button1">Gabbana - Deep Sessions Vol 3</a><br></br>
            <a class="menu-button1">Gabbana - Deep Sessions Vol 4</a><br></br>
            
          
        </center>
       
    </section>
       
       

    <section  class="end">
        <div class="last-text">
        <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
        </div>
    
        <div class="top">
            <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
        </div>
    </section>
</section>
    
    `;
}

function showMusic() {

    document.getElementById("bodycontent").innerHTML=`
    <section class="backgrd">
    <header style="width:100%" id="#">
   <a class="menu-button" style="width:auto" onclick="businessAd()">Back</a>
        <center><a href=#><img src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
         <strong><p style="color: black">Local Music</p></strong>
        </center>
         
    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <form action="#" method="get">
                <button class="menu-button">Music Producers</button><br></br>
                <button class="menu-button" onclick="showDJProducer()">DJ and Producer</button><br></br>
                <button class="menu-button">Deejays</button><br></br>
                <button class="menu-button">Artists/Vocalists</button><br></br>
                <button class="menu-button">Collaboration</button><br></br>
                <button class="menu-button">Record Labels</button><br></br>
            </form>
        </center>
    </section>
    
     <section  class="end">
    <div class="last-text">
    <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
    </div>

    <div class="top">
        <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
    </div>
</section>
</section>
    `;
    
}
function showDJProducer() {

    document.getElementById("bodycontent").innerHTML=`
    <section class="backgrd">
    <header style="width:100%" id="#">
   <a class="menu-button" style="width:auto" onclick="showMusic()">Back</a>
        <center><a href=#><img src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
         <strong><p style="color: black">DJ and Producers</p></strong>
        </center>
         
    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <form action="#" method="get">
                <button class="menu-button" onclick="showGabbana()">Gabbana</button><br></br>
                <button class="menu-button">Fatso89</button><br></br>
                <button class="menu-button">KnightSA</button><br></br>
                <button class="menu-button">MabokoSA</button><br></br>
                <button class="menu-button">Saizo Dikota</button><br></br>
                <button class="menu-button">Marcus Deep SA</button><br></br>
            </form>
        </center>
    </section>
    
     <section  class="end">
    <div class="last-text">
    <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
    </div>

    <div class="top">
        <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
    </div>
</section>
</section>
    `;
    
}


async function showNewNotifications() {
    const notificationsPageContent = `
        <section style="background: linear-gradient(rgb(243, 234, 234), #42231aad); padding: 20px; min-height: 80vh;">
            <header style="width:100%" id="notifications-page-header">
                <a class="menu-button" style="width:auto" onclick="mainPage()">Back</a>
                <center><h1 style="font-size: 30px;">NOTIFICATIONS</h1>
                    <strong><p style="color: black">Your Updates</p></strong>
                </center>
            </header>

            <section class="business-menu" style="min-height: 50vh;">
                <center>
                    <p id="notificationsMessage" style="color: red; margin-bottom: 15px;"></p>
                    <div id="notifications-container" style="width: 100%; max-width: 800px; text-align: left; padding-top: 20px;">
                        <p style="color: black;">Loading notifications...</p>
                    </div>
                </center>
            </section>

            <section class="end">
                <div class="last-text">
                    <p>&copy;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
                </div>
                <div class="top">
                    <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
                </div>
            </section>
        </section>
    `;

    renderPageLayout(notificationsPageContent);

    const notificationsContainer = document.getElementById('notifications-container');
    const notificationsMessage = document.getElementById('notificationsMessage');
    let currentLoggedInUsername = null;

    // Fetch session data
    try {
        const sessionResponse = await fetch('/session-data', { credentials: 'include' });
        const sessionData = await sessionResponse.json();
        updateAuthStatus(sessionData);
        if (sessionData.loggedIn) {
            currentLoggedInUsername = sessionData.username;
        } else {
            notificationsMessage.textContent = 'You must be logged in to view notifications.';
            notificationsMessage.style.color = 'red';
            notificationsContainer.innerHTML = '<p style="color:black;">Please log in to view notifications.</p>';
            return;
        }
    } catch (err) {
        console.error('Session fetch error in showNewNotifications:', err);
        notificationsMessage.textContent = 'Error retrieving session data.';
        notificationsMessage.style.color = 'red';
        return;
    }

    // Function to handle Accept/Decline actions (for incoming requests)
    async function handleAcceptReject(requestId, accepted) {
        notificationsMessage.textContent = 'Processing...';
        notificationsMessage.style.color = 'orange';

        if (!currentLoggedInUsername) {
            notificationsMessage.textContent = 'Error: Not logged in.';
            notificationsMessage.style.color = 'red';
            return;
        }

        try {
            const response = await fetch(`/api/requests/${requestId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    accepted: accepted,
                    userAccepted: accepted ? currentLoggedInUsername : null // Set userAccepted if accepted
                }),
                credentials: 'include'
            });
            const result = await response.json();

            if (response.ok) {
                notificationsMessage.textContent = result.message || `Request ${accepted ? 'accepted' : 'declined'} successfully!`;
                notificationsMessage.style.color = 'green';
                fetchAndDisplayAllNotifications(); // Re-fetch and display to update UI
            } else {
                notificationsMessage.textContent = result.message || `Failed to ${accepted ? 'accept' : 'decline'} request.`;
                notificationsMessage.style.color = 'red';
            }
        } catch (error) {
            console.error(`Error handling request ${requestId}:`, error);
            notificationsMessage.textContent = 'Unexpected error during request update.';
            notificationsMessage.style.color = 'red';
        }
    }


    // Function to fetch and display all types of notifications
    async function fetchAndDisplayAllNotifications() {
        notificationsContainer.innerHTML = '<p style="color: black;">Fetching notifications...</p>';
        notificationsMessage.textContent = ''; // Clear previous messages

        try {
            // Fetch data concurrently for efficiency
            const [
                eventsResponse,
                incomingRequestsResponse,
                sentRequestsResponse
            ] = await Promise.all([
                // Call the API for upcoming events
                fetch('/api/upcoming-events', { credentials: 'include' }),
                // Call the API for incoming requests (FILTERED BY userSentTo)
                fetch('/api/user-pending-requests', { credentials: 'include' }),
                // Call the API for requests sent by the current user (FILTERED BY userSentFrom)
                fetch('/api/user-sent-requests', { credentials: 'include' })
            ]);

            const [
                eventsData,
                incomingRequestsData,
                sentRequestsData
            ] = await Promise.all([
                eventsResponse.json(),
                incomingRequestsResponse.json(),
                sentRequestsResponse.json()
            ]);

            notificationsContainer.innerHTML = ''; // Clear loading message

            let hasNotifications = false;

            // --- Section 1: Upcoming Events ---
            const upcomingEventsSection = document.createElement('div');
            upcomingEventsSection.style = `
                margin-bottom: 30px;
                padding: 15px;
                background: rgba(0,0,0,0.5);
                border-radius: 10px;
            `;
            upcomingEventsSection.innerHTML = `
                <h3 style="color: white; border-bottom: 2px solid #66bb6a; padding-bottom: 10px; margin-bottom: 20px;">
                    Upcoming Events (Next 2 Weeks)
                </h3>
                <div id="upcoming-events-list" style="width: 100%;"></div>
            `;
            notificationsContainer.appendChild(upcomingEventsSection);
            const upcomingEventsList = document.getElementById('upcoming-events-list');

            if (eventsData.success && eventsData.data && eventsData.data.length > 0) {
                eventsData.data.forEach(event => {
                    hasNotifications = true;
                    const eventDate = new Date(event.EventPerformerDate).toLocaleDateString('en-ZA', { year: 'numeric', month: 'long', day: 'numeric' });
                    const eventTime = `${event.OpenFrom || 'N/A'} - ${event.OpenTill || 'N/A'}`;

                    const notificationDiv = document.createElement('div');
                    notificationDiv.className = 'notification-item';
                    notificationDiv.style = `
                        background: rgba(255,255,255,0.1);
                        color: white;
                        padding: 15px;
                        margin-bottom: 10px;
                        border-radius: 8px;
                        border: 1px solid #66bb6a;
                        text-align: left;
                    `;
                    notificationDiv.innerHTML = `
                        <p style="margin: 0;">
                            <i class='bx bxs-bell' style="color: yellow; margin-right: 5px;"></i>
                            <strong style="font-size: 1.1em;">UPCOMING EVENT: ${event.EventPerformerName.toUpperCase()}</strong>
                        </p>
                        <p style="margin: 0; font-size: 0.9em;">Category: ${event.AdCategory}</p>
                        <p style="margin: 0; font-size: 0.9em;">Location: ${event.Address || 'N/A'}</p>
                        <p style="margin: 0; font-size: 0.9em;">Date: ${eventDate} @ ${eventTime}</p>
                        <a class="menu-button" style="font-size: 15px; height: 15px; width: auto; float: right; margin-top: 5px;"
                           onclick="event.stopPropagation(); showPerformerDetails(${JSON.stringify(event).replace(/"/g, '&quot;')});">View More</a>
                    `;
                    upcomingEventsList.appendChild(notificationDiv);
                });
            } else {
                upcomingEventsList.innerHTML = '<p style="color:white;">No upcoming events in the next two weeks.</p>';
            }

            // --- Section 2: Incoming Tender Requests for You ---
            const incomingRequestsSection = document.createElement('div');
            incomingRequestsSection.style = `
                margin-top: 30px;
                margin-bottom: 30px;
                padding: 15px;
                background: rgba(0,0,0,0.5);
                border-radius: 10px;
            `;
            incomingRequestsSection.innerHTML = `
                <h3 style="color: white; border-bottom: 2px solid #ff3c00; padding-bottom: 10px; margin-bottom: 20px;">
                    Incoming Tender Requests for You
                </h3>
                <div id="incoming-requests-list" style="width: 100%;"></div>
            `;
            notificationsContainer.appendChild(incomingRequestsSection);
            const incomingRequestsList = document.getElementById('incoming-requests-list');

            if (incomingRequestsData.success && incomingRequestsData.data && incomingRequestsData.data.length > 0) {
                incomingRequestsData.data.forEach(request => {
                    hasNotifications = true;
                    const notificationDiv = document.createElement('div');
                    notificationDiv.className = 'notification-item';
                    notificationDiv.style = `
                        background: rgba(255,255,255,0.1);
                        color: white;
                        padding: 15px;
                        margin-bottom: 10px;
                        border-radius: 8px;
                        border: 1px solid #ffca28; /* Yellow border for pending incoming requests */
                        text-align: left;
                    `;
                    const requestDateTime = new Date(request.DateTime).toLocaleDateString('en-ZA', {
                        year: 'numeric', month: 'long', day: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                    });
                    notificationDiv.innerHTML = `
                        <p style="margin: 0;">
                            <i class='bx bxs-bell' style="color: red; margin-right: 5px;"></i>
                            <strong style="font-size: 1.1em;">NEW REQUEST: ${request.SupplyCategory.toUpperCase()} Tender</strong>
                        </p>
                        <p style="margin: 0; font-size: 0.9em;">From: ${request.userSentFrom || 'Unknown Sender'}</p>
                        <p style="margin: 0; font-size: 0.9em;">Job: ${request.JobDescription}</p>
                        <p style="margin: 0; font-size: 0.9em;">Location: ${request.Location}</p>
                        <p style="margin: 0; font-size: 0.9em;">Date/Time: ${requestDateTime}</p>
                        <div style="display: flex; gap: 10px; margin-top: 10px;">
                            <button class="btn accept-btn" style="background: green; color: white; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer;"
                                    data-request-id="${request.RequestID}">Accept</button>
                            <button class="btn decline-btn" style="background: #dc3545; color: white; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer;"
                                    data-request-id="${request.RequestID}">Decline</button>
                        </div>
                    `;
                    incomingRequestsList.appendChild(notificationDiv);
                });
                // Attach event listeners to Accept/Decline buttons for incoming requests
                incomingRequestsList.querySelectorAll('.accept-btn').forEach(button => {
                    button.addEventListener('click', async (event) => {
                        const requestId = event.target.getAttribute('data-request-id');
                        await handleAcceptReject(requestId, true);
                    });
                });
                incomingRequestsList.querySelectorAll('.decline-btn').forEach(button => {
                    button.addEventListener('click', async (event) => {
                        const requestId = event.target.getAttribute('data-request-id');
                        // For decline, we mark Accepted as FALSE and userAccepted as NULL
                        // We assume "declined" means it's no longer 'pending for them' but also not 'accepted'.
                        await handleAcceptReject(requestId, false);
                    });
                });
            } else {
                incomingRequestsList.innerHTML = '<p style="color:white;">No new tender requests for you.</p>';
            }

            // --- Section 3: Status of Your Sent Tender Requests ---
            const sentRequestsSection = document.createElement('div');
            sentRequestsSection.style = `
                margin-top: 30px;
                padding: 15px;
                background: rgba(0,0,0,0.5);
                border-radius: 10px;
            `;
            sentRequestsSection.innerHTML = `
                <h3 style="color: white; border-bottom: 2px solid #ff3c00; padding-bottom: 10px; margin-bottom: 20px;">
                    Status of Your Sent Tender Requests
                </h3>
                <div id="sent-requests-list" style="width: 100%;"></div>
            `;
            notificationsContainer.appendChild(sentRequestsSection);
            const sentRequestsList = document.getElementById('sent-requests-list');

            if (sentRequestsData.success && sentRequestsData.data && sentRequestsData.data.length > 0) {
                sentRequestsData.data.forEach(request => {
                    hasNotifications = true;
                    const notificationDiv = document.createElement('div');
                    notificationDiv.className = 'notification-item';
                    let statusText;
                    let statusColor;
                    let borderColor;

                    if (request.Accepted) {
                        statusText = `ACCEPTED by ${request.userAccepted || 'Unknown User'}`;
                        statusColor = 'lightgreen';
                        borderColor = '#2196f3'; // Blue for accepted
                    } else {
                        // If not accepted, check if it was specifically targeted and is still pending
                        if (request.userSentTo && request.userAccepted === null) {
                            statusText = `PENDING response from ${request.userSentTo}`;
                            statusColor = 'yellow';
                            borderColor = '#ffca28'; // Yellow for pending
                        } else if (!request.Accepted && request.userAccepted === currentLoggedInUsername) {
                             // This specific condition for 'declined by you' (if you were the acceptor and set Accepted=false)
                             statusText = `DECLINED by you`;
                             statusColor = 'red';
                             borderColor = '#dc3545'; // Red for declined
                        } else {
                            // General pending or other unhandled status
                            statusText = `PENDING response from ${request.userSentTo || 'General Businesses'}`;
                            statusColor = 'orange';
                            borderColor = '#ffca28';
                        }
                    }

                    notificationDiv.style = `
                        background: rgba(255,255,255,0.1);
                        color: white;
                        padding: 15px;
                        margin-bottom: 10px;
                        border-radius: 8px;
                        border: 1px solid ${borderColor};
                        text-align: left;
                    `;

                    notificationDiv.innerHTML = `
                        <p style="margin: 0;">
                            <i class='bx bxs-info-circle' style="color: ${statusColor}; margin-right: 5px;"></i>
                            <strong style="font-size: 1.1em;">Your Request: ${request.SupplyCategory.toUpperCase()} Tender</strong>
                        </p>
                        <p style="margin: 0; font-size: 0.9em;">To: ${request.userSentTo || 'General Businesses'}</p>
                        <p style="margin: 0; font-size: 0.9em;">Job: ${request.JobDescription}</p>
                        <p style="margin: 0; font-size: 0.9em; color: ${statusColor};">Status: ${statusText}</p>
                    `;
                    sentRequestsList.appendChild(notificationDiv);
                });
            } else {
                sentRequestsList.innerHTML = '<p style="color:white;">You have not sent any tender requests yet.</p>';
            }

            if (!hasNotifications) {
                notificationsContainer.innerHTML = '<p style="color: black;">No new notifications at this time.</p>';
            }

        } catch (error) {
            console.error('Error fetching notifications:', error);
            notificationsMessage.textContent = 'Error loading notifications. Please check server logs.';
            notificationsMessage.style.color = 'red';
            notificationsContainer.innerHTML = '<p style="color:black;">Failed to load notifications.</p>';
        }
    }

    // Initial fetch and display
    fetchAndDisplayAllNotifications();
}

function showAvailableTransportJobs() {
    var content='';
    content +=`
    <section style="background: linear-gradient(rgb(243, 234, 234), #42231aad);">
    <header style="width:100%" id="#">
        <a class="menu-button" style="width:auto" onclick="mainPage()">Back</a>
        <center><h1 style="font-size: 30px;">NOTIFICATIONS</h1> 
            <strong><p style="color: black">New Notifications</p></strong>
        </center>
        
        

    </header>

    <section class="business-menu">
        <center>`;

        if (Jobs.length>0) {
            Jobs.forEach(job => {
                if (job.job=='transport') {
                    content+=`<div style="font-size: 15px;" class="menu-button1">
                    <img src="img/pfp.jpg" class="circle-image"><br>
                    <p>Tender From:  ${user}</p>
                    <p>Service: Transport</p>
                    <p>Location: ${job.location}<br>Date: ${job.date}</p><br>
                     <a style="background-color: green; font-size: 25px" class="menu-button" onclick="removetrans()">Accept Job</a> | <a onclick="removetrans()" style="background-color: Red;font-size: 25px" class="menu-button">Deny Job</a><br/>
                </div><br>`;
                    
                }
                
              
            });
            
        } else {

            content+=`<h1>They are no available jobs for this category</h1>`;
            
        }

        content+=`</center>
       
    </section>
       
       

    <section  class="end">
        <div class="last-text">
        <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
        </div>
    
        <div class="top">
            <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
        </div>
    </section>
</section>`;
            
            

    document.getElementById("bodycontent").innerHTML=content;
    
}

function removetrans() {
    transportJob--;
if (Jobs.length > 0) {
    const index = Jobs.findIndex(job => job.job === 'transport');
    if (index !== -1) {
        Jobs.splice(index, 1); // Remove the element at the found index
    }
}

showAvailableTransportJobs(); 
}

function showAvailableCleaningJobs() {
    var content='';
    content +=`
    <section style="background: linear-gradient(rgb(243, 234, 234), #42231aad);">
    <header style="width:100%" id="#">
        <a class="menu-button" style="width:auto" onclick="mainPage()">Back</a>
        <center><h1 style="font-size: 30px;">NOTIFICATIONS</h1> 
            <strong><p style="color: black">New Notifications</p></strong>
        </center>
        
        

    </header>

    <section class="business-menu">
        <center>`;

        if (Jobs.length>0) {
            Jobs.forEach(job => {
                if (job.job=='cleaning') {
                    content+=`<div style="font-size: 20px;" class="menu-button1">
                    <img src="img/pfp.jpg" class="circle-image"><br>
                    <p>Tender From:  ${user}</p>
                    <p>Service: Cleaning</p>
                    <p>Location: ${job.location}| Date: ${job.date}</p><br>
                     <a style="background-color: green; font-size: 25px" class="menu-button" onclick="removeclean()">Accept Job</a> | <a onclick="removeclean()" style="background-color: Red;font-size: 25px" class="menu-button">Deny Job</a><br/>
                </div><br>`;
                    
                }
                
              
            });
            
        } else {

            content+=`<h1>They are no available jobs for this category</h1>`;
            
        }

        content+=`</center>
       
    </section>
       
       

    <section  class="end">
        <div class="last-text">
        <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
        </div>
    
        <div class="top">
            <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
        </div>
    </section>
</section>`;
            
            

    document.getElementById("bodycontent").innerHTML=content;
    
}
function removeclean() {
    cleaningJob--;
if (Jobs.length > 0) {
    const index = Jobs.findIndex(job => job.job === 'cleaning');
    if (index !== -1) {
        Jobs.splice(index, 1); // Remove the element at the found index
    }
}

showAvailableCleaningJobs(); 
}

function showAvailableBeautyJobs() {
    var content='';
    content +=`
    <section style="background: linear-gradient(rgb(243, 234, 234), #42231aad);">
    <header style="width:100%" id="#">
        <a class="menu-button" style="width:auto" onclick="mainPage()">Back</a>
        <center><h1 style="font-size: 30px;">NOTIFICATIONS</h1> 
            <strong><p style="color: black">New Notifications</p></strong>
        </center>
        
        

    </header>

    <section class="business-menu">
        <center>`;

        if (Jobs.length>0) {
            Jobs.forEach(job => {
                if (job.job=='beauty') {
                    content+=`<div style="font-size: 20px;" class="menu-button1">
                    <img src="img/pfp.jpg" class="circle-image"><br>
                    <p>Tender From:  ${user}</p>
                    <p>Service: Beauty</p>
                    <p>Location: ${job.location}| Date: ${job.date}</p><br>
                     <a style="background-color: green; font-size: 25px" class="menu-button" onclick="removebeauty()">Accept Job</a> | <a onclick="removebeauty()" style="background-color: Red;font-size: 25px" class="menu-button">Deny Job</a><br/>
                </div><br>`;
                    
                }
                
              
            });
            
        } else {

            content+=`<h1>They are no available jobs for this category</h1>`;
            
        }

        content+=`</center>
       
    </section>
       
       

    <section  class="end">
        <div class="last-text">
        <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
        </div>
    
        <div class="top">
            <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
        </div>
    </section>
</section>`;
            
            

    document.getElementById("bodycontent").innerHTML=content;
    
}
function removebeauty() {
    beautyJob--;
if (Jobs.length > 0) {
    const index = Jobs.findIndex(job => job.job === 'beauty');
    if (index !== -1) {
        Jobs.splice(index, 1); // Remove the element at the found index
    }
}

showAvailableBeautyJobs(); 
}

function showAvailableCateringJobs() {
    var content='';
    content +=`
    <section style="background: linear-gradient(rgb(243, 234, 234), #42231aad);">
    <header style="width:100%" id="#">
        <a class="menu-button" style="width:auto" onclick="mainPage()">Back</a>
        <center><h1 style="font-size: 30px;">NOTIFICATIONS</h1> 
            <strong><p style="color: black">New Notifications</p></strong>
        </center>
        
        

    </header>

    <section class="business-menu">
        <center>`;

        if (Jobs.length>0) {
            Jobs.forEach(job => {
                if (job.job=='catering') {
                    content+=`<div style="font-size: 20px;" class="menu-button1">
                    <img src="img/pfp.jpg" class="circle-image"><br>
                    <p>Tender From:  ${user}</p>
                    <p>Service: Catering</p>
                    <p>Location: ${job.location}| Date: ${job.date}</p><br>
                     <a style="background-color: green; font-size: 25px" class="menu-button" onclick="removecatering()">Accept Job</a> | <a onclick="removecatering()" style="background-color: Red;font-size: 25px" class="menu-button">Deny Job</a><br/>
                </div><br>`;
                    
                }
                
              
            });
            
        } else {

            content+=`<h1>They are no available jobs for this category</h1>`;
            
        }

        content+=`</center>
       
    </section>
       
       

    <section  class="end">
        <div class="last-text">
        <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
        </div>
    
        <div class="top">
            <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
        </div>
    </section>
</section>`;
            
            

    document.getElementById("bodycontent").innerHTML=content;
    
}
function removecatering() {
    cateringJob--;
if (Jobs.length > 0) {
    const index = Jobs.findIndex(job => job.job === 'catering');
    if (index !== -1) {
        Jobs.splice(index, 1); // Remove the element at the found index
    }
}

showAvailableCateringJobs(); 
}

function showAvailableConstructionJobs() {
    var content='';
    content +=`
    <section style="background: linear-gradient(rgb(243, 234, 234), #42231aad);">
    <header style="width:100%" id="#">
        <a class="menu-button" style="width:auto" onclick="mainPage()">Back</a>
        <center><h1 style="font-size: 30px;">NOTIFICATIONS</h1> 
            <strong><p style="color: black">New Notifications</p></strong>
        </center>
        
        

    </header>

    <section class="business-menu">
        <center>`;

        if (Jobs.length>0) {
            Jobs.forEach(job => {
                if (job.job=='construction') {
                    content+=`<div style="font-size: 20px;" class="menu-button1">
                    <img src="img/pfp.jpg" class="circle-image"><br>
                    <p>Tender From:  ${user}</p>
                    <p>Service: Construction</p>
                    <p>Location: ${job.location}| Date: ${job.date}</p><br>
                     <a style="background-color: green; font-size: 25px" class="menu-button" onclick="removeconstruction()">Accept Job</a> | <a onclick="removeconstruction()" style="background-color: Red;font-size: 25px" class="menu-button">Deny Job</a><br/>
                </div><br>`;
                    
                }
                
              
            });
            
        } else {

            content+=`<h1>They are no available jobs for this category</h1>`;
            
        }

        

        content+=`</center>
       
    </section>
       
       

    <section  class="end">
        <div class="last-text">
        <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
        </div>
    
        <div class="top">
            <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
        </div>
    </section>
</section>`;
            
            

    document.getElementById("bodycontent").innerHTML=content;
    
}

function removeconstruction() {
    constructionJob--;
if (Jobs.length > 0) {
    const index = Jobs.findIndex(job => job.job === 'construction');
    if (index !== -1) {
        Jobs.splice(index, 1); // Remove the element at the found index
    }
}

showAvailableConstructionJobs(); 
}

// Check if the browser supports notifications
if ('Notification' in window) {
    // Request permission from the user
    Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
            const notifyBtn = document.getElementById('notify-btn');
            
            // Add an event listener to trigger the notification
            notifyBtn.addEventListener('click', () => {
                const notification = new Notification('Hello!', {
                    body: 'This is a test notification.', // Notification message
                    icon: 'https://via.placeholder.com/48' // Optional icon
                });

                // Optional: Add an event listener to the notification
                notification.onclick = () => {
                    window.focus();
                    alert('Notification clicked!');
                };
            });
        } else {
            console.log('Notification permission denied.');
        }
    });
} else {
    alert('Your browser does not support notifications.');
}

function showSentScreen1() {

    if (signed==false) {
        showSignInPage();
        
    } else {
        var content='';
    content +=`<section style="background: black">
    <header style="width:100%" id="#">
        <a onclick="showNewNotifications()" style="font-size: 25px;"><i class='bx bxs-bell'></i></a>
        <center><a href=#><img style="color:white;"src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
         <strong><p style="color: white">Request Sent</p></strong>
        </center>

    </header>
    <section class="business-menu" style="height: 80vh; ">
        <center>
            <img style="border-style: none" class="circle-image" src="img/thumb.gif" alt="">
            <h1 style="color: white;">Request Sent Successfully!!</h1>
            <p style="color: white">Await feedback from the reciever</p><br>
            <a style="color: white; border-color:white;" class="menu-button1" onclick="showServices()">OK</a>
        </center>
       
    </section>
       
       

    <section  class="end">
        <div class="last-text">
        <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
        </div>
    
        <div class="top">
            <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
        </div>
    </section>
</section>`;
            
    document.getElementById("bodycontent").innerHTML=content;
    }

}



function signup() {
    
        user = document.getElementById("username").value.trim();
        pass = document.getElementById("password").value.trim();
        cpass = document.getElementById("cpassword").value.trim();
    
        
        if (user === "") {
            alert("Username cannot be empty.");
            return;
        }
    
        if (pass === "" || cpass === "") {
            alert("Password fields cannot be empty.");
            return;
        }
    
        if (pass !== cpass) {
            alert("Passwords do not match.");
            return;
        }
    
      
        alert(`Sign-up successful! Welcome, ${user}.`);
        signed = true;
        showSentScreen();
        
       
        document.getElementById("username").value = "";
        document.getElementById("password").value = "";
        document.getElementById("cpassword").value = "";
   
    
    
    
}
function showConstruction() {

    document.getElementById("bodycontent").innerHTML=`
    <section style="background: linear-gradient(white, #ff3c00ad);">
    <header style="width:100%" id="#">
   <a class="menu-button" style="width:auto" onclick="businessSupply()">Back</a>
        <center><a href=#><img src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
         <strong><p style="color: black">Construction</p></strong>
        </center>
         
    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <form action="#" method="get">
                <button class="menu-button">Building Contractors</button><br></br>
                <button class="menu-button">Electrical Contractors</button><br></br>
                <button class="menu-button">Architectures</button><br></br>
                <button class="menu-button">Carpenters</button><br></br>
                <button class="menu-button">Painters</button><br></br>
                <button class="menu-button">Steelworks</button><br></br>
            </form>
        </center>
    </section>
    
     <section  class="end">
    <div class="last-text">
    <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
    </div>

    <div class="top">
        <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
    </div>
</section>
</section>
    `;
    
}
function showCleaning() {

    document.getElementById("bodycontent").innerHTML=`
    <section style="background: linear-gradient(white, #ff3c00ad);">
    <header style="width:100%" id="#">
   <a class="menu-button" style="width:auto" onclick="businessSupply()">Back</a>
        <center><a href=#><img src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
         <strong><p style="color: black">Cleaning</p></strong>
        </center>
         
    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <form action="#" method="get">
                <button class="menu-button">Garden Services</button><br></br>
                <button class="menu-button">Car Wash Spots</button><br></br>
                <button class="menu-button">Laundry Services</button><br></br>
                <button class="menu-button">Zoey</button><br></br>
                <button class="menu-button">Waste Removals</button><br></br>
                <button class="menu-button">Pro-Hands</button><br></br>
            </form>
        </center>
    </section>
    
     <section  class="end">
    <div class="last-text">
    <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
    </div>

    <div class="top">
        <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
    </div>
</section>
</section>
    `;
    
}

function showRental() {

    document.getElementById("bodycontent").innerHTML=`
    <section style="background: linear-gradient(white, #ff3c00ad);">
    <header style="width:100%" id="#">
   <a class="menu-button" style="width:auto" onclick="businessSupply()">Back</a>
        <center><a href=#><img src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
         <strong><p style="color: black">Rental</p></strong>
        </center>
         
    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <form action="#" method="get">
                <button class="menu-button">Catering Equipment</button><br></br>
                <button class="menu-button">Event Equipment 4Hire</button><br></br>
                <button class="menu-button">SMP Sound Hire</button><br></br>
                <button class="menu-button">Construction Equipment</button><br></br>
                <button class="menu-button">Mobile Equipment 4Hire</button><br></br>
                <button class="menu-button">Accommodation</button><br></br>
            </form>
        </center>
    </section>
    
     <section  class="end">
    <div class="last-text">
    <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
    </div>

    <div class="top">
        <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
    </div>
</section>
</section>
    `;
    
}

function showRetail() {

    document.getElementById("bodycontent").innerHTML=`
    <section style="background: linear-gradient(white, #ff3c00ad);">
    <header style="width:100%" id="#">
   <a class="menu-button" style="width:auto" onclick="businessSupply()">Back</a>
        <center><a href=#><img src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
         <strong><p style="color: black">Retailers</p></strong>
        </center>
         
    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <form action="#" method="get">
                <button class="menu-button">Supermarkets</button><br></br>
                <button class="menu-button">Hardwares</button><br></br>
                <button class="menu-button">Butcheries</button><br></br>
                <button class="menu-button">Liquor Outlets</button><br></br>
                <button class="menu-button">Fruit & Veg Markets</button><br></br>
                <button class="menu-button">Clothing Brands</button><br></br>
            </form>
        </center>
    </section>
    
     <section  class="end">
    <div class="last-text">
    <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
    </div>

    <div class="top">
        <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
    </div>
</section>
</section>
    `;
    
}

function showConsulting() {

    document.getElementById("bodycontent").innerHTML=`
    <section style="background: linear-gradient(white, #ff3c00ad);">
    <header style="width:100%" id="#">
   <a class="menu-button" style="width:auto" onclick="businessSupply()">Back</a>
        <center><a href=#><img src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
         <strong><p style="color: black">Consulting</p></strong>
        </center>
         
    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <form action="#" method="get">
                <button class="menu-button">Internet Services</button><br></br>
                <button class="menu-button">Driving Schools</button><br></br>
                <button class="menu-button">Radio and Media</button><br></br>
                <button class="menu-button">Security Services</button><br></br>
                <button class="menu-button">Local Day-Cares</button><br></br>
                <button class="menu-button">Burial Socials</button><br></br>
            </form>
        </center>
    </section>
    
     <section  class="end">
    <div class="last-text">
    <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
    </div>

    <div class="top">
        <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
    </div>
</section>
</section>
    `;
    
}

function showEntertainment() {

    document.getElementById("bodycontent").innerHTML=`
    <section class="backgrd">
    <header style="width:100%" id="#">
   <a class="menu-button" style="width:auto" onclick="businessAd()">Back</a>
        <center><a href=#><img src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
         <strong><p style="color: black">Entertainment</p></strong>
        </center>
         
    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <form action="#" method="get">
                <button class="menu-button">Media</button><br></br>
                <button class="menu-button">Film</button><br></br>
                <button class="menu-button">Drama</button><br></br>
                <button class="menu-button">Reality Shows</button><br></br>
                <button class="menu-button">Motivation & Poetry</button><br></br>
                <button class="menu-button">Stand-Up Comedy</button><br></br>
            </form>
        </center>
    </section>
    
     <section  class="end">
    <div class="last-text">
    <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
    </div>

    <div class="top">
        <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
    </div>
</section>
</section>
    `;
    
}

function showArt() {

    document.getElementById("bodycontent").innerHTML=`
    <section class="backgrd">
    <header style="width:100%" id="#">
   <a class="menu-button" style="width:auto" onclick="businessAd()">Back</a>
        <center><a href=#><img src="https://see.fontimg.com/api/renderfont4/p72nK/eyJyIjoiZnMiLCJoIjo4MSwidyI6MTI1MCwiZnMiOjY1LCJmZ2MiOiIjMDAwMDAwIiwiYmdjIjoiI0ZGRkZGRiIsInQiOjF9/bUZPQ0FO/dripinkpersonaluse-black.png" alt="Dripping fonts"></a>
         <strong><p style="color: black">Local Artists</p></strong>
        </center>
         
    </header>

    <section class="business-menu" style="height: 80vh;">
        <center>
            <form action="#" method="get">
                <button class="menu-button">Graphic Designers</button><br></br>
                <button class="menu-button">Photographers</button><br></br>
                <button class="menu-button">Artists(Sketches)</button><br></br>
                <button class="menu-button">Artists(Painters)</button><br></br>
                <button class="menu-button">Modelling Agents</button><br></br>
                <button class="menu-button">Entertainment Artists</button><br></br>
            </form>
        </center>
    </section>
    
     <section  class="end">
    <div class="last-text">
    <p>&COPY;Copyrighted by MFOCAN 2024. All Rights Reserved</p>
    </div>

    <div class="top">
        <a href="#"><i class="bx bx-up-arrow-alt"></i></a>
    </div>
</section>
</section>
    `;
    
}

