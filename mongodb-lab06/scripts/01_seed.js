// 01_seed.js: база technomart, три колекції по 10 документів (дані з ЛР4/ЛР5)
const shop = db.getSiblingDB("technomart");
shop.dropDatabase();
["suppliers", "products", "customers"].forEach(c => shop.createCollection(c));

// ===== suppliers (10): [назва, контактна особа, телефон, email, місто, область, довгота, широта, категорії, рік, рейтинг]
const suppliers = [
  ['ТОВ "Електроніка Плюс"', "Петренко Микола Іванович", "+380445551234", "info@electronicplus.ua", "Київ", "м. Київ", 30.5234, 50.4501, ["смартфони", "телевізори"], 2012, 4.8],
  ['ПП "Комп\'ютерні технології"', "Іваненко Олена Петрівна", "+380322334455", "sales@comptech.ua", "Львів", "Львівська область", 24.0297, 49.8397, ["ноутбуки", "аудіо"], 2015, 4.6],
  ['ТОВ "Мобільний світ"', "Коваленко Андрій Сергійович", "+380577889900", "orders@mobileworld.ua", "Харків", "Харківська область", 36.2304, 49.9935, ["смартфони"], 2016, 4.3],
  ['ТОВ "Техно Імпорт"', "Шевченко Марія Олександрівна", "+380482556677", "import@technoimport.ua", "Одеса", "Одеська область", 30.7233, 46.4825, ["смартфони", "побутова техніка"], 2010, 4.5],
  ['ПАТ "Дніпро Електронікс"', "Мельник Віктор Васильович", "+380563445566", "sales@dnipro-electronics.ua", "Дніпро", "Дніпропетровська область", 35.0462, 48.4647, ["ноутбуки"], 2008, 4.1],
  ['ТОВ "Львівські комп\'ютери"', "Гнатенко Ірина Михайлівна", "+380322998877", "lvivpc@gmail.com", "Львів", "Львівська область", 24.0100, 49.8300, ["ноутбуки", "аксесуари"], 2018, 4.4],
  ['ТОВ "Запорізька електроніка"', "Савченко Олександр Петрович", "+380612223344", "info@zp-electronics.ua", "Запоріжжя", "Запорізька область", 35.1396, 47.8388, ["ноутбуки"], 2014, 3.9],
  ['ПП "Прикарпатські технології"', "Федоренко Наталія Іванівна", "+380342556789", "contact@prykarpattech.ua", "Івано-Франківськ", "Івано-Франківська область", 24.7111, 48.9226, ["телевізори", "аксесуари"], 2019, 4.2],
  ['ТОВ "Волинь Тех"', "Романюк Павло Степанович", "+380332771122", "office@volyntech.ua", "Луцьк", "Волинська область", 25.3254, 50.7472, ["аксесуари"], 2020, 4.7],
  ['ПП "Чернігів Гаджет"', "Остапенко Дарина Вікторівна", "+380462653344", "sales@chgadget.ua", "Чернігів", "Чернігівська область", 31.2893, 51.4982, ["планшети"], 2021, 4.0]
];
shop.suppliers.insertMany(suppliers.map(s => ({
  company_name: s[0],
  contact: { person: s[1], phone: s[2], email: s[3] },
  address: { city: s[4], region: s[5], location: { type: "Point", coordinates: [s[6], s[7]] } },
  categories: s[8], since: s[9], rating: s[10]
})));

const sup = shop.suppliers.find().sort({ _id: 1 }).toArray();

