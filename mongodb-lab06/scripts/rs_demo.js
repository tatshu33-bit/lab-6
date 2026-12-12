// rs_demo.js: стан набору реплік, запис на PRIMARY, читання зі SECONDARY
db.getMongo().setReadPref("primary");
rs.status().members.forEach(m => print(m.name + "  " + m.stateStr));
const shop = db.getSiblingDB("technomart_rs");
printjson(shop.orders.insertOne({ customer: "petrov_ivan", sku: "TM-ACC-001", at: new Date() }, { writeConcern: { w: "majority", wtimeout: 5000 } }));
db.getMongo().setReadPref("secondary");
print("Читання зі SECONDARY, документів: " + shop.orders.countDocuments());
