// 06_compound_text_index.js: складені та текстовий індекси (потрібна products_perf з 03_indexes.js)
const shop = db.getSiblingDB("technomart");
const col = shop.products_perf;
try { col.dropIndex("category_1_available_1_price_-1"); } catch (e) {}

const run = () => col.find({ category: "ноутбуки", available: false }).sort({ price: -1 });
function stats(stage) {
  run().explain("executionStats");
  const e = run().explain("executionStats");
  const plan = JSON.stringify(e.queryPlanner.winningPlan);
  const s = e.executionStats;
  return { stage, scan: plan.includes("IXSCAN") ? "IXSCAN" : "COLLSCAN", sortInMemory: plan.includes('"SORT"'),
           examined: s.totalDocsExamined, returned: s.nReturned, ms: s.executionTimeMillis };
}
const before = stats("до");
col.createIndex({ category: 1, available: 1, price: -1 });
console.table([before, stats("після")]);

shop.products.createIndex({ category: 1, price: 1 });
shop.products.createIndex({ available: 1, stock: 1 });
shop.customers.createIndex({ status: 1, "contacts.city": 1 });

// ---------- текстовий індекс ----------
shop.products.createIndex({ name: "text", description: "text" },
  { default_language: "none", weights: { name: 5, description: 1 }, name: "products_text" });

function search(title, text) {
  print("\n=== " + title + ": " + text + " ===");
  printjson(shop.products.find({ $text: { $search: text } }, { _id: 0, name: 1, score: { $meta: "textScore" } })
    .sort({ score: { $meta: "textScore" } }).toArray());
}
search("Одне слово", "смартфон");
search("Точна фраза", "\"активним шумозаглушенням\"");
search("Виключення слова", "смартфон -флагманський");
search("Кілька слів з релевантністю", "ноутбук ігровий");
