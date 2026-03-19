# Развёртывание в продакшен (Ansible)

- **Сервер:** 192.168.0.97  
- **Доступ из интернета:** 146.19.211.111  
- **Папка на сервере:** `/home/ara/projects/dashb-szn`  
- **Порты (свободные, без конфликта с другими проектами):**
  - **9080** — фронтенд (интернет)
  - **9081** — бэкенд API (интернет)
  - Внутри сервера: 3012 (frontend), 8012 (backend), 5434 (PostgreSQL)

## Требования

- На целевой машине (192.168.0.97): Linux (предполагается Debian/Ubuntu), доступ по SSH.
- У вас: WSL с установленными Ansible и rsync.

Установка в WSL (если нужно):

```bash
sudo apt update && sudo apt install -y ansible rsync
```

## Запуск развёртывания из WSL

Из корня проекта (в WSL путь вида `/mnt/d/MyProjects/DashB-SZN`):

```bash
cd /mnt/d/MyProjects/DashB-SZN
ansible-playbook -i ansible/inventory.yml ansible/playbook.yml
```

Пароль SSH (логин `ara`) записан в `ansible/inventory.yml`. При необходимости замените на ключ и уберите `ansible_password`.

## После деплоя

- **Из интернета:** http://146.19.211.111:9080 (фронт и API на одном порту)
- **Из локальной сети:** http://192.168.0.97:9080 (тот же порт, API проксируется через nginx)
- Вход в приложение (создаются при первом запуске init_db):
  - **Админ:** логин `admin`, пароль `admin`
  - **Руководитель:** логин `manager`, пароль `manager`
  - **Админ (продакшен):** логин `ara`, пароль `1`

## Доступ из LAN и интернета

Фронт и API отдаются с **одного порта 9080**: nginx проксирует `/api/` на бэкенд. В приложении задан относительный URL API (`/api`), поэтому один и тот же адрес работает и из интернета (146.19.211.111:9080), и из локальной сети (192.168.0.97:9080). Порт 9081 по-прежнему можно использовать для прямого доступа к API при необходимости.

## CORS

Бэкенд разрешает запросы с фронта по адресам из `cors_origins` в `ansible/group_vars/all.yml`.

## Повторный деплой

Запустите тот же playbook ещё раз. Он обновит файлы, пересоберёт образы и поднимет контейнеры заново.

---

## Недоступно из интернета

Проброс настроен так: **снаружи** (146.19.211.111:9080/9081) → MikroTik (dst-nat) → **192.168.0.97:9080/9081** → nginx → контейнеры. Обратный трафик обрабатывается автоматически (connection tracking на роутере). Если ресурс из интернета не открывается, проверьте по шагам.

### 1. Сервер 192.168.0.97: порты и nginx

На сервере выполните:

```bash
# Должны слушать 0.0.0.0:9080 и 0.0.0.0:9081 (или :9080 и :9081)
ss -tlnp | grep -E '9080|9081'
```

Если портов нет — nginx не слушает или не перезагружен. Проверьте конфиг и `systemctl status nginx`.

### 2. Файрвол на сервере

Если включён ufw/iptables, разрешите входящие 9080 и 9081:

```bash
sudo ufw allow 9080/tcp
sudo ufw allow 9081/tcp
sudo ufw reload
sudo ufw status
```

### 3. MikroTik: NAT и forward для 9080 и 9081

**Фронт открывается, а API (9081) даёт ERR_CONNECTION_REFUSED** — с сервера оба порта отвечают, значит запросы на 9081 не доходят до 192.168.0.97.

- **IP → Firewall → NAT**: должны быть **два** правила для DashB-SZN — порт **9080** (front) и порт **9081** (API). Оба включены (галочка). Если правила для 9081 нет — добавьте на роутере:
  ```
  /ip firewall nat add chain=dstnat action=dst-nat protocol=tcp dst-address=146.19.211.111 dst-port=9081 to-addresses=192.168.0.97 to-ports=9081 comment="DashB-SZN API"
  ```
- **Forward**: при жёстком firewall (forward по умолчанию drop) разрешите трафик до сервера на оба порта — в `ansible/mikrotik-port-forward.rsc` в конце файла раскомментируйте две строки с `chain=forward` для 9080 и 9081 и выполните их в терминале RouterOS.

### 4. Откуда проверяете

Проверку делайте **из интернета** (другой сеть, мобильный интернет), а не из той же LAN, где 192.168.0.97. Из своей сети обращение на 146.19.211.111 может вести себя иначе (нужен hairpin NAT), поэтому «недоступен из интернета» лучше проверять с внешнего узла.

