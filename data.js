/**
 * KSX Data Utility (Admin Copy)
 * Handles products and news data, syncing with Firebase Realtime Database.
 */

const firebaseConfig = {
    apiKey: "AIzaSyCa_cWEJPdxWDOe_EsZVa-ItUV1Ib7Xzz8",
    authDomain: "key-sensi-xeura.firebaseapp.com",
    projectId: "key-sensi-xeura",
    storageBucket: "key-sensi-xeura.firebasestorage.app",
    messagingSenderId: "200531135407",
    appId: "1:200531135407:web:d22ab082e0097791407d5a",
    databaseURL: "https://key-sensi-xeura-default-rtdb.firebaseio.com/"
};

// Initialize Firebase if not already initialized
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

const db = firebase.database();
const auth = firebase.auth();

window.VISUAL_RESET_DATE = null;
window.BASE_REVENUE = 22300000;

window.syncVisualReset = async () => {
    try {
        const snap = await db.ref('settings').once('value');
        const settings = snap.val() || {};

        if (settings.visual_reset) {
            window.VISUAL_RESET_DATE = new Date(settings.visual_reset);
            localStorage.setItem('ksx_visual_reset', settings.visual_reset);
        }

        if (settings.base_revenue !== undefined) {
            window.BASE_REVENUE = parseInt(settings.base_revenue) || 0;
            localStorage.setItem('ksx_base_revenue', window.BASE_REVENUE);
        } else {
            // Check local fallback
            const cachedBase = localStorage.getItem('ksx_base_revenue');
            if (cachedBase) window.BASE_REVENUE = parseInt(cachedBase);
        }
    } catch (e) {
        console.warn("Sync settings error, using local falls.");
        const v = localStorage.getItem('ksx_visual_reset');
        if (v) window.VISUAL_RESET_DATE = new Date(v);
        const b = localStorage.getItem('ksx_base_revenue');
        if (b) window.BASE_REVENUE = parseInt(b);
    }
};

/* ── SECURITY: Admin Verification ── */
// Hardcoded whitelist removed for privacy. Admins are now managed in Firebase DB /admins node.

window.verifyAdminSession = async () => {
    return new Promise((resolve) => {
        auth.onAuthStateChanged(async (user) => {
            if (!user) {
                resolve(false);
            } else {
                try {
                    // Check if user exists in the protected /admins node
                    // We only need to check if the node exists; Rules will block the read if not authorized
                    const snap = await db.ref(`admins/${user.uid}`).once('value');
                    const isAdmin = snap.exists();

                    if (!isAdmin) {
                        console.warn("UNAUTHORIZED ACCESS ATTEMPT:", user.email);
                        auth.signOut();
                        resolve(false);
                    } else {
                        resolve(true);
                    }
                } catch (e) {
                    console.error("Security Verification Error:", e);
                    auth.signOut();
                    resolve(false);
                }
            }
        });
    });
};

/* ── SECURITY: Inactivity Auto-Logout (DISABLED for Admin convenience) ── */
// The 1-minute auto-logout was causing issues during long order verifications. Removed.

/* ── SECURITY: HTML Sanitizer ── */
function esc(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}


// Export for global access in other scripts
window.auth = auth;
window.db = db;


const DEFAULT_PRODUCTS = {
    android: [
        {
            id: 'android-sx',
            title: 'SENSI XEURA',
            subtitle: 'Premium Android Sensitivity & Performance Optimizer',
            price: 'Rp100.000',
            image: 'SX.jpeg',
            badge: 'BEST SELLER',
            features: [
                'Optimize your Device',
                'Sensi & PPI Mid-Range',
                'DragHeadshot Feature',
                'Pixel High Resolution',
                'Crosshair Customed Position',
                'Cleaning Reduction Ram',
                'Compatible All Device',
                'High Sensi Tweaking',
                'Boosted 0 Value String'
            ]
        }
    ],
    pc: [
        {
            id: 'pc-regedit',
            title: 'KSX REGEDIT',
            subtitle: 'Premium PC Optimization & Regedit Tweaks',
            price: 'Rp150.000',
            image: 'BIMZX.png',
            badge: 'POPULAR',
            features: [
                'Advanced Regedit Tweaks',
                'FPS Unlocker',
                'Input Delay Reduction',
                'Network Optimization',
                'Custom Game Profiles',
                'Easy Installation'
            ]
        }
    ]
};

