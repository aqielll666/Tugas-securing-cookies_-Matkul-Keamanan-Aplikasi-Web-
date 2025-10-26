const express = require('express');
const { createReadStream } = require('fs');
const cookieParser = require('cookie-parser');
const { randomBytes } = require('crypto'); // Modul untuk ID sesi yang kuat

const app = express();
app.use(cookieParser());
app.use(express.urlencoded({ extended: false }));

const USERS = { alice: 'password', bob: '50505' };
const BALANCES = { alice: 500, bob: 100 };

// Penyimpanan Sesi di Sisi Server (In-memory store)
const SESSIONS = {}; 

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
    
    // Perbaikan kecil: Ambil password dari USERS, bandingkan dengan req.body.password
    const storedPassword = USERS[username]; 
       
    if (storedPassword === req.body.password) {
        
        // 1. Buat ID sesi acak yang kuat (tidak dapat diprediksi)
        const sessionId = randomBytes(16).toString('hex');
        
        // 2. Simpan sesi di server
        SESSIONS[sessionId] = username;
        
        // 3. Set Cookie dengan Atribut Keamanan Penuh
        res.cookie('sessionId', sessionId, {
            httpOnly: true,     // Mencegah akses JS (melawan XSS)
            secure: false,      // Ganti ke 'true' jika server berjalan di HTTPS
            sameSite: 'Strict'  // Mencegah pengiriman cookie lintas-situs (melawan CSRF)
        });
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
    console.log('Server Case 4 (Secure) running on http://localhost:8000');
});