#!/data/data/com.termux/files/usr/bin/sh
# Телефон-метка: сканирует Wi-Fi и шлёт точки на плату.
# Запуск: bash Телефон-метка.sh имя   (например: bash Телефон-метка.sh tel2)
# Имя видно на странице платы; у каждого телефона своё.
# Один раз: pkg install termux-api jq
# Нужны приложения Termux и Termux:API (F-Droid), включённая геолокация
# и право на местоположение у Termux:API. Wi-Fi: ESP32-Rooms.
# Останов: громкость вниз + C (это Ctrl+C).
id="${1:-phone}"
while true; do
  s=$(termux-wifi-scaninfo 2>/dev/null |
    jq -r '.[] | select(.bssid != null) | "\(.bssid),\(.level // .rssi)"')
  n=$(echo "$s" | grep -c ',')
  if [ "$n" -ge 3 ]; then
    echo "$s" | curl -s --max-time 8 -X POST -H 'Content-Type: text/plain' \
      --data-binary @- "http://192.168.4.1/api/tag?id=$id"
    echo
  else
    echo "скан пустой ($n сетей) — держим прошлую"
  fi
  sleep 5
done