const DEFAULT_NEWS = [
    {
        id: 'news-1',
        title: 'New Update: Sensi Xeura v2.0',
        date: '2026-03-05',
        content: 'We have just released a major update for Sensi Xeura with better sensitivity algorithms.',
        image: 'KSX BG.png'
    }
];

const DEFAULT_TUTORIALS = [
    {
        id: 'tut-1',
        title: 'PANDUAN SETTING ANDROID',
        desc: 'Lihat tutorial di YouTube resmi',
        link: 'https://youtube.com/c/yourchannel'
    }
];

const DEFAULT_REPO = [
    {
        id: 'repo-1',
        title: 'KSX_RESOURCE_PACK.zip',
        desc: 'Latest repository update',
        link: '#',
        image: ''
    }
];

const DEFAULT_MODULES = [
    {
        id: 'mod-1',
        title: 'KSX_CORE_MODULE.zip',
        desc: 'Magisk / Kernel module optimization',
        link: '#',
        image: ''
    }
];

const DEFAULT_APPS = [
    {
        id: 'app-android',
        platform: 'android',
        title: 'SENSI XEURA APK',
        desc: 'Android Touch & Booster Tool',
        link: '#'
    },
    {
        id: 'app-pc',
        platform: 'pc',
        title: 'KSX OPTIMIZER PC',
        desc: 'Download KSX Optimizer versi terbaru untuk Windows.',
        link: '#'
    }
];

const DEFAULT_PAYMENTS = {
    qris: {
        image: 'QRKSX.jpeg',
        nmid: 'ID1025421196771',
        name: 'KSX MARKET'
    },
    dana: {
        number: '085xxxxxxxxx',
        name: 'KAMIEL'
    },
    bank: {
        name: 'BCA',
        number: '1234567890',
        holder: 'KAMIEL'
    },
    paypal: {
        email: 'your-paypal@email.com'
    },
    binance: {
        id: '123456789'
    },
    whatsapp: '6285xxxxxxxxx'
};

