// 03_indexes.js: три індекси та порівняння швидкості запитів до/після
const shop = db.getSiblingDB("technomart");

// ---------- тестова колекція на 200 000 документів ----------
const col = shop.products_perf;
col.drop();
const brands = ["Apple", "Samsung", "Xiaomi", "ASUS", "Lenovo", "HP", "Dell", "LG", "Sony", "Logitech"];
const cats = ["смартфони", "ноутбуки", "телевізори", "планшети", "аксесуари", "побутова техніка", "фото"];
let batch = [];
for (let i = 1; i <= 200000; i++) {
  batch.push({
    name: "Товар " + i,
    sku: "PERF-" + String(i).padStart(7, "0"),
    brand: brands[i % brands.length],
    category: cats[i % cats.length],
    price: 200 + (i * 37) % 60000,
    stock: i % 120,
    available: i % 120 !== 0
  });
  if (batch.length === 10000) { col.insertMany(batch); batch = []; }
}
print("products_perf: " + col.countDocuments() + " документів");

const queries = [
  ["Q1: пошук за назвою", () => col.find({ name: "Товар 150000" })],
  ["Q2: бренд + ціна від 30 000, сортування за ціною", () => col.find({ brand: "Apple", price: { $gte: 30000 } }).sort({ price: -1 })],
  ["Q3: пошук за артикулом (SKU)", () => col.find({ sku: "PERF-0150000" })]
];

function measure() {
  return queries.map(([query, run]) => {
    run().explain("executionStats");                       // прогрів кешу
    const e = run().explain("executionStats");
    const plan = JSON.stringify(e.queryPlanner.winningPlan);
    const s = e.executionStats;
    return { query, stage: /IXSCAN|EXPRESS/.test(plan) ? "IXSCAN" : "COLLSCAN",
             examined: s.totalDocsExamined, returned: s.nReturned, ms: s.executionTimeMillis };
  });
}

print("\n=== ДО створення індексів ===");
const before = measure();
console.table(before);

print("\n=== Створення індексів ===");
print(col.createIndex({ name: 1 }));                       // простий
print(col.createIndex({ brand: 1, price: -1 }));           // складений
print(col.createIndex({ sku: 1 }, { unique: true }));      // унікальний

print("\n=== ПІСЛЯ створення індексів ===");
const after = measure();
console.table(after);

print("\n=== Порівняння ===");
console.table(before.map((b, i) => ({ query: b.query, before_ms: b.ms, after_ms: after[i].ms,
  before_examined: b.examined, after_examined: after[i].examined })));

// ті самі типи індексів на основній колекції
shop.products.createIndex({ name: 1 });
shop.products.createIndex({ brand: 1, price: -1 });
shop.products.createIndex({ sku: 1 }, { unique: true });
print("\nІндекси колекції products:");
printjson(shop.products.getIndexes().map(i => ({ name: i.name, key: i.key, unique: !!i.unique })));
