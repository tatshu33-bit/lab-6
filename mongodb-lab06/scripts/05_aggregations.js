// 05_aggregations.js: агрегаційні pipeline
const shop = db.getSiblingDB("technomart");
function agg(title, col, pipeline) {
  print("\n=== " + title + " ===");
  console.table(shop[col].aggregate(pipeline).toArray());
}
agg("1. Кількість товарів і середня ціна за категоріями", "products", [
  { $group: { _id: "$category", count: { $sum: 1 }, avg_price: { $avg: "$price" } } },
  { $project: { count: 1, avg_price: { $round: ["$avg_price", 0] } } },
  { $sort: { count: -1, _id: 1 } }]);
agg("2. Вартість складських залишків за брендами", "products", [
  { $group: { _id: "$brand", units: { $sum: "$stock" }, value: { $sum: { $multiply: ["$price", "$stock"] } } } },
  { $sort: { value: -1 } }]);
agg("3. Популярність тегів", "products", [
  { $unwind: "$tags" }, { $group: { _id: "$tags", count: { $sum: 1 } } },
  { $sort: { count: -1, _id: 1 } }, { $limit: 7 }]);
agg("4. Середня оцінка товарів", "products", [
  { $unwind: "$reviews" },
  { $group: { _id: "$name", avg_rating: { $avg: "$reviews.rating" }, reviews: { $sum: 1 } } },
  { $sort: { avg_rating: -1, reviews: -1, _id: 1 } }]);
agg("5. Розподіл товарів за ціновими діапазонами ($bucket)", "products", [
  { $bucket: { groupBy: "$price", boundaries: [0, 10000, 30000, 50000, 100000],
               output: { count: { $sum: 1 } } } }]);
agg("6. Топ клієнтів за кількістю куплених товарів", "customers", [
  { $project: { _id: 0, full_name: 1, items: { $size: "$purchased" } } },
  { $sort: { items: -1, full_name: 1 } }, { $limit: 5 }]);
agg("7. Клієнти за містами", "customers", [
  { $group: { _id: "$contacts.city", customers: { $sum: 1 }, types: { $addToSet: "$customer_type" } } },
  { $project: { customers: 1, types: { $reduce: { input: "$types", initialValue: "",
      in: { $concat: ["$$value", { $cond: [{ $eq: ["$$value", ""] }, "", ", "] }, "$$this"] } } } } },
  { $sort: { customers: -1, _id: 1 } }]);
agg("8. Наявність товарів", "products", [
  { $group: { _id: "$available", count: { $sum: 1 }, units: { $sum: "$stock" } } }, { $sort: { _id: -1 } }]);