const KSXData = {
    getAsync: async function (key, defaultValue) {
        try {
            const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error("FIREBASE_TIMEOUT")), 5000));
            const snapshot = await Promise.race([db.ref(key).once('value'), timeout]);
            const data = snapshot.val();
            if (data) {
                localStorage.setItem(`ksx_cache_${key}`, JSON.stringify(data));
                return data;
            }
        } catch (e) {
            console.error(`Error fetching ${key} from Firebase`, e);

            // Check for restricted domain errors
            if (e.message.indexOf("this domain is not authorized") !== -1 || e.code === "auth/unauthorized-domain") {
                const currentDomain = window.location.hostname || "localhost";
                alert(`DATABASE ACCESS RESTRICTED!\n\nDomain '${currentDomain}' belum di-izinkan di Firebase Console.\n\nCara Fix:\n1. Buka Firebase Console\n2. Ke Authentication > Settings > Authorized Domains\n3. Tambahin '${currentDomain}' ke list.`);
            } else if (e.message === "FIREBASE_TIMEOUT") {
                console.warn("Firebase timeout - check your internet connection.");
            }
        }

        const cached = localStorage.getItem(`ksx_cache_${key}`);
        if (cached) return JSON.parse(cached);

        return defaultValue;
    },
    saveAsync: async function (key, data) {
        const user = firebase.auth().currentUser;
        console.log("Attempting to save to Firebase...", { key, user: user ? user.email : "NOT LOGGED IN" });

        if (!user) {
            alert("SECURITY ALERT: You are not logged in! Please login again.");
            window.location.href = "index.html";
            return;
        }

        try {
            await db.ref(key).set(data);
            localStorage.setItem(`ksx_cache_${key}`, JSON.stringify(data));
        } catch (e) {
            console.error(`Firebase Save Error [${key}]:`, e);
            if (e.message.includes("PERMISSION_DENIED")) {
                throw new Error("PERMISSION DENIED! Make sure your email is listed in Firebase Rules and you are logged in.");
            }
            throw e;
        }
    },

    getProducts: function (category) {
        return this.getAsync(`products/${category}`, DEFAULT_PRODUCTS[category] || []);
    },

    saveProducts: function (category, products) {
        return this.saveAsync(`products/${category}`, products);
    },

    getNews: function () {
        return this.getAsync('news', DEFAULT_NEWS);
    },

    saveNews: function (news) {
        return this.saveAsync('news', news);
    },

    getTutorials: function () {
        return this.getAsync('tutorials', DEFAULT_TUTORIALS);
    },

    saveTutorials: function (tutorials) {
        return this.saveAsync('tutorials', tutorials);
    },

    getRepo: function () {
        return this.getAsync('repo', DEFAULT_REPO);
    },

    saveRepo: function (repo) {
        return this.saveAsync('repo', repo);
    },

    getModules: function () {
        return this.getAsync('modules', DEFAULT_MODULES);
    },

    saveModules: function (modules) {
        return this.saveAsync('modules', modules);
    },

    getApps: function () {
        return this.getAsync('apps', DEFAULT_APPS);
    },

    saveApps: function (apps) {
        return this.saveAsync('apps', apps);
    },

    getPayments: function () {
        return this.getAsync('payments', DEFAULT_PAYMENTS);
    },

    savePayments: function (payments) {
        return this.saveAsync('payments', payments);
    },

    getTestimonials: async function () {
        try {
            const snap = await db.ref('testimonials').once('value');
            const data = snap.val() || {};
            // Return as array sorted by date descending
            return Object.keys(data).map(id => ({
                id,
                ...data[id]
            })).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        } catch (e) {
            console.error("Error fetching testimonials", e);
            return [];
        }
    },

    deleteTestimonial: async function (id) {
        if (!id) throw new Error("ID is required");
        return db.ref(`testimonials/${id}`).remove();
    },

    getUsers: async function (category) {
        if (!category) throw new Error("Category (android/pc) is required");
        try {
            const snapshot = await db.ref('users').once('value');
            const data = snapshot.val() || {};

            let result = [];
            let seen = new Set();

            // 1. Check root level users first (Source of Truth for APK locking)
            Object.keys(data).forEach(username => {
                if (username !== 'android' && username !== 'pc' && typeof data[username] === 'object' && data[username].key) {
                    const normalized = username.toLowerCase();
                    const userObj = data[username];
                    const userCategory = userObj.category || 'android';

                    if (userCategory === category) {
                        result.push({
                            username: username,
                            category: userCategory,
                            isLegacy: !userObj.category,
                            ...userObj
                        });
                        seen.add(normalized);
                    }
                }
            });

            // 2. Add categorized users only if they don't exist in root (Fallback)
            if (data[category]) {
                Object.keys(data[category]).forEach(username => {
                    if (typeof data[category][username] === 'object') {
                        const normalized = username.toLowerCase();
                        if (!seen.has(normalized)) {
                            result.push({
                                username: username,
                                category: category,
                                ...data[category][username]
                            });
                            seen.add(normalized);
                        }
                    }
                });
            }

            return result;
        } catch (e) {
            console.error(`Error fetching ${category} users`, e);
            return [];
        }
    },

    saveUser: async function (category, userData) {
        let { username, key, expired } = userData;
        if (!category) throw new Error("Category is required");
        if (!username) throw new Error("Username is required");
        username = username.trim();

        const updates = {};

        // CONSOLIDATE: Always write primarily to the root 'users/username'
        updates[`users/${username}/key`] = key;
        updates[`users/${username}/expired`] = expired;
        updates[`users/${username}/category`] = category;
        updates[`users/${username}/isDev`] = !!userData.isDev;
        updates[`users/${username}/isMember`] = !!userData.isMember;
        updates[`users/${username}/maxUsers`] = parseInt(userData.maxUsers) || 1;
        updates[`users/${username}/lastPayment`] = new Date().toISOString();

        // Handle created_at: only if it doesn't exist yet
        try {
            const currentSnap = await db.ref(`users/${username}/created_at`).once('value');
            if (!currentSnap.exists()) {
                updates[`users/${username}/created_at`] = updates[`users/${username}/lastPayment`];
            }
        } catch (e) {
            console.warn("Could not check created_at, skipping...");
        }

        // For BACKWARD COMPATIBILITY
        updates[`users/${category}/${username}/key`] = key;
        updates[`users/${category}/${username}/expired`] = expired;
        updates[`users/${category}/${username}/isDev`] = !!userData.isDev;
        updates[`users/${category}/${username}/isMember`] = !!userData.isMember;
        updates[`users/${category}/${username}/maxUsers`] = parseInt(userData.maxUsers) || 1;
        updates[`users/${category}/${username}/lastPayment`] = updates[`users/${username}/lastPayment`];

        // Also sync created_at to subfolder if it was set
        if (updates[`users/${username}/created_at`]) {
            updates[`users/${category}/${username}/created_at`] = updates[`users/${username}/created_at`];
        }

        return db.ref().update(updates);
    },

    deleteUser: async function (category, username) {
        if (!username) throw new Error("Username is required");
        try {
            const updates = {};
            updates[`users/${username}`] = null;
            if (category) {
                updates[`users/${category}/${username}`] = null;
            }
            return db.ref().update(updates);
        } catch (e) {
            console.error(`Error deleting user ${username}`, e);
            throw e;
        }
    },

    resetHWID: async function (category, username) {
        if (!username) throw new Error("Username is required");
        try {
            const updates = {};
            // Set to null at both possible locations to be thorough
            // Clears both APK HWID and Web Fingerprint
            updates[`users/${username}/hwid`] = null;
            updates[`users/${username}/web_hwid`] = null;

            if (category) {
                updates[`users/${category}/${username}/hwid`] = null;
                updates[`users/${category}/${username}/web_hwid`] = null;
            }
            return db.ref().update(updates);
        } catch (e) {
            console.error(`Error resetting HWID for ${username}`, e);
            throw e;
        }
    },

    getTotalUsers: async function () {
        try {
            const [userSnap, orderSnap] = await Promise.all([
                db.ref('users').once('value'),
                db.ref('orders').once('value')
            ]);

            const data = userSnap.val() || {};
            const orderData = orderSnap.val() || {};

            let android = 0;
            let pc = 0;
            let androidUnits = 0;
            let pcUnits = 0;
            let seen = new Set();

            // 1. Count root users (Primary)
            Object.keys(data).forEach(key => {
                if (key !== 'android' && key !== 'pc' && typeof data[key] === 'object' && data[key].key) {
                    const userObj = data[key];
                    if (userObj.isDev) return;

                    const effectiveDate = window.VISUAL_RESET_DATE ? window.VISUAL_RESET_DATE : new Date('2026-03-21T00:00:00Z');
                    if (!userObj.lastPayment || new Date(userObj.lastPayment) < effectiveDate) return;

                    const cat = userObj.category || 'android';
                    const units = parseInt(userObj.maxUsers) || 1;
                    if (cat === 'android') {
                        android++;
                        androidUnits += units;
                    }
                    else if (cat === 'pc') {
                        pc++;
                        pcUnits += units;
                    }
                    seen.add(key.toLowerCase());
                }
            });

            // 2. Count categorized folder users (Fallback)
            ['android', 'pc'].forEach(cat => {
                if (data[cat] && typeof data[cat] === 'object') {
                    Object.keys(data[cat]).forEach(username => {
                        const userObj = data[cat][username];

                        // Check if it's marked as Dev in the root node
                        const rootUserMatch = Object.keys(data).find(rootKey => rootKey.toLowerCase() === username.toLowerCase());
                        const isRootDev = rootUserMatch ? !!data[rootUserMatch].isDev : false;

                        if (userObj.isDev || isRootDev) return;

                        const effectiveDate = window.VISUAL_RESET_DATE ? window.VISUAL_RESET_DATE : new Date('2026-03-21T00:00:00Z');
                        if (!userObj.lastPayment || new Date(userObj.lastPayment) < effectiveDate) return;

                        if (!seen.has(username.toLowerCase())) {
                            const units = parseInt(userObj.maxUsers) || 1;
                            if (cat === 'android') {
                                android++;
                                androidUnits += units;
                            }
                            else if (cat === 'pc') {
                                pc++;
                                pcUnits += units;
                            }
                            seen.add(username.toLowerCase());
                        }
                    });
                }
            });

            // 3. Count Pending Orders
            let pendingOrders = 0;
            Object.keys(orderData).forEach(id => {
                const status = (orderData[id].status || 'wait').toLowerCase();
                if (status === 'wait') pendingOrders++;
            });

            return { android, pc, androidUnits, pcUnits, pendingOrders };
        } catch (e) {
            console.error("Error fetching total users", e);
            return { android: 0, pc: 0, androidUnits: 0, pcUnits: 0, pendingOrders: 0 };
        }
    },

    setVisualReset: async function (targetRevenueBase = null) {
        const now = new Date().toISOString();
        const user = firebase.auth().currentUser;
        try {
            const updates = { 'settings/visual_reset': now };
            if (targetRevenueBase !== null) {
                updates['settings/base_revenue'] = parseInt(targetRevenueBase) || 0;
            }

            await db.ref().update(updates);
            localStorage.setItem('ksx_visual_reset', now);
            if (targetRevenueBase !== null) {
                localStorage.setItem('ksx_base_revenue', targetRevenueBase);
            }
            await window.syncVisualReset();
            return true;
        } catch (e) {
            console.error("Failed to set visual reset", e);
            let msg = e.message;
            if (msg.includes("PERMISSION_DENIED")) {
                msg = `PERMISSION DENIED: Akun Lu belum terdaftar sebagai Admin di Firebase Rules!\n\nUID LU: ${user ? user.uid : 'NOT_LOGGED_IN'}\n\nSalin UID di atas dan tambahkan ke node 'admins' di Firebase Console.`;
            }
            alert("GAGAL RESET: " + msg);
            throw e;
        }
    },

    // --- 2FA UID VERIFICATION ---
    verifyUID: function (enteredUID) {
        const user = firebase.auth().currentUser;
        if (!user) throw new Error("NO ACTIVE SESSION");

        if (user.uid !== enteredUID) {
            throw new Error("❌ SECURITY UID SALAH! AKSES DIBLOKIR.");
        }
        return true;
    },

    // --- ORDER MANAGEMENT ---
    submitOrder: async function (orderData) {
        try {
            const newOrderRef = db.ref('orders').push();
            orderData.id = newOrderRef.key;
            orderData.status = 'wait'; // Default status
            orderData.timestamp = firebase.database.ServerValue.TIMESTAMP;
            await newOrderRef.set(orderData);
            return orderData.id;
        } catch (e) {
            console.error("Submit order error", e);
            throw e;
        }
    },

    getOrders: async function () {
        const snap = await db.ref('orders').once('value');
        const orders = [];
        snap.forEach(child => {
            orders.push(child.val());
        });
        return orders.reverse(); // Newest first
    },

    updateOrder: async function (orderId, updates) {
        await db.ref(`orders/${orderId}`).update(updates);
    },

    deleteOrder: async function (orderId) {
        await db.ref(`orders/${orderId}`).remove();
    }
};

window.KSXData = KSXData;
