#!/usr/bin/env bash
# Deja la Raspberry Pi mostrando una pantalla a pantalla completa al encender.
# Probado para Raspberry Pi OS Bookworm (escritorio). Uso:
#   bash instalar-kiosco.sh https://PORTAL/tv/entrada-de-fabrica/CLAVE
set -euo pipefail

URL="${1:-}"
if [[ -z "$URL" ]]; then
  echo "Uso: bash instalar-kiosco.sh https://PORTAL/tv/nombre-de-pantalla/CLAVE (cópiela del panel)"; exit 1
fi
if [[ $EUID -eq 0 ]]; then echo "Ejecútelo como su usuario normal (sin sudo)."; exit 1; fi

echo "==> Instalando Chromium (si hace falta)…"
if ! command -v chromium >/dev/null && ! command -v chromium-browser >/dev/null; then
  sudo apt-get update
  sudo apt-get install -y chromium || sudo apt-get install -y chromium-browser
fi
NAV="$(command -v chromium || command -v chromium-browser)"

echo "==> Inicio automático del escritorio y sin apagado de pantalla…"
if command -v raspi-config >/dev/null; then
  sudo raspi-config nonint do_boot_behaviour B4 || true   # escritorio con inicio de sesión automático
  sudo raspi-config nonint do_blanking 1 || true          # no apagar la pantalla
fi

echo "==> Creando ~/kiosco.sh…"
cat > "$HOME/kiosco.sh" <<EOF
#!/usr/bin/env bash
URL="$URL"
# Espera a que el servidor responda (máx. 2 minutos)
for i in \$(seq 1 60); do curl -fs --max-time 2 "\$URL" >/dev/null && break; sleep 2; done
# Evita el aviso de "Chromium no se cerró correctamente"
PREF="\$HOME/.config/chromium/Default/Preferences"
[ -f "\$PREF" ] && sed -i 's/"exited_cleanly":false/"exited_cleanly":true/; s/"exit_type":"[^"]*"/"exit_type":"Normal"/' "\$PREF"
# Si Chromium se cierra por cualquier motivo, se vuelve a abrir
while true; do
  "$NAV" --kiosk --noerrdialogs --disable-infobars --no-first-run --disable-session-crashed-bubble \\
    --disable-features=Translate,TranslateUI --check-for-update-interval=31536000 \\
    --password-store=basic --overscroll-history-navigation=0 --disable-pinch "\$URL"
  sleep 5
done
EOF
chmod +x "$HOME/kiosco.sh"

echo "==> Configurando el arranque automático…"
# labwc (predeterminado en Bookworm reciente)
mkdir -p "$HOME/.config/labwc"
touch "$HOME/.config/labwc/autostart"
grep -q kiosco.sh "$HOME/.config/labwc/autostart" || echo "$HOME/kiosco.sh &" >> "$HOME/.config/labwc/autostart"
# wayfire (Bookworm anterior)
if [[ -f "$HOME/.config/wayfire.ini" ]] && ! grep -q kiosco.sh "$HOME/.config/wayfire.ini"; then
  if grep -q '^\[autostart\]' "$HOME/.config/wayfire.ini"; then
    sed -i "/^\[autostart\]/a kiosco = $HOME/kiosco.sh" "$HOME/.config/wayfire.ini"
  else
    printf '\n[autostart]\nkiosco = %s/kiosco.sh\n' "$HOME" >> "$HOME/.config/wayfire.ini"
  fi
fi
# X11 / LXDE (versiones anteriores)
mkdir -p "$HOME/.config/lxsession/LXDE-pi"
touch "$HOME/.config/lxsession/LXDE-pi/autostart"
grep -q kiosco.sh "$HOME/.config/lxsession/LXDE-pi/autostart" || echo "@$HOME/kiosco.sh" >> "$HOME/.config/lxsession/LXDE-pi/autostart"

echo
echo "Listo. Reinicie con:  sudo reboot"
echo "Para cambiar de pantalla, vuelva a ejecutar este script con otra dirección."
echo "Para salir del modo kiosco con teclado: Alt+F4"
