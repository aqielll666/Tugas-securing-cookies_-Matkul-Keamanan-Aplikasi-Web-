const express = require('express');
const { createReadStream } = require('fs');
const cookieParser = require('cookie-parser');

// Kunci rahasia yang tidak aman / bocor
const COOKIE_SECRET = 'G2T75RHTX1T62DHR';

const app = express();
app.use(cookieParser(COOKIE_SECRET));
app.use(express.urlencoded({ extended: false }));

const USERS = { alice: 'password', bob: '50505' };
const BALANCES = { alice: 500, bob: 100 };

app.get('/', (req, res) => {
    // Membaca signed cookie
    const { username } = req.signedCookies;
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
        // Mengirim signed cookie
        res.cookie('username', username, { signed: true });
        res.redirect('/');
    } else {
        res.send('fail!');
    }
});

app.get('/logout', (req, res) => {
    res.clearCookie('username');
    res.redirect('/');
});

app.listen(8000, () => {
    console.log('Server Case 2 running on http://localhost:8000');
});