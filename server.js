const express = require('express');
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const app = express();
const db = new Database(path.join(__dirname, 'market.db'));

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialize Database
db.exec(`
    CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        barcode TEXT UNIQUE,
        name TEXT,
        price REAL,
        cost REAL,
        stock INTEGER,
        category TEXT
    );
    CREATE TABLE IF NOT EXISTS sales (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        total REAL,
        profit REAL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS sale_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sale_id INTEGER,
        product_id INTEGER,
        quantity INTEGER,
        price REAL
    );
`);

// Check if database is empty before seeding
const productCount = db.prepare("SELECT COUNT(*) as count FROM products").get().count;

if (productCount === 0) {
    console.log("Seeding initial products because database is empty...");
    db.exec(`
        INSERT INTO products (barcode, name, price, cost, stock, category) VALUES 
        -- ألبان
        ('6221234', 'لبن جهينة كامل الدسم 1 لتر', 48.0, 42.0, 100, 'ألبان'),
        ('6221235', 'جبنة عبور لاند فيتا 500 جرام', 45.0, 38.0, 80, 'ألبان'),
        ('6221236', 'جبنة دومتي بلس 250 جرام', 24.0, 20.0, 120, 'ألبان'),
        ('6221258', 'زبادي جهينة طبيعي', 9.0, 7.5, 200, 'ألبان'),
        ('6221259', 'لبن بخيرة 500 مل', 22.0, 19.0, 150, 'ألبان'),
        ('6221260', 'قشطة بوك 170 جرام', 55.0, 48.0, 60, 'ألبان'),
        ('6221261', 'زبدة فيرن 1 كيلو', 140.0, 125.0, 40, 'ألبان'),
        ('6221262', 'جبنة كيري 6 قطع', 42.0, 36.0, 90, 'ألبان'),
        
        -- بقوليات وعطارة
        ('6221237', 'أرز الضحى 1 كيلو', 42.0, 36.0, 150, 'بقوليات'),
        ('6221238', 'مكرونة ريجينا 400 جرام', 18.0, 14.0, 200, 'بقوليات'),
        ('6221263', 'عدس أصفر الضحى 500 جرام', 45.0, 38.0, 80, 'بقوليات'),
        ('6221264', 'فول مدمس حبة كاملة 500 جرام', 32.0, 26.0, 100, 'بقوليات'),
        ('6221265', 'لوبيا الضحى 500 جرام', 65.0, 55.0, 50, 'بقوليات'),
        ('6221243', 'سكر الأسرة 1 كيلو', 35.0, 30.0, 200, 'بقوليات'),
        ('6221252', 'دقيق المطبخ 1 كيلو', 32.0, 26.0, 140, 'بقوليات'),
        ('6221266', 'نشا الذرة كوكس', 12.0, 9.0, 110, 'بقوليات'),
        
        -- زيوت وسمن
        ('6221239', 'زيت كريستال عباد شمس 1.6 لتر', 160.0, 145.0, 50, 'زيوت'),
        ('6221267', 'زيت هلا عباد شمس 750 مل', 75.0, 68.0, 80, 'زيوت'),
        ('6221255', 'سمنة روابي 1.5 كيلو', 185.0, 165.0, 40, 'زيوت'),
        ('6221268', 'سمنة جنه 700 جرام', 95.0, 85.0, 60, 'زيوت'),
        ('6221269', 'زيت زيتون وادي فود 500 مل', 240.0, 210.0, 30, 'زيوت'),
        
        -- مشروبات
        ('6221240', 'بيبسي كانز 330 مل', 15.0, 11.0, 300, 'مشروبات'),
        ('6221244', 'كوكا كولا 2.5 لتر', 45.0, 38.0, 60, 'مشروبات'),
        ('6221242', 'عصير لمار تفاح 1 لتر', 38.0, 32.0, 70, 'مشروبات'),
        ('6221253', 'مياه دساني 1.5 لتر', 10.0, 7.0, 400, 'مشروبات'),
        ('6221270', 'شاي لبتون خرز 100 فتلة', 110.0, 95.0, 85, 'مشروبات'),
        ('6221271', 'شاي العروسة 250 جرام', 55.0, 48.0, 120, 'مشروبات'),
        ('6221272', 'نسكافيه 3 بـ 1 أصلي', 7.0, 5.5, 500, 'مشروبات'),
        ('6221273', 'بن عبد المعبود سادة 100 جرام', 65.0, 55.0, 40, 'مشروبات'),
        
        -- سناكس ومخبوزات
        ('6221241', 'شيبسي عائلي - كباب', 20.0, 16.0, 120, 'سناكس'),
        ('6221245', 'مولتو XXL شوكولاتة', 15.0, 11.0, 100, 'مخبوزات'),
        ('6221274', 'بسكويت أوريو 6 قطع', 12.0, 9.0, 150, 'سناكس'),
        ('6221275', 'كرانشي فلفل حلو عائلي', 15.0, 12.0, 140, 'سناكس'),
        ('6221276', 'شيكولاتة جالاكسي 40 جرام', 25.0, 20.0, 80, 'سناكس'),
        ('6221277', 'كيك توينكيز أصلي', 10.0, 8.0, 110, 'مخبوزات'),
        ('6221278', 'توست ريتش بيك سادة', 45.0, 38.0, 30, 'مخبوزات'),
        
        -- منظفات وعناية
        ('6221246', 'مسحوق أريال لافندر 2.5 كيلو', 280.0, 240.0, 30, 'منظفات'),
        ('6221247', 'صابون فيري ليمون 1 لتر', 65.0, 55.0, 45, 'منظفات'),
        ('6221279', 'برسيل جل لافندر 2.5 لتر', 190.0, 165.0, 40, 'منظفات'),
        ('6221280', 'كلوركس أبيض 1 لتر', 25.0, 20.0, 100, 'منظفات'),
        ('6221281', 'ديتول مطهر 500 مل', 140.0, 120.0, 25, 'منظفات'),
        ('6221282', 'شامبو بانتين 400 مل', 95.0, 80.0, 50, 'منظفات'),
        ('6221283', 'معجون أسنان سيجنال 75 مل', 35.0, 28.0, 70, 'منظفات'),
        
        -- بقالة ومعلبات
        ('6221248', 'صلصة هاينز 360 جرام', 28.0, 22.0, 110, 'بقالة'),
        ('6221251', 'تونة صن شاين قطعة واحدة', 75.0, 65.0, 95, 'معلبات'),
        ('6221284', 'مربى فيتراك فراولة 430 جرام', 55.0, 45.0, 60, 'بقالة'),
        ('6221285', 'عسل نحل امتنان 500 جرام', 120.0, 100.0, 35, 'بقالة'),
        ('6221286', 'طحينة الرشيدي الميزان 230 جرام', 65.0, 55.0, 50, 'بقالة'),
        ('6221287', 'حلاوة طحينية الرشيدي 500 جرام', 95.0, 80.0, 45, 'بقالة'),
        ('6221288', 'خل هاينز 1 لتر', 18.0, 14.0, 200, 'بقالة'),
        ('6221289', 'مرقة دجاج ماجي 12 مكعب', 15.0, 12.0, 300, 'بقالة'),
        
        -- مجمدات ولحوم
        ('6221256', 'لانشون حلواني سادة 1 كيلو', 220.0, 180.0, 15, 'لحوم مصنعة'),
        ('6221290', 'برجر حلواني 8 قطع', 95.0, 80.0, 40, 'لحوم مصنعة'),
        ('6221291', 'كفتة داوود باشا حلواني 400 جرام', 110.0, 90.0, 35, 'لحوم مصنعة'),
        ('6221292', 'بامية بسمة 400 جرام', 35.0, 28.0, 80, 'مجمدات'),
        ('6221293', 'ملوخية جيفركس 400 جرام', 18.0, 14.0, 100, 'مجمدات'),
        ('6221294', 'بطاطس فارم فريتس 1 كيلو', 95.0, 80.0, 60, 'مجمدات'),
        
        ('6221296', 'فوط صحية أولويز 8 قطع', 45.0, 38.0, 150, 'ورقيات'),
        ('6221309', 'فول أمريكانا سادة', 18.0, 15.0, 100, 'معلبات'),
        ('6221310', 'بلوبيف تيجان 340 جرام', 145.0, 125.0, 30, 'معلبات')
    `);

    // Generate 1000 additional items automagically if empty
    const insertProd = db.prepare("INSERT OR IGNORE INTO products (barcode, name, price, cost, stock, category) VALUES (?, ?, ?, ?, ?, ?)");
    for (let i = 1; i <= 1000; i++) {
        insertProd.run(
            `BP${1000+i}`, 
            `منتج إضافي ${i} - عرض خاص`, 
            (Math.random() * 200 + 10).toFixed(2),
            (Math.random() * 100 + 5).toFixed(2),
            100,
            'أصناف متنوعة'
        );
    }
}

// API Routes
app.get('/api/products', (req, res) => {
    const products = db.prepare("SELECT * FROM products").all();
    res.json(products);
});

app.get('/api/stats', (req, res) => {
    const stats = db.prepare(`
        SELECT 
            SUM(total) as sales, 
            SUM(profit) as profit, 
            COUNT(*) as orders,
            (SELECT COUNT(*) FROM products WHERE stock < 10) as low_stock
        FROM sales
    `).get();
    
    res.json({
        sales: (stats.sales || 0).toFixed(2),
        profit: (stats.profit || 0).toFixed(2),
        orders: stats.orders || 0,
        low_stock: stats.low_stock || 0
    });
});

app.get('/api/reports', (req, res) => {
    const sales = db.prepare("SELECT * FROM sales ORDER BY created_at DESC LIMIT 50").all();
    res.json(sales);
});

app.post('/api/checkout', (req, res) => {
    const { items, total } = req.body;
    let profit = 0;
    
    const transaction = db.transaction(() => {
        const saleStmt = db.prepare("INSERT INTO sales (total, profit) VALUES (?, 0)");
        const result = saleStmt.run(total);
        const saleId = result.lastInsertRowid;
        
        for (const item of items) {
            const product = db.prepare("SELECT * FROM products WHERE id = ?").get(item.id);
            const item_profit = (item.price - product.cost) * item.quantity;
            profit += item_profit;
            
            db.prepare("INSERT INTO sale_items (sale_id, product_id, quantity, price) VALUES (?, ?, ?, ?)").run(
                saleId, item.id, item.quantity, item.price
            );
            db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?").run(item.quantity, item.id);
        }
        
        db.prepare("UPDATE sales SET profit = ? WHERE id = ?").run(profit, saleId);
        return saleId;
    });
    
    const saleId = transaction();
    res.json({ success: true, sale_id: saleId });
});

app.post('/api/products', (req, res) => {
    const { barcode, name, price, cost, stock, category } = req.body;
    db.prepare("INSERT INTO products (barcode, name, price, cost, stock, category) VALUES (?, ?, ?, ?, ?, ?)")
      .run(barcode, name, price, cost, stock, category);
    res.json({ success: true });
});

// Serve Frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Use dynamic port for cloud or 8080 locally
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`MarketPro running at port ${PORT}`);
});
