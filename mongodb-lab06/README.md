# Лабораторна робота №6: Робота з СУБД MongoDB

Предметна область: інтернет-магазин «ТехноМарт», та сама, що в [лабораторній №5](https://github.com/tatshu33-bit/lab5) (база `technomart`, колекції `products`, `suppliers`, `customers`).

**Автор:** Кондратюк Дмитро Михайлович
**Група:** ІПЗ-33
**Рівень виконання:** 3
**Звіт:** [docs/report_lab06.md](docs/report_lab06.md)

## Що реалізовано

- **Рівень 1:** три колекції по 10 документів, CRUD, три індекси та порівняння швидкості на 200 000 документів
- **Рівень 2:** складні запити, агрегації, складені та текстовий індекси, `$lookup`, представлення
- **Рівень 3:** JSON Schema, геопросторові та TTL-індекси, версіонування, пошук українською, реплікація, резервне копіювання, порівняння з PostgreSQL

## Вимоги

MongoDB Community Server, `mongosh`, MongoDB Database Tools; сервер на `localhost:27017` без автентифікації.

## Запуск

З кореня репозиторію, по порядку:

```powershell
mongosh --quiet --file scripts/01_seed.js
mongosh --quiet --file scripts/02_crud.js
mongosh --quiet --file scripts/03_indexes.js
mongosh --quiet --file scripts/04_queries.js
mongosh --quiet --file scripts/05_aggregations.js
mongosh --quiet --file scripts/06_compound_text_index.js
mongosh --quiet --file scripts/07_lookup_view.js
mongosh --quiet --file scripts/08_validation.js
mongosh --quiet --file scripts/09_geo_ttl.js
mongosh --quiet --file scripts/10_versioning.js
mongosh --quiet --file scripts/11_ukrainian_search.js
```

- `01_seed.js` видаляє та створює базу заново. Щоб повторити будь-який крок, почніть з нього.
- `06` використовує `products_perf` із `03`, а `11` використовує текстовий індекс із `06`.
- `09` чекає на фоновий процес TTL (близько 1-2 хвилин).

## Резервне копіювання

```powershell
powershell -ExecutionPolicy Bypass -File scripts\backup.ps1
mongorestore --nsFrom "technomart.*" --nsTo "technomart_restored.*" backup\technomart_<дата>_<час>
```

## Реплікація

[scripts/12_replication.md](scripts/12_replication.md)
