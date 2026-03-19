# MikroTik: проброс портов для DashB-SZN (фронт 9080, API 9081)
# Выполнить в терминале RouterOS или скопировать в / Terminal
#
# Обратный трафик: при dst-nat ответы от 192.168.0.97 автоматически
# возвращаются клиенту с правильным источником (connection tracking).
# Если из интернета всё равно не доступно — см. DEPLOY.md раздел «Недоступно из интернета».

# --- NAT: снаружи внутрь ---
# Опционально: добавьте in-interface-list=WAN перед comment=, если у вас есть список WAN (тогда NAT только для входящего из интернета).
/ip firewall nat add chain=dstnat action=dst-nat protocol=tcp dst-address=146.19.211.111 dst-port=9080 to-addresses=192.168.0.97 to-ports=9080 comment="DashB-SZN front"
/ip firewall nat add chain=dstnat action=dst-nat protocol=tcp dst-address=146.19.211.111 dst-port=9081 to-addresses=192.168.0.97 to-ports=9081 comment="DashB-SZN API"

# --- Если у вас строгий forward (по умолчанию DROP): разрешить трафик до сервера после NAT ---
# Раскомментируйте, если проброс не работает и на роутере включён жёсткий firewall.
# /ip firewall filter add chain=forward action=accept protocol=tcp dst-address=192.168.0.97 dst-port=9080 comment="DashB-SZN front" place-before=0
# /ip firewall filter add chain=forward action=accept protocol=tcp dst-address=192.168.0.97 dst-port=9081 comment="DashB-SZN API" place-before=0
