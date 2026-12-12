// 04_queries.js: складні запити
const shop = db.getSiblingDB("technomart");
const p = { _id: 0, name: 1, category: 1, price: 1, stock: 1 };
const c = { _id: 0, full_name: 1, "contacts.city": 1, status: 1 };
function q(title, col, filter, fields) {
  print("\n=== " + title + " ===");
  printjson(shop[col].find(filter, fields).toArray());
}
q("1. $and + $or: (в наявності або дешевше 1000) і категорія зі списку", "products",
  { $and: [ { $or: [{ available: true }, { price: { $lt: 1000 } }] }, { category: { $in: ["смартфони", "аксесуари"] } } ] }, p);
q("2. $in: бренди Apple, LG", "products", { brand: { $in: ["Apple", "LG"] } }, p);
q("3. $nin: крім смартфонів і ноутбуків", "products", { category: { $nin: ["смартфони", "ноутбуки"] } }, p);
q("4. $regex: назва починається з Samsung або Sa...", "products", { name: { $regex: "^sa", $options: "i" } }, p);
q("5. $all: теги 4K і Smart TV", "products", { tags: { $all: ["4K", "Smart TV"] } }, p);
q("6. $size: рівно два відгуки", "products", { reviews: { $size: 2 } }, p);
q("7. $elemMatch: є відгук з оцінкою 5 після 2024-05-01", "products",
  { reviews: { $elemMatch: { rating: 5, date: { $gte: new Date("2024-05-01") } } } }, p);
q("8. Вкладені поля: гарантія 24 міс. і чорний колір", "products", { "specs.warranty_months": 24, "specs.color": "чорний" }, p);
q("9. $exists + $ne: клієнти-компанії, не призупинені", "customers",
  { company_name: { $exists: true }, status: { $ne: "suspended" } }, c);
q("10. $or: клієнти з Києва або Львова з 2+ покупками", "customers",
  { "contacts.city": { $in: ["Київ", "Львів"] }, "purchased.1": { $exists: true } }, c);
q("11. $nor: не Apple і не дорожче 20 000", "products", { $nor: [{ brand: "Apple" }, { price: { $gt: 20000 } }] }, p);
q("12. $expr: вартість складського залишку понад 500 000 грн", "products",
  { $expr: { $gt: [{ $multiply: ["$price", "$stock"] }, 500000] } }, p);
