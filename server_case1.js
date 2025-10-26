const express = require('express');   
const { createReadStream } = require('fs');   
const cookieParser = require('cookie-parser');   
    
const app = express();   
app.use(cookieParser());   
app.use(express.urlencoded({ extended: false }));   
    
const USERS = { alice: 'password', bob: '50505' };   
const BALANCES = { alice: 500, bob: 100 };   
    
app.get('/', (req, res) => {   
    const { username } = req.cookies;   
    if (username) {   
res.send(           
`<h1>Welcome, ${username}</h1>   
<p>Your balance is $${BALANCES[username]}</p>`   
);   
    } else {   
        
createReadStream('index.html').pipe(res);   
    }   
});   
    
app.post('/login', (req, res) => {   
     const { username } = req.body;   
     const { password } = req.body;   
     if (password === USERS[username]) {   
         
res.cookie('username', username);   
         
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
     console.log('Server Case 1 running on http://localhost:8000');   
});