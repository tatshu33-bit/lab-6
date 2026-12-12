// 08_validation.js: валідація схеми JSON Schema
const shop = db.getSiblingDB("technomart");

const productSchema = {
  bsonType: "object",
  required: ["name", "sku", "category", "price", "stock", "available"],
  properties: {
    name: { bsonType: "string", minLength: 2, maxLength: 100 },
    sku: { bsonType: "string", pattern: "^TM-[A-Z]{3}-[0-9]{3}$" },
    category: { bsonType: "string" },
    price: { bsonType: "number", minimum: 0, exclusiveMinimum: true },
    stock: { bsonType: "int", minimum: 0 },
    available: { bsonType: "bool" },
    tags: { bsonType: "array", items: { bsonType: "string" } },
    reviews: { bsonType: "array", items: { bsonType: "object", required: ["customer", "rating"],
      properties: { customer: { bsonType: "string" }, rating: { bsonType: "int", minimum: 1, maximum: 5 } } } }
  }
};
const customerSchema = {
  bsonType: "object",
  required: ["username", "full_name", "email", "customer_type", "status"],
  properties: {
    username: { bsonType: "string", minLength: 3 },
    email: { bsonType: "string", pattern: "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$" },
    customer_type: { enum: ["individual", "company"] },
    status: { enum: ["active", "inactive", "suspended"] }
  },
  // аналог CHECK з PostgreSQL: компанія повинна мати назву
  anyOf: [ { properties: { customer_type: { enum: ["individual"] } } }, { required: ["company_name"] } ]
};

[["products", productSchema], ["customers", customerSchema]].forEach(([name, schema]) => {
  shop.runCommand({ collMod: name, validator: { $jsonSchema: schema }, validationLevel: "strict", validationAction: "error" });
  print(name + ": документів, що не відповідають схемі: " + shop[name].countDocuments({ $nor: [{ $jsonSchema: schema }] }));
});

function tryInsert(col, title, doc) {
  try { shop[col].insertOne(doc); print(title + " -> ВСТАВЛЕНО"); }
  catch (e) { print(title + " -> ВІДХИЛЕНО (код " + e.code + ")"); }
}
const good = { name: "Тестовий товар", sku: "TM-TST-001", category: "тест", price: 100, stock: 1, available: true };
const { name, ...noName } = good;
const person = { username: "test_user", full_name: "Тест", email: "test@example.com", customer_type: "individual", status: "active" };

print("\n=== Тести products ===");
tryInsert("products", "1. від'ємна ціна", { ...good, price: -5 });
tryInsert("products", "2. немає поля name", noName);
tryInsert("products", "3. від'ємний залишок", { ...good, stock: -1 });
tryInsert("products", "4. неправильний SKU", { ...good, sku: "123" });
tryInsert("products", "5. ціна рядком", { ...good, price: "100" });
tryInsert("products", "6. число серед тегів", { ...good, tags: ["a", 5] });
tryInsert("products", "7. оцінка 9", { ...good, reviews: [{ customer: "x", rating: 9 }] });
tryInsert("products", "8. коректний документ", { ...good });
print("\n=== Тести customers ===");
tryInsert("customers", "9. некоректний email", { ...person, email: "not-an-email" });
tryInsert("customers", "10. невідомий статус", { ...person, status: "banned" });
tryInsert("customers", "11. компанія без назви", { ...person, customer_type: "company" });

shop.products.deleteOne({ sku: "TM-TST-001" });
print("\nТоварів після тестів: " + shop.products.countDocuments());
