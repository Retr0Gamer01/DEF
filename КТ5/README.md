Установить
npm install

Запуск
npm start

Тесты

curl http://localhost:3000/users

curl -X PUT -H "Content-Type: application/json" -d '{"role":"admin"}' http://localhost:3000/users/2

curl -X PUT -H "Content-Type: application/json" -d '{"email":"new@test.com"}' "http://localhost:3000/users/2?token=admin_token"
