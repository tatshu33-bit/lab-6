// 02_crud.js: CRUD-операції (наприкінці дані повертаються у початковий стан)
const shop = db.getSiblingDB("technomart");
const show = (title, data) => { print("\n=== " + title + " ==="); printjson(data); };
const brief = { _id: 0, name: 1, price: 1, stock: 1 };

// ---------- CREATE ----------
show("insertOne: новий товар", shop.products.insertOne({
  name: "Google Pixel 8 128GB", sku: "TM-SMT-004", brand: "Google", category: "смартфони",
  price: 24999, stock: 12, available: true, tags: ["5G", "камера"], temp: true }));
show("insertMany: два тимчасові товари", shop.products.insertMany([
  { name: "Logitech MX Keys", sku: "TM-ACC-003", category: "аксесуари", price: 3999, stock: 18, available: true, temp: true },
  { name: "Panasonic NN-ST45KW", sku: "TM-APP-001", category: "побутова техніка", price: 4999, stock: 25, available: true, temp: true }
]));

// ---------- READ ----------
show("Рівність: смартфони", shop.products.find({ category: "смартфони" }, brief).toArray());
show("$gt і $lte: ціна від 10 000 до 30 000", shop.products.find({ price: { $gt: 10000, $lte: 30000 } }, brief).toArray());
show("Пошук у масиві: тег 5G", shop.products.find({ tags: "5G" }, brief).toArray());
show("$or: бренд LG або ціна < 1000", shop.products.find({ $or: [{ brand: "LG" }, { price: { $lt: 1000 } }] }, brief).toArray());
show("$and: Apple і в наявності", shop.products.find({ $and: [{ brand: "Apple" }, { available: true }] }, brief).toArray());
show("Регулярний вираз: назва містить samsung", shop.products.find({ name: /samsung/i }, brief).toArray());
show("sort + limit: три найдорожчі", shop.products.find({}, brief).sort({ price: -1 }).limit(3).toArray());
show("findOne з вкладеним документом: клієнт зі Львова",
  shop.customers.findOne({ "contacts.city": "Львів" }, { _id: 0, full_name: 1, contacts: 1 }));

// ---------- UPDATE ----------
const iphone = { sku: "TM-SMT-001" };
const original = shop.products.findOne(iphone);
show("$set: нова ціна", shop.products.updateOne(iphone, { $set: { price: 28999 } }));
show("$push: новий відгук", shop.products.updateOne(iphone,
  { $push: { reviews: { customer: "boyko_s", rating: 5, date: new Date() } } }));
show("$inc: продано 2 шт.", shop.products.updateOne(iphone, { $inc: { stock: -2 } }));
show("Документ після змін", shop.products.findOne(iphone, { _id: 0, price: 1, stock: 1, reviews: 1 }));
show("$unset: прибрати поле specs.color", shop.products.updateOne(iphone, { $unset: { "specs.color": "" } }));
show("updateMany: позначка premium для товарів від 40 000",
  shop.products.updateMany({ price: { $gte: 40000 } }, { $set: { premium: true } }));
show("replaceOne: повна заміна тимчасового документа", shop.products.replaceOne({ sku: "TM-SMT-004" },
  { name: "Google Pixel 8a", sku: "TM-SMT-004", category: "смартфони", price: 19999, stock: 7, available: true, temp: true }));
show("Після replaceOne поля brand і tags зникли", shop.products.findOne({ sku: "TM-SMT-004" }, { _id: 0 }));

// ---------- DELETE ----------
show("deleteOne", shop.products.deleteOne({ sku: "TM-APP-001" }));
show("deleteMany за умовою temp: true", shop.products.deleteMany({ temp: true }));

// повернення початкового стану
shop.products.replaceOne(iphone, original);
shop.products.updateMany({}, { $unset: { premium: "" } });
print("\nТоварів у колекції: " + shop.products.countDocuments());
