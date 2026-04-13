const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Initialize SQLite Database
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    
    // Create products table with all necessary fields
    db.run(`CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT,
        category TEXT,
        price INTEGER,
        originalPrice INTEGER,
        images TEXT,
        description TEXT,
        features TEXT,
        fabric TEXT,
        isNew BOOLEAN,
        isBestseller BOOLEAN,
        rating REAL,
        reviews INTEGER,
        inventory TEXT
    )`, (err) => {
        if (err) console.error(err);
        else {
            // Check if column 'images' exists, if not, rename 'image' to 'images' or just add it
            db.all("PRAGMA table_info(products)", (err, rows) => {
                const hasImages = rows.some(r => r.name === 'images');
                if (!hasImages) {
                    db.run("ALTER TABLE products RENAME COLUMN image TO images", (err) => {
                        if (err) {
                            // If rename fails (maybe it was already renamed or is new), just add images
                            db.run("ALTER TABLE products ADD COLUMN images TEXT");
                        }
                    });
                }
            });
            seedDatabase();
        }
    });
  }
});

// Seed data
const seedData = [
  {
    id: "1",
    name: "The Midnight Silk Pinstripe",
    category: "Premium",
    price: 39900,
    images: ["/shirt_hero.png"],
    description: "A masterpiece of textile engineering, woven from a proprietary blend of ultra-fine Italian silk and long-staple cotton. The midnight navy pinstripe commands every room.",
    features: ["Slim-fit tailored", "Mother-of-Pearl buttons", "Spread collar", "French cuffs"],
    fabric: "80% Italian Silk, 20% Long-Staple Cotton",
    isNew: true,
    rating: 4.9,
    reviews: 128,
    inventory: { M: 12, L: 8, XL: 5 },
  },
  {
    id: "2",
    name: "Azure Herringbone Twill",
    category: "Premium",
    price: 29900,
    images: ["/shirt_formal.png"],
    description: "Classic herringbone weave in a breathable Egyptian cotton twill. The azure hue flows effortlessly from boardroom to dinner.",
    features: ["Double-cuff design", "Non-iron finish", "Cutaway collar", "Hidden placket"],
    fabric: "100% Egyptian Cotton Twill",
    isBestseller: true,
    rating: 4.8,
    reviews: 214,
    inventory: { XS: 5, S: 10, M: 20 },
  },
  {
    id: "3",
    name: "Sienna Linen Safari",
    category: "Imported",
    price: 24900,
    images: ["/shirt_linen.png"],
    description: "Premium Irish linen in a warm sienna tone. Relaxed yet refined — the perfect companion for coastal escapes and summer evenings.",
    features: ["Breathable linen", "Chest pockets", "Soft-wash finish", "Button-down collar"],
    fabric: "100% Premium Irish Linen",
    rating: 4.7,
    reviews: 97,
    inventory: { M: 15, L: 15 },
  },
  {
    id: "4",
    name: "Onyx Tuxedo Shirt",
    category: "Premium",
    price: 44900,
    originalPrice: 52900,
    images: ["/shirt_tuxedo.png"],
    description: "The ultimate black-tie essential. Pleated bib front with hidden placket and silk-covered buttons. An ode to timeless elegance.",
    features: ["Pleated bib", "Silk buttons", "Wing collar", "Marcella bib weave"],
    fabric: "Sea Island Cotton Marcella",
    isNew: true,
    rating: 5.0,
    reviews: 56,
    inventory: { S: 5, M: 5 },
  },
  {
    id: "5",
    name: "White Sea Island Cotton",
    category: "Premium",
    price: 34900,
    images: ["https://images.unsplash.com/photo-1621072156002-e2fcced0b170?auto=format&fit=crop&q=90&w=800"],
    description: "The world's rarest cotton. Unmatched softness and luminosity in a crisp optic white that dazzles under any light.",
    features: ["Sea Island Cotton", "Hand-rolled seams", "Classic fit", "Spread collar"],
    fabric: "100% Sea Island Cotton",
    isBestseller: true,
    rating: 4.6,
    reviews: 83,
    inventory: { M: 30, L: 20, XL: 10 },
  },
  {
    id: "6",
    name: "Sage Brushed Flannel",
    category: "Imported",
    price: 22900,
    images: ["/shirt_flannel.png"],
    description: "Ultra-soft brushed cotton flannel in a sage green that speaks of understated luxury. A refined take on weekend dressing.",
    features: ["Brushed finish", "Button-down collar", "Horn buttons", "Chest pocket"],
    fabric: "100% Brushed Cotton Flannel",
    rating: 4.6,
    reviews: 142,
    isNew: true,
    inventory: { M: 25, L: 15 },
  },
  {
    id: "7",
    name: "Ivory Chambray Oxford",
    category: "Imported",
    price: 19900,
    originalPrice: 24900,
    images: ["https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&q=90&w=800"],
    description: "Our signature chambray weave in a warm ivory tone. Breathable, versatile, and unmistakably Lavish.",
    features: ["Oxford weave", "Button-down collar", "Regular fit", "Two-ply fabric"],
    fabric: "100% Chambray Cotton",
    rating: 4.5,
    reviews: 89,
    inventory: { S: 10, M: 10, L: 10 },
  },
  {
    id: "8",
    name: "Slate Grey Merino",
    category: "Imported",
    price: 31900,
    images: ["https://images.unsplash.com/photo-1620012253295-c05818796192?auto=format&fit=crop&q=90&w=800"],
    description: "Extra-fine Merino wool blend for the cooler months. Drapes impeccably, resists wrinkles, and regulates temperature.",
    features: ["Merino wool blend", "Slim fit", "Stand collar", "Anti-wrinkle"],
    fabric: "70% Merino Wool, 30% Cotton",
    isNew: false,
    rating: 4.8,
    reviews: 64,
    inventory: { M: 20, L: 20 },
  }
];

