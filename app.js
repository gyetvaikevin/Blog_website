import express from 'express';
import bodyParser from 'body-parser';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

// Middleware-ek
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// EJS beállítása
app.set('view engine', 'ejs');
app.set('views', `${__dirname}/views`);

// Adattároló
let blogs = [
  
];

// Hitelesítés
let currentUser = null;

// Middleware a felhasználó adatainak átadásához minden oldalnak
app.use((req, res, next) => {
    res.locals.user = currentUser;
    next();
});

// Hitelesítés ellenőrzése
const checkAuth = (req, res, next) => {
    if (!currentUser) {
        return res.redirect('/login');
    }
    next();
};

// Főoldal
app.get('/', (req, res) => {
    res.render('index', { 
        blogs,
        title: 'Blog Bejegyzések' 
    });
});

// Blog létrehozása oldal
app.get('/blogs/create', checkAuth, (req, res) => {
    res.render('create-blog', { 
        title: 'Új Blog'
    });
});

// Blog létrehozása POST
app.post('/blogs', checkAuth, (req, res) => {
    const { title, content } = req.body;
    const newBlog = {
        id: blogs.length + 1,
        title,
        content,
        author: currentUser
    };
    blogs.push(newBlog);
    res.redirect('/');
});

// Blog törlése
app.post('/blogs/delete/:id', checkAuth, (req, res) => {
    const id = parseInt(req.params.id);
    const blog = blogs.find(b => b.id === id);
    
    if (blog && blog.author === currentUser) {
        blogs = blogs.filter(blog => blog.id !== id);
    }
    
    res.redirect('/');
});

// Bejelentkezési oldal
app.get('/login', (req, res) => {
    if (currentUser) {
        return res.redirect('/');
    }
    res.render('login', { 
        title: 'Bejelentkezés'
    });
});

// Bejelentkezés POST
app.post('/login', (req, res) => {
    const { username } = req.body;
    currentUser = username;
    res.redirect('/');
});

// Kijelentkezés
app.get('/logout', (req, res) => {
    currentUser = null;
    res.redirect('/');
});

// Szerver indítása
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`A szerver fut a http://localhost:${PORT} címen`);
});