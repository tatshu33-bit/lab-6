// 09_geo_ttl.js: геопросторові (2dsphere) та TTL-індекси
const shop = db.getSiblingDB("technomart");
const show = (title, data) => { print("\n=== " + title + " ==="); console.table(data); };
const point = (lng, lat) => ({ type: "Point", coordinates: [lng, lat] });

shop.stores.drop();
shop.stores.insertMany([
  { name: "ТехноМарт Київ", location: point(30.5234, 50.4501) },
  { name: "ТехноМарт Львів", location: point(24.0297, 49.8397) },
  { name: "ТехноМарт Харків", location: point(36.2304, 49.9935) },
  { name: "ТехноМарт Одеса", location: point(30.7233, 46.4825) },
  { name: "ТехноМарт Дніпро", location: point(35.0462, 48.4647) }
]);
shop.stores.createIndex({ location: "2dsphere" });
shop.suppliers.createIndex({ "address.location": "2dsphere" });

show("1. $geoNear: відстані від Вінниці до магазинів", shop.stores.aggregate([
  { $geoNear: { near: point(28.4682, 49.2331), distanceField: "m", spherical: true } },
  { $project: { _id: 0, name: 1, km: { $round: [{ $divide: ["$m", 1000] }, 0] } } }]).toArray());
show("2. $near: магазини в радіусі 450 км від Києва", shop.stores.find(
  { location: { $near: { $geometry: point(30.5234, 50.4501), $maxDistance: 450000 } } }, { _id: 0, name: 1 }).toArray());
show("3. $geoWithin: постачальники в радіусі 150 км від Львова", shop.suppliers.find(
  { "address.location": { $geoWithin: { $centerSphere: [[24.0297, 49.8397], 150 / 6378.1] } } },
  { _id: 0, company_name: 1 }).toArray());
show("4. П'ять найближчих до Києва постачальників", shop.suppliers.find(
  { "address.location": { $near: { $geometry: point(30.5234, 50.4501) } } }, { _id: 0, company_name: 1 }).limit(5).toArray());

// ---------- TTL: покинуті кошики ----------
shop.carts.drop();
shop.carts.createIndex({ updated_at: 1 }, { expireAfterSeconds: 3600 });    // кошик живе 1 годину після останньої зміни
const old = new Date(Date.now() - 2 * 3600 * 1000);
shop.carts.insertMany([
  { customer: "petrov_ivan", sku: "TM-ACC-001", updated_at: old },
  { customer: "boyko_s", sku: "TM-TAB-001", updated_at: old },
  { customer: "melnyk_olga", sku: "TM-ACC-002", updated_at: new Date() },
  { customer: "bizsystems", sku: "TM-NTB-001", updated_at: new Date() }
]);
show("Кошики одразу після вставки", shop.carts.find({}, { _id: 0, customer: 1, updated_at: 1 }).toArray());
print("Очікування фонового процесу TTL (до 2 хвилин)...");
for (let i = 0; i < 26 && shop.carts.countDocuments() > 2; i++) sleep(5000);
show("Кошики після спрацювання TTL", shop.carts.find({}, { _id: 0, customer: 1, updated_at: 1 }).toArray());
