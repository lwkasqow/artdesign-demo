#!/bin/sh
# Richtet WordPress ein und legt die Beispielinhalte an. Läuft im WP-CLI-Container (npm run wp:seed).
set -eu

# Das WordPress-Image kopiert seine Dateien beim ersten Start ins gemeinsame Volume
i=0
until [ -f /var/www/html/wp-config.php ]; do
  i=$((i + 1))
  if [ "$i" -gt 60 ]; then
    echo "wp-config.php fehlt nach 60 Sekunden. Läuft der WordPress-Container?" >&2
    exit 1
  fi
  sleep 1
done

if wp core is-installed 2>/dev/null; then
  echo "WordPress ist schon eingerichtet: http://localhost:8080"
  echo "Neu aufsetzen: npm run wp:reset, danach npm run wp:seed"
  exit 0
fi

# Ohne --admin_password erzeugt WP-CLI ein zufälliges Passwort und gibt es einmal aus
wp core install --url=http://localhost:8080 --title="Wohnhaus Niederrhein" \
  --admin_user=admin --admin_email=admin@example.test --skip-email
wp option update timezone_string 'Europe/Berlin'
wp option update blogdescription 'Möbel und Wohnideen vom Niederrhein'

# Typische WordPress-URLs mit Datum, z. B. /2024/03/sofa-kaufen-ratgeber/.
# Genau diese alten Adressen müssen nach dem Umzug per 301 auf die neuen zeigen.
wp rewrite structure '/%year%/%monthnum%/%postname%/'

# Als Admin ausführen: Nur dann speichert WordPress das Block-Markup ungefiltert
wp eval-file /seed/seed.php --user=admin

echo "Fertig: http://localhost:8080 (REST-API: http://localhost:8080/wp-json/wp/v2/posts)"
