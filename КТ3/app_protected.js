const express = require('express');
const app = express();
const cookieParser = require('cookie-parser');
const csrf = require('csurf');

app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const csrfProtection = csrf({ cookie: true });
app.use(csrfProtection);

app.set('view engine', 'ejs');

let user = {
  id: 1,
  email: 'user@example.com'
};

app.get('/', (req, res) => {
  res.render('profile_protected', { email: user.email, csrfToken: req.csrfToken() });
});

app.post('/update-email', (req, res) => {
  user.email = req.body.email;
  res.redirect('/');
});

app.listen(3000, () => console.log('Сервер запущен на http://localhost:3000'));