// ===== products (10) =====
const rev = (customer, rating, date) => ({ customer, rating, date: new Date(date) });
function product(name, sku, brand, s, category, price, stock, tags, warranty, color, description, reviews) {
  return { name, sku, brand, supplier: sup[s].company_name, supplier_id: sup[s]._id, category, price, stock,
           available: stock > 0, tags, specs: { warranty_months: warranty, color }, description, reviews };
}
shop.products.insertMany([
  product("iPhone 15 128GB", "TM-SMT-001", "Apple", 0, "смартфони", 29999, 25, ["5G", "камера", "флагман"], 12, "чорний",
    "Смартфон з процесором A16 Bionic та покращеною камерою",
    [rev("petrov_ivan", 5, "2024-01-20"), rev("melnyk_olga", 4, "2024-02-11")]),
  product("Samsung Galaxy S24 256GB", "TM-SMT-002", "Samsung", 1, "смартфони", 27999, 18, ["5G", "AMOLED", "флагман"], 12, "фіолетовий",
    "Флагманський смартфон з екраном Dynamic AMOLED 2X", [rev("ivanova_maria", 5, "2024-02-02")]),
  product("Xiaomi Redmi Note 13 Pro", "TM-SMT-003", "Xiaomi", 2, "смартфони", 12999, 45, ["AMOLED", "камера", "бюджетний"], 12, "синій",
    "Доступний смартфон з якісною камерою та великою батареєю",
    [rev("kravchenko_max", 4, "2024-03-30"), rev("pavlenko_o", 3, "2024-04-05")]),
  product("MacBook Air M2 13", "TM-NTB-001", "Apple", 1, "ноутбуки", 45999, 15, ["ультрабук", "SSD"], 12, "сріблястий",
    "Ультратонкий ноутбук з процесором M2 для роботи та навчання", [rev("bizsystems", 5, "2024-01-28")]),
  product("ASUS ROG Strix G15", "TM-NTB-002", "ASUS", 2, "ноутбуки", 42999, 12, ["ігровий", "SSD", "RTX"], 24, "чорний",
    "Ігровий ноутбук з потужною графікою RTX 4060",
    [rev("kravchenko_max", 5, "2024-06-20"), rev("petrov_ivan", 4, "2024-05-09")]),
  product("Samsung QLED 55 4K", "TM-TVA-001", "Samsung", 0, "телевізори", 34999, 10, ["4K", "QLED", "Smart TV"], 24, "чорний",
    "Телевізор з квантовими точками та функціями Smart TV", [rev("fedorenko_media", 4, "2024-03-25")]),
  product("LG OLED C3 65 4K", "TM-TVA-002", "LG", 3, "телевізори", 62999, 0, ["4K", "OLED", "Smart TV"], 24, "чорний",
    "OLED телевізор з ідеальним чорним кольором для домашнього кінотеатру", []),
  product("iPad Air M2 11", "TM-TAB-001", "Apple", 1, "планшети", 23999, 15, ["стилус", "Wi-Fi"], 12, "синій",
    "Планшет з процесором M2 та підтримкою стилуса для навчання і малювання", [rev("sydorenko_t", 5, "2024-05-01")]),
  product("Apple AirPods Pro 2", "TM-ACC-001", "Apple", 1, "аксесуари", 8999, 30, ["бездротовий", "шумозаглушення"], 12, "білий",
    "Бездротові навушники з активним шумозаглушенням",
    [rev("melnyk_olga", 5, "2024-02-15"), rev("tkachenko_anna", 4, "2024-04-10")]),
  product("Кабель USB-C 2м", "TM-ACC-002", "Baseus", 7, "аксесуари", 699, 100, ["USB-C", "зарядка"], 6, "білий",
    "Зарядний кабель для швидкої зарядки смартфонів і планшетів", [rev("ivanova_maria", 3, "2024-02-03")])
]);

// ===== customers (10) =====
function customer(username, full_name, type, company_name, email, phone, city, registered, purchased, status) {
  const doc = { username, full_name, customer_type: type, email, contacts: { phone, city },
                registered: new Date(registered), purchased, status };
  if (company_name) doc.company_name = company_name;
  return doc;
}
shop.customers.insertMany([
  customer("petrov_ivan", "Петров Іван Миколайович", "individual", null, "petrov.ivan@gmail.com", "+380501234567", "Київ", "2023-01-15", ["TM-SMT-001", "TM-NTB-002"], "active"),
  customer("ivanova_maria", "Іванова Марія Сергіївна", "individual", null, "ivanova.maria@ukr.net", "+380661234568", "Харків", "2023-02-20", ["TM-SMT-002", "TM-ACC-002"], "active"),
  customer("bizsystems", "Коваленко Андрій Петрович", "company", 'ТОВ "Бізнес Сістемс"', "kovalenko@bizsystems.ua", "+380441234569", "Київ", "2023-01-10", ["TM-NTB-001"], "active"),
  customer("melnyk_olga", "Мельник Ольга Іванівна", "individual", null, "melnyk.olga@gmail.com", "+380631234570", "Львів", "2023-03-05", ["TM-SMT-001", "TM-ACC-001"], "active"),
  customer("sydorenko_t", "Сидоренко Тетяна Миколаївна", "individual", null, "sydorenko.tetyana@gmail.com", "+380321234574", "Львів", "2023-05-18", ["TM-TAB-001"], "active"),
  customer("pavlenko_o", "Павленко Олексій Іванович", "individual", null, "pavlenko.oleksiy@meta.ua", "+380501234575", "Харків", "2023-03-22", ["TM-SMT-003"], "inactive"),
  customer("fedorenko_media", "Федоренко Ірина Петрівна", "company", 'ТОВ "Медіа Продакшн"', "fedorenko@mediaproduction.ua", "+380441234576", "Київ", "2022-12-08", ["TM-TVA-001"], "active"),
  customer("kravchenko_max", "Кравченко Максим Олександрович", "individual", null, "kravchenko.max@gmail.com", "+380671234577", "Львів", "2023-06-10", ["TM-NTB-002", "TM-SMT-003", "TM-ACC-001"], "active"),
  customer("tkachenko_anna", "Ткаченко Анна Сергіївна", "individual", null, "tkachenko.anna@ukr.net", "+380991234578", "Дніпро", "2023-04-25", ["TM-ACC-001"], "suspended"),
  customer("boyko_s", "Бойко Світлана Петрівна", "individual", null, "boyko.svitlana@gmail.com", "+380631234580", "Одеса", "2023-07-03", [], "active")
]);

["suppliers", "products", "customers"].forEach(c => print(c + ": " + shop[c].countDocuments() + " документів"));
print("\nПриклад документа products:");
printjson(shop.products.findOne({ sku: "TM-SMT-001" }));
