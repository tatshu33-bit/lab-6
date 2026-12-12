// 07_lookup_view.js: $lookup та представлення
const shop = db.getSiblingDB("technomart");
const show = (title, data) => { print("\n=== " + title + " ==="); console.table(data); };

show("1. Товари з даними постачальника", shop.products.aggregate([
  { $lookup: { from: "suppliers", localField: "supplier_id", foreignField: "_id", as: "s" } },
  { $unwind: "$s" },
  { $project: { _id: 0, name: 1, supplier: "$s.company_name", city: "$s.address.city", rating: "$s.rating" } }
]).toArray());

show("2. Постачальники та кількість їхніх товарів", shop.suppliers.aggregate([
  { $lookup: { from: "products", localField: "_id", foreignField: "supplier_id", as: "items" } },
  { $project: { _id: 0, company_name: 1, products: { $size: "$items" }, units: { $sum: "$items.stock" } } },
  { $sort: { products: -1, company_name: 1 } }
]).toArray());

show("3. Клієнти та сума куплених товарів", shop.customers.aggregate([
  { $lookup: { from: "products", localField: "purchased", foreignField: "sku", as: "items" } },
  { $project: { _id: 0, full_name: 1, items: { $size: "$items" }, total: { $sum: "$items.price" } } },
  { $sort: { total: -1 } }
]).toArray());

show("4. $lookup з pipeline та let: дорогі товари (> 20 000) кожного постачальника", shop.suppliers.aggregate([
  { $lookup: { from: "products", let: { sid: "$_id" }, as: "expensive", pipeline: [
      { $match: { $expr: { $and: [{ $eq: ["$supplier_id", "$$sid"] }, { $gt: ["$price", 20000] }] } } },
      { $project: { _id: 0, name: 1 } } ] } },
  { $match: { "expensive.0": { $exists: true } } },
  { $project: { _id: 0, company_name: 1, count: { $size: "$expensive" } } }
]).toArray());

// ---------- представлення ----------
["available_products", "products_with_suppliers", "category_stats"].forEach(v => shop[v].drop());
shop.createView("available_products", "products", [
  { $match: { available: true } },
  { $project: { _id: 0, name: 1, category: 1, price: 1, stock: 1 } }]);
shop.createView("products_with_suppliers", "products", [
  { $lookup: { from: "suppliers", localField: "supplier_id", foreignField: "_id", as: "s" } },
  { $unwind: "$s" },
  { $project: { _id: 0, name: 1, price: 1, supplier: "$s.company_name", phone: "$s.contact.phone" } }]);
shop.createView("category_stats", "products", [
  { $group: { _id: "$category", count: { $sum: 1 }, min_price: { $min: "$price" }, max_price: { $max: "$price" } } },
  { $sort: { _id: 1 } }]);

show("Список представлень", shop.getCollectionInfos({ type: "view" }).map(v => ({ name: v.name, viewOn: v.options.viewOn })));
show("available_products (дешевші за 10 000)", shop.available_products.find({ price: { $lt: 10000 } }).toArray());
show("category_stats", shop.category_stats.find().toArray());
