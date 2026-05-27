# Сборка React
FROM node:22-alpine AS frontend-builder
WORKDIR /frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ .
RUN npm run build

# Сборка Go
FROM golang:1.26.2 AS backend-builder
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
#CGO_ENABLED=0	Отключаем C-библиотеки
#GOOS=linux	Собираем для Linux
#go build	Компилируем Go код
#-o /bin/mifare	Сохраняем результат в файл /bin/mifare
.#/cmd/apiserver	Компилируем код из папки cmd/apiserver
RUN CGO_ENABLED=0 GOOS=linux go build -o /bin/mifare ./cmd/apiserver

# Финальный образ
FROM nginx:alpine
#Устанавливает корневые SSL сертификаты.
RUN apk --no-cache add ca-certificates
RUN mkdir -p /app /etc/nginx/certs

COPY --from=backend-builder /bin/mifare /app/mifare
COPY --from=frontend-builder /frontend/build /usr/share/nginx/html
COPY nginx/nginx.conf /etc/nginx/nginx.conf
COPY certs/cert.pem certs/key.pem /etc/nginx/certs/
COPY configs /app/configs
COPY migrations /app/migrations

WORKDIR /app
#Делает исполняемым го файл
RUN chmod +x /app/mifare

#Документирует
EXPOSE 8888
#выполняется при запуске контейнера
#Запускаем командную оболочку и выполняем строку
#Запускаем Go приложение в фоне
#Запускаем Nginx в не фоновом режиме
CMD ["sh", "-c", "./mifare & nginx -g 'daemon off;'"]