---

## Диагностика: где обрывается связь

Проверки по порядку — на каком шаге перестаёт отвечать, там и причина.

### Если nginx не слушает 9080/9081: конфиг вручную

Если после деплоя в `sites-enabled` нет `dashb-szn` или файл пустой, создайте конфиг вручную:

```bash
sudo tee /etc/nginx/sites-available/dashb-szn << 'EOF'
# Фронт + API на 9080 (доступ из интернета и из LAN)
server {
    listen 9080;
    server_name _;
    location /api/ {
        proxy_pass http://127.0.0.1:8012;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 300;
        proxy_connect_timeout 300;
        proxy_send_timeout 300;
    }
    location / {
        proxy_pass http://127.0.0.1:3012;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}

# Прямой доступ к API на 9081 (по желанию)
server {
    listen 9081;
    server_name _;
    location / {
        proxy_pass http://127.0.0.1:8012;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 300;
        proxy_connect_timeout 300;
        proxy_send_timeout 300;
    }
}
EOF

sudo ln -sf /etc/nginx/sites-available/dashb-szn /etc/nginx/sites-enabled/dashb-szn
sudo nginx -t && sudo systemctl restart nginx
ss -tlnp | grep -E '9080|9081'
```

Должны появиться строки с портами 9080 и 9081.

### А. На сервере (192.168.0.97) по SSH

```bash
# 1) Слушают ли nginx порты 9080 и 9081?
ss -tlnp | grep -E '9080|9081'

# 2) Отвечает ли фронт с самого сервера?
curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:9080/
# Ожидается 200 (или 304). Если 000 — nginx не отвечает или не тот конфиг.

# 3) Отвечает ли по внутреннему IP (как будто запрос пришёл из LAN)?
curl -s -o /dev/null -w "%{http_code}" http://192.168.0.97:9080/

# 4) Статус файрвола
sudo ufw status numbered
# Должны быть правила allow 9080 и 9081. Если нет — добавить (см. выше).
```

- Если п.1 пусто — перезапустите nginx, проверьте конфиг в `/etc/nginx/sites-enabled/`.
- Если п.2 даёт 200, а п.3 — таймаут или отказ, часто виноват **файрвол** (блокирует по 192.168.0.97 или по интерфейсу). Откройте 9080/9081 и проверьте снова.
- Если и п.2, и п.3 дают 200 — сервер и nginx в порядке, дальше смотреть роутер и интернет.

### Б. С компьютера в той же сети (Wi‑Fi дома)

На ПК в той же LAN, что и сервер:

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://192.168.0.97:9080/
```

- **200** — до сервера из LAN трафик доходит, проблема между интернетом и роутером (или роутер → сервер по 146.19.211.111).
- **Таймаут/нет связи** — на сервере блокирует файрвол по интерфейсу или по подсети, либо сервер не на 192.168.0.97.

### В. Адрес 146.19.211.111

- На MikroTik: в **IP → Addresses** или на WAN-интерфейсе должен быть адрес **146.19.211.111**. Если там другой адрес (например, серый 100.x или 10.x), то из интернета до вас доходят на другой IP — уточните у провайдера «белый» IP и используйте его в dst-nat.
- С сервера: `curl -s ifconfig.me` — покажет, какой IP видит интернет при исходящих запросах. Обычно это и есть WAN IP роутера (146.19.211.111), если сервер за ним.

### Г. MikroTik: доходят ли пакеты

В Winbox (или SSH):

1. **IP → Firewall → Connections** — включите отображение и сделайте с телефона запрос на http://146.19.211.111:9080/ ; появилось ли новое соединение к 192.168.0.97:9080?
2. **Tools → Packet Sniffer** — интерфейс WAN, включить, фильтр `dst-port=9080` — с телефона снова откройте 146.19.211.111:9080. Видны ли пакеты на 9080? Если нет — трафик не доходит до роутера (провайдер/другой роутер режет или 146.19.211.111 не тот).

### Д. Логи nginx на сервере

Пока вы с телефона открываете http://146.19.211.111:9080/ , на сервере:

```bash
sudo tail -f /var/log/nginx/access.log
```

- **Появляются строки** при заходе с телефона — запросы доходят до nginx, ответ не доходит до телефона (часто файрвол на роутере или блокировка исходящего у провайдера).
- **Ничего не появляется** — до 192.168.0.97:9080 запросы не доходят: проверьте NAT и forward на MikroTik (см. выше про правила forward).
