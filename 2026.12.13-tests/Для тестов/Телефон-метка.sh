#!/data/data/com.termux/files/usr/bin/sh
# Телефон-метка: сканирует Wi-Fi и шлёт точки на плату.
# Один раз: pkg install termux-api jq
# Нужны приложения Termux и Termux:API (F-Droid), включённая геолокация
# и право на местоположение у Termux:API. Wi-Fi: ESP32-Rooms.
# Останов: громкость вниз + C (это Ctrl+C).
while true; do
  termux-wifi-scaninfo 2>/dev/null |
    jq -r '.[] | select(.bssid != null) | "\(.bssid),\(.level // .rssi)"' |
    curl -s -X POST -H 'Content-Type: text/plain' \
      --data-binary @- http://192.168.4.1/api/tag
  echo
  sleep 5
done
