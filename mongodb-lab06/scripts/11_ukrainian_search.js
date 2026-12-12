// 11_ukrainian_search.js: пошук українською з урахуванням словоформ
// (потрібен текстовий індекс з 06_compound_text_index.js)
const shop = db.getSiblingDB("technomart");
const STOP = new Set(["з", "із", "та", "і", "й", "для", "в", "у", "на", "до", "від", "по"]);

const tokens = text => text.toLowerCase().replace(/['’ʼ]/g, "")
  .split(/[^a-zа-яіїєґ0-9]+/).filter(w => w.length > 1 && !STOP.has(w));
const stem = w => w.length > 5 ? w.slice(0, 5) : w;          // «навушників», «навушники» -> «навуш»
const stems = text => [...new Set(tokens(text).map(stem))];

shop.products.find().forEach(d => shop.products.updateOne({ _id: d._id },
  { $set: { search_terms: stems(d.name + " " + d.description + " " + d.category) } }));
shop.products.createIndex({ search_terms: 1 });

const builtIn = q => shop.products.find({ $text: { $search: q } }, { _id: 0, name: 1 }).toArray().map(d => d.name);
const own = q => shop.products.find({ search_terms: { $all: stems(q) } }, { _id: 0, name: 1 }).toArray().map(d => d.name);

["навушників", "камера", "ноутбуків", "ігрового ноутбука", "телевізори", "зарядку"].forEach(q => {
  print("\n=== Запит: " + q + " ===");
  print("$text:        " + (builtIn(q).join("; ") || "нічого"));
  print("власний пошук: " + (own(q).join("; ") || "нічого"));
});