function seedDatabase() {
    db.get('SELECT COUNT(*) as count FROM products', (err, row) => {
        if (err) return console.error(err);
        if (row.count === 0) {
            console.log("Seeding database...");
            const stmt = db.prepare(`INSERT INTO products (id, name, category, price, originalPrice, images, description, features, fabric, isNew, isBestseller, rating, reviews, inventory) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
            
            seedData.forEach(p => {
                const images = JSON.stringify(p.images || [p.image].filter(Boolean));
                const features = JSON.stringify(p.features || []);
                const inv = JSON.stringify(p.inventory || {});
                stmt.run(p.id, p.name, p.category, p.price, p.originalPrice || null, images, p.description, features, p.fabric, p.isNew ? 1 : 0, p.isBestseller ? 1 : 0, p.rating, p.reviews, inv);
            });
            stmt.finalize();
            console.log("Database seeded successfully");
        }
    });
}

// Format product for frontend
function formatProduct(row) {
    let images = [];
    try { images = row.images ? JSON.parse(row.images) : []; } catch(e) {}
    if (!Array.isArray(images)) images = [images].filter(Boolean);

    let features = [];
    try { features = row.features ? JSON.parse(row.features) : []; } catch(e) {}
    if (typeof features === 'string') {
        try { features = JSON.parse(features); } catch(e) { features = features.split(',').map(s=>s.trim()).filter(Boolean); }
    }
    if (!Array.isArray(features)) features = [];

    let inventory = {};
    try { inventory = row.inventory ? JSON.parse(row.inventory) : {}; } catch(e) {}

    return {
        ...row,
        isNew: row.isNew === 1,
        isBestseller: row.isBestseller === 1,
        images,
        features,
        inventory
    };
}

// API Routes
app.get('/api/products', (req, res) => {
    db.all('SELECT * FROM products', [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows.map(formatProduct));
    });
});

app.get('/api/products/:id', (req, res) => {
    db.get('SELECT * FROM products WHERE id = ?', [req.params.id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ error: 'Product not found' });
            return;
        }
        res.json(formatProduct(row));
    });
});

app.post('/api/products', (req, res) => {
    const p = req.body;
    const stmt = db.prepare(`INSERT INTO products (id, name, category, price, originalPrice, images, description, features, fabric, isNew, isBestseller, rating, reviews, inventory) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    stmt.run(
        p.id, p.name, p.category, p.price, p.originalPrice || null, 
        JSON.stringify(p.images || []), p.description, JSON.stringify(p.features || []), 
        p.fabric, p.isNew ? 1 : 0, p.isBestseller ? 1 : 0, 
        p.rating || 5.0, p.reviews || 0, JSON.stringify(p.inventory || {})
    , function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.status(201).json({ id: p.id, message: 'Product created' });
    });
    stmt.finalize();
});

app.put('/api/products/:id', (req, res) => {
    const p = req.body;
    const stmt = db.prepare(`UPDATE products SET name=?, category=?, price=?, originalPrice=?, images=?, description=?, features=?, fabric=?, isNew=?, isBestseller=?, inventory=? WHERE id=?`);
    stmt.run(
        p.name, p.category, p.price, p.originalPrice || null, 
        JSON.stringify(p.images || []), p.description, JSON.stringify(p.features || []), 
        p.fabric, p.isNew ? 1 : 0, p.isBestseller ? 1 : 0, 
        JSON.stringify(p.inventory || {}), req.params.id
    , function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Product updated' });
    });
    stmt.finalize();
});

app.delete('/api/products/:id', (req, res) => {
    db.run('DELETE FROM products WHERE id = ?', [req.params.id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Product deleted' });
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
