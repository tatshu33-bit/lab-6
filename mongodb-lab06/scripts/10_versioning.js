// 10_versioning.js: історія версій товарів (аналог product_price_history з PostgreSQL)
const shop = db.getSiblingDB("technomart");
const sku = "TM-SMT-001";
shop.products_history.drop();
shop.products_history.createIndex({ sku: 1, version: 1 }, { unique: true });
shop.products.updateMany({}, { $set: { version: 1 } });

// зміна: оновлення з перевіркою версії, потім знімок попереднього стану в історію
function update(changes, user) {
  const cur = shop.products.findOne({ sku });
  try {
    const before = shop.products.findOneAndUpdate(
      { sku, version: cur.version },                    // оптимістичне блокування
      { $set: changes, $inc: { version: 1 } },
      { returnDocument: "before" });
    if (!before) return false;
    shop.products_history.insertOne({ sku, version: before.version, snapshot: before,
      changed_fields: Object.keys(changes), changed_by: user, changed_at: new Date() });
    return true;
  } catch (e) {
    print("ВІДХИЛЕНО схемою (код " + e.code + "): " + JSON.stringify(changes));
    return false;
  }
}
// відкат: вміст старої версії стає новою версією
function rollback(toVersion, user) {
  const h = shop.products_history.findOne({ sku, version: toVersion });
  const { _id, version, ...content } = h.snapshot;
  return update(content, user);
}
const state = () => shop.products.findOne({ sku }, { _id: 0, name: 1, price: 1, stock: 1, available: 1, version: 1 });
const show = (title, data) => { print("\n=== " + title + " ==="); printjson(data); };

show("1. Початковий стан", state());
update({ price: 28499 }, "manager_anna");
update({ price: 27999, stock: 20 }, "manager_ivan");
update({ stock: 0, available: false }, "warehouse");
show("2. Після трьох змін", state());

print("\n=== 3. Історія змін ===");
console.table(shop.products_history.find({ sku }).sort({ version: 1 }).toArray().map(h => ({
  version: h.version, price: h.snapshot.price, stock: h.snapshot.stock,
  changed_by: h.changed_by, changed_fields: h.changed_fields.join(", ") })));

const stale = shop.products.updateOne({ sku, version: 1 }, { $set: { price: 1 } });
print("\n4. Зміна за застарілою версією: matchedCount = " + stale.matchedCount);

const n = shop.products_history.countDocuments();
print("\n5. Некоректна зміна");
update({ price: -10 }, "admin");
print("Записів історії до: " + n + ", після: " + shop.products_history.countDocuments());

rollback(1, "admin");
show("6. Після відкату до версії 1", state());
