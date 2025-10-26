const express = require('express');
const { createReadStream } = require('fs');
const cookieParser = require('cookie-parser');

const app = express();
app.use(cookieParser());
app.use(express.urlencoded({ extended: false }));

const USERS = { alice: 'password', bob: '50505' };
const BALANCES = { alice: 500, bob: 100 };

// Variabel sesi yang tidak aman (Sequential ID)
let nextSessionId = 1; 
const SESSIONS = {}; // sessionId -> username

app.get('/', (req, res) => {
    const { sessionId } = req.cookies;
    const username = SESSIONS[sessionId]; // Verifikasi ID sesi di server
    if (username) {
        res.send(
            `<h1>Welcome, ${username}</h1>
            <p>Your balance is $${BALANCES[username]}</p>
            <p><a href="/logout">Logout</a></p>
        `);
    } else {
        createReadStream('index.html').pipe(res);
    }
});

app.post('/login', (req, res) => {
    const { username } = req.body;
    const { password } = req.body;
    if (password === USERS[username]) {
        // 1. Ambil ID sesi yang berurutan
        const sessionId = nextSessionId;
        
        // 2. Simpan sesi dan set cookie
        SESSIONS[sessionId] = username;
        res.cookie('sessionId', sessionId);
        
        // 3. Increment ID sesi untuk pengguna berikutnya
        nextSessionId += 1;
        res.redirect('/');
    } else {
        res.send('fail!');
    }
});

app.get('/logout', (req, res) => {
    const { sessionId } = req.cookies;
    // Hapus sesi dari server dan cookie dari klien
    delete SESSIONS[sessionId];
    res.clearCookie('sessionId');
    res.redirect('/');
});

app.listen(8000, () => {
    console.log('Server Case 3 running on http://localhost:8000');
});