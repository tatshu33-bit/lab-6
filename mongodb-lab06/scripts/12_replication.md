# Реплікація: набір реплік rs0 із трьох вузлів

Три екземпляри `mongod` на одному комп'ютері (порти 27018-27020). Основний сервер на 27017 не змінюється. Команди для PowerShell, запуск з кореня репозиторію.

## 1. Папки та запуск вузлів

```powershell
mkdir C:\mongo-rs\n1, C:\mongo-rs\n2, C:\mongo-rs\n3
Start-Process mongod -ArgumentList '--replSet rs0 --port 27018 --dbpath C:\mongo-rs\n1 --bind_ip localhost'
Start-Process mongod -ArgumentList '--replSet rs0 --port 27019 --dbpath C:\mongo-rs\n2 --bind_ip localhost'
Start-Process mongod -ArgumentList '--replSet rs0 --port 27020 --dbpath C:\mongo-rs\n3 --bind_ip localhost'
```

## 2. Ініціалізація

```powershell
mongosh --port 27018 --quiet --eval "rs.initiate({ _id: 'rs0', members: [ { _id: 0, host: 'localhost:27018' }, { _id: 1, host: 'localhost:27019' }, { _id: 2, host: 'localhost:27020' } ] })"
```

Зачекати 10-20 секунд, поки обереться `PRIMARY`.

## 3. Перевірка: стан, запис, читання зі SECONDARY

```powershell
mongosh "mongodb://localhost:27018,localhost:27019,localhost:27020/?replicaSet=rs0" --quiet --file scripts/rs_demo.js
```

## 4. Відмовостійкість

Закрити вікно `mongod` головного вузла (зазвичай 27018), зачекати 15-20 секунд і повторити команду з п. 3. Один із вузлів, що лишилися, стане `PRIMARY`.

## 5. Завершення

Закрити вікна `mongod` і, за бажанням, видалити `C:\mongo-rs`.
