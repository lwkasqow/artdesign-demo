<?php
/**
 * Beispielinhalte für die „alte“ WordPress-Seite von Wohnhaus Niederrhein (Demo).
 * Läuft per WP-CLI im Container: wp eval-file /seed/seed.php (siehe seed.sh).
 *
 * Absichtlich wie eine über Jahre gewachsene WordPress-Seite, damit die Migration echte Fälle abdeckt:
 * - Beiträge mit Datum in der URL, Kategorien, Auszüge und Beitragsbilder
 * - Bilder im Text, eins davon ohne Alternativtext (kommt in echten Projekten ständig vor)
 * - interne Links auf alte URLs, auch auf Seiten
 * - zwei Seiten, die es im neuen Auftritt als eigene Routen gibt (/filialen, Startseite)
 *
 * Die Bilddateien erzeugt wordpress/generate-images.ts vorab in seed/images/.
 */

require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/media.php';
require_once ABSPATH . 'wp-admin/includes/image.php';

/** Bricht mit Meldung ab, wenn WordPress einen Fehler zurückgibt. */
function must($result)
{
    if (is_wp_error($result)) {
        WP_CLI::error($result->get_error_message());
    }
    return $result;
}

// ---------- Bausteine: Block-Markup, wie der Gutenberg-Editor es speichert ----------

function p(string $html): string
{
    return "<!-- wp:paragraph -->\n<p>$html</p>\n<!-- /wp:paragraph -->";
}

function h2(string $text): string
{
    return "<!-- wp:heading -->\n<h2 class=\"wp-block-heading\">$text</h2>\n<!-- /wp:heading -->";
}

function ul(array $items): string
{
    $li = implode("\n", array_map(fn ($item) => "<!-- wp:list-item -->\n<li>$item</li>\n<!-- /wp:list-item -->", $items));
    return "<!-- wp:list -->\n<ul class=\"wp-block-list\">$li</ul>\n<!-- /wp:list -->";
}

function quote(string $text, string $citation): string
{
    return "<!-- wp:quote -->\n<blockquote class=\"wp-block-quote\">" . p($text) . "<cite>$citation</cite></blockquote>\n<!-- /wp:quote -->";
}

/** Bild im Text: WordPress verlinkt die verkleinerte Variante (-1024x768.jpg), nicht das Original. */
function image(int $id, string $caption = ''): string
{
    $src = wp_get_attachment_image_url($id, 'large');
    $alt = esc_attr(get_post_meta($id, '_wp_attachment_image_alt', true));
    $figcaption = $caption ? "<figcaption class=\"wp-element-caption\">$caption</figcaption>" : '';
    return "<!-- wp:image {\"id\":$id,\"sizeSlug\":\"large\",\"linkDestination\":\"none\"} -->\n"
        . "<figure class=\"wp-block-image size-large\"><img src=\"$src\" alt=\"$alt\" class=\"wp-image-$id\"/>$figcaption</figure>\n"
        . '<!-- /wp:image -->';
}

/** Link auf einen schon angelegten Beitrag oder eine Seite, mit der alten (absoluten) WordPress-URL. */
function link_to(string $slug, string $text, string $type = 'post'): string
{
    $target = get_page_by_path($slug, OBJECT, $type) ?? WP_CLI::error("Link-Ziel „{$slug}“ fehlt");
    return '<a href="' . get_permalink($target) . "\">$text</a>";
}

/**
 * Lädt ein Bild in die Mediathek. Mit $postId landet es wie bei einer echten Seite
 * im Upload-Ordner des Beitragsmonats (/wp-content/uploads/2024/03/…).
 */
function import_image(string $file, int $postId, string $alt): int
{
    // media_handle_sideload verschiebt die Datei; das Seed-Verzeichnis ist schreibgeschützt eingebunden
    $tmp = wp_tempnam($file);
    copy("/seed/images/$file", $tmp);
    $id = must(media_handle_sideload(['name' => $file, 'tmp_name' => $tmp], $postId));
    update_post_meta($id, '_wp_attachment_image_alt', $alt);
    return $id;
}

// ---------- Aufräumen: „Hallo Welt!“, Beispiel-Seite und Datenschutz-Entwurf von WordPress ----------

foreach (get_posts(['post_type' => ['post', 'page'], 'post_status' => 'any', 'numberposts' => -1]) as $old) {
    wp_delete_post($old->ID, true);
}

// ---------- Kategorien ----------

$categoryIds = [];
foreach (['wohnideen' => 'Wohnideen', 'kaufberatung' => 'Kaufberatung', 'pflegetipps' => 'Pflegetipps', 'neuigkeiten' => 'Neuigkeiten'] as $slug => $name) {
    $categoryIds[$slug] = must(wp_insert_term($name, 'category', ['slug' => $slug]))['term_id'];
}

// ---------- Seiten (zuerst, weil Beiträge darauf verlinken) ----------

$pages = [
    [
        'slug' => 'unsere-filialen',
        'title' => 'Unsere Filialen',
        'content' => [
            p('Wohnhaus Niederrhein finden Sie an drei Standorten. Überall gilt: probesitzen, anfassen, beraten lassen.'),
            ul([
                '<strong>Kamp-Lintfort</strong>, Musterstraße 1, 47475 Kamp-Lintfort',
                '<strong>Moers</strong>, Beispielallee 12, 47441 Moers',
                '<strong>Wesel</strong>, Demoweg 5, 46483 Wesel',
            ]),
            p('Geöffnet montags bis freitags von 10 bis 19 Uhr, samstags von 10 bis 18 Uhr (Wesel bis 16 Uhr).'),
        ],
    ],
    [
        'slug' => 'angebote',
        'title' => 'Aktuelle Angebote',
        'content' => [
            p('Hier finden Sie unsere aktuellen Prospekte und Aktionen. Die Angebote gelten in allen Filialen, solange der Vorrat reicht.'),
        ],
    ],
];

foreach ($pages as $page) {
    must(wp_insert_post([
        'post_type' => 'page',
        'post_status' => 'publish',
        'post_title' => $page['title'],
        'post_name' => $page['slug'],
        'post_date' => '2021-09-01 10:00:00',
        'post_content' => implode("\n\n", $page['content']),
    ], true));
}

// ---------- Beiträge, ältester zuerst (neuere verlinken auf ältere) ----------
// 'inline' => Bilder im Text: Schlüssel => [Datei, Alternativtext]; 'content' bekommt deren IDs.

$posts = [
    [
        'slug' => 'neue-filiale-wesel',
        'title' => 'Neue Filiale in Wesel eröffnet',
        'date' => '2022-04-07 09:00:00',
        'category' => 'neuigkeiten',
        'excerpt' => 'Seit April sind wir auch in Wesel für Sie da: mit großer Sofa-Ausstellung, Esszimmer-Beratung und Parkplätzen direkt vor dem Haus.',
        'image' => ['filiale-wesel.jpg', 'Illustration: Esszimmerstühle in der neuen Ausstellung'],
        'content' => fn (array $img) => [
            p('Seit dem 7. April sind wir auch in Wesel für Sie da. Auf zwei Etagen zeigen wir Wohnzimmer, Schlafzimmer und Esszimmer zum Ausprobieren.'),
            h2('Was Sie in Wesel erwartet'),
            ul([
                'Große Sofa-Ausstellung mit über 80 Modellen zum Probesitzen',
                'Esszimmer-Beratung nach Termin',
                'Kostenlose Parkplätze direkt vor dem Haus',
                'Lieferung und Montage im ganzen Kreis Wesel',
            ]),
            quote('Wir freuen uns, endlich auch im Norden des Niederrheins Möbel zum Anfassen zeigen zu können.', 'Das Team in Wesel'),
            p('Adressen und Öffnungszeiten aller Häuser finden Sie auf der Seite ' . link_to('unsere-filialen', 'Unsere Filialen', 'page') . '.'),
        ],
    ],
    [
        'slug' => 'stauraum-flur-ideen',
        'title' => 'Mehr Stauraum im Flur: drei Ideen für kleine Dielen',
        'date' => '2022-10-12 08:30:00',
        'category' => 'wohnideen',
        'excerpt' => 'Schuhe, Jacken, Schlüssel: Mit schmalen Möbeln und ein paar Tricks wird auch ein kleiner Flur aufgeräumt.',
        'image' => ['flur-sideboard.jpg', 'Illustration: schmales Sideboard im Flur'],
        'content' => fn (array $img) => [
            p('Der Flur ist der erste Raum, den Gäste sehen, und oft der kleinste. Mit diesen drei Ideen schaffen Sie Platz, ohne dass es eng wirkt.'),
            h2('1. Schmale Sideboards statt tiefer Schränke'),
            p('Schon 30 Zentimeter Tiefe reichen für Schuhe, Mützen und Post. Ein Sideboard mit Türen hält den Kleinkram aus dem Blick.'),
            h2('2. Haken und Leisten in Augenhöhe'),
            p('Was täglich gebraucht wird, gehört an die Wand. Eine Hakenleiste für Jacken und Taschen ersetzt die überladene Garderobe.'),
            h2('3. Spiegel lassen den Flur größer wirken'),
            p('Ein großer Spiegel gegenüber der Tür verdoppelt optisch die Fläche und bringt Licht in den Raum.'),
        ],
    ],
    [
        'slug' => 'massivholztisch-pflegen',
        'title' => 'Massivholztisch richtig pflegen',
        'date' => '2023-05-16 10:15:00',
        'modified' => '2024-06-03 08:40:00',
        'category' => 'pflegetipps',
        'excerpt' => 'Geölt oder lackiert? So bleibt Ihr Esstisch aus Massivholz viele Jahre schön – mit wenig Aufwand.',
        'image' => ['esstisch.jpg', 'Illustration: Esstisch aus Eiche mit zwei Stühlen'],
        'content' => fn (array $img) => [
            p('Ein Esstisch aus Massivholz begleitet Sie oft ein Leben lang. Damit er schön bleibt, kommt es vor allem auf die Oberfläche an.'),
            h2('Geölt oder lackiert?'),
            p('Lackierte Tische sind unempfindlich und brauchen kaum Pflege. Geölte Tische fühlen sich natürlicher an, wollen aber regelmäßig nachbehandelt werden.'),
            h2('So pflegen Sie geölte Tische'),
            ul([
                'Täglich nur nebelfeucht abwischen, danach trocken nachwischen',
                'Flecken sofort aufnehmen, besonders Rotwein und Fett',
                'Ein- bis zweimal im Jahr mit Pflegeöl nachölen',
                'Heiße Töpfe nie direkt abstellen',
            ]),
            h2('Kleine Kratzer ausbessern'),
            p('Leichte Kratzer in geölten Flächen lassen sich mit feinem Schleifvlies und etwas Öl selbst ausbessern. Bei lackierten Tischen hilft unser Kundendienst.'),
        ],
    ],
    [
        'slug' => 'kleines-schlafzimmer-einrichten',
        'title' => 'Kleines Schlafzimmer clever einrichten',
        'date' => '2023-09-21 07:45:00',
        'category' => 'wohnideen',
        'excerpt' => 'Wenig Fläche, viel Komfort: Mit der richtigen Bettposition und hohen Schränken wirkt auch ein kleines Schlafzimmer großzügig.',
        'image' => ['schlafzimmer.jpg', 'Illustration: Bett mit Kissen und Decke'],
        // Absichtlich ohne Alternativtext, nur mit Bildunterschrift: die Migration muss damit umgehen
        'inline' => ['schrank' => ['kleiderschrank.jpg', '']],
        'content' => fn (array $img) => [
            p('Zehn Quadratmeter für Bett, Schrank und Nachttisch? Das geht, wenn jedes Möbelstück seinen Platz hat.'),
            h2('Das Bett an die richtige Wand'),
            p('Stellen Sie das Bett so, dass Sie von der Tür aus nicht direkt darauf schauen. Links und rechts sollten mindestens 60 Zentimeter frei bleiben.'),
            h2('Schränke bis unter die Decke'),
            p('Hohe Schränke nutzen den Raum nach oben. Schiebetüren sparen zusätzlich Platz, weil sie nicht aufschwingen.'),
            image($img['schrank'], 'Schiebetüren brauchen keinen Platz zum Öffnen.'),
            h2('Helle Farben, wenig Muster'),
            p('Helle Wände und Möbel lassen den Raum ruhiger und größer wirken. Farbe kommt über Kissen und Decken ins Spiel.'),
        ],
    ],
    [
        'slug' => 'sofa-kaufen-ratgeber',
        'title' => 'Sofa kaufen: Darauf sollten Sie achten',
        'date' => '2024-03-05 11:00:00',
        'modified' => '2025-02-10 14:20:00',
        'category' => 'kaufberatung',
        'excerpt' => 'Größe, Sitzhöhe, Bezug: Unser Ratgeber zeigt, worauf es beim Sofakauf ankommt, damit Sie lange bequem sitzen.',
        'image' => ['sofa-ratgeber.jpg', 'Illustration: Dreisitzer-Sofa in Taupe'],
        'inline' => ['sessel' => ['sessel.jpg', 'Illustration: Sessel in Petrol']],
        'content' => fn (array $img) => [
            p('Ein Sofa kaufen Sie nicht jedes Jahr. Nehmen Sie sich deshalb Zeit fürs Probesitzen und achten Sie auf diese Punkte.'),
            h2('Die richtige Größe'),
            p('Messen Sie den Raum vorher aus und planen Sie Laufwege ein. Faustregel: Zwischen Sofa und Couchtisch sollten 40 bis 50 Zentimeter Platz sein.'),
            h2('Sitzhöhe und Sitztiefe'),
            ul([
                'Sitzhöhe: Die Füße stehen flach auf dem Boden, die Knie sind etwa im rechten Winkel.',
                'Sitztiefe: Zwischen Kniekehle und Sitzkante passt eine Handbreit.',
                'Rückenlehne: Sie stützt den unteren Rücken, auch beim Anlehnen.',
            ]),
            h2('Bezug: Stoff, Leder oder Mikrofaser?'),
            p('Stoff ist gemütlich und in vielen Farben zu haben. Leder ist langlebig und leicht zu reinigen. Mikrofaser ist robust und ideal für Haushalte mit Kindern oder Haustieren.'),
            image($img['sessel']),
            p('Tipp: Ein Sessel im gleichen Bezug macht die Sitzgruppe komplett. Aktuelle Modelle finden Sie unter ' . link_to('angebote', 'Aktuelle Angebote', 'page') . '.'),
        ],
    ],
    [
        'slug' => 'wohnzimmer-winter-gemuetlich',
        'title' => 'So wird das Wohnzimmer im Winter gemütlich',
        'date' => '2024-11-14 09:30:00',
        'category' => 'wohnideen',
        'excerpt' => 'Warmes Licht, weiche Stoffe und ein Sofa als Mittelpunkt: Mit wenigen Handgriffen wird das Wohnzimmer zum Lieblingsplatz im Winter.',
        'image' => ['wohnzimmer-winter.jpg', 'Illustration: Sofa in winterlichem Raum mit Schneeflocken'],
        'inline' => ['leuchte' => ['stehleuchte.jpg', 'Illustration: Stehleuchte mit Stoffschirm']],
        'content' => fn (array $img) => [
            p('Wenn es draußen früh dunkel wird, verbringen wir mehr Zeit im Wohnzimmer. Diese Ideen machen es gemütlicher.'),
            h2('Licht in mehreren Ebenen'),
            p('Statt einer hellen Deckenleuchte sorgen mehrere kleine Lichtquellen für Atmosphäre: eine Stehleuchte am Sofa, eine Tischleuchte auf dem Sideboard, dazu Kerzen.'),
            image($img['leuchte']),
            h2('Textilien wechseln'),
            p('Kissen und Decken aus Wolle, Cord oder Strick bringen Wärme ins Zimmer. Ein großer Teppich dämpft Schritte und hält die Füße warm.'),
            h2('Das Sofa als Mittelpunkt'),
            p('Wenn ein neues Sofa ansteht: In unserem ' . link_to('sofa-kaufen-ratgeber', 'Sofa-Ratgeber') . ' erklären wir, worauf es beim Kauf ankommt.'),
        ],
    ],
];

foreach ($posts as $post) {
    $id = must(wp_insert_post([
        'post_type' => 'post',
        'post_status' => 'publish',
        'post_title' => $post['title'],
        'post_name' => $post['slug'],
        'post_date' => $post['date'],
        'post_excerpt' => $post['excerpt'],
        'post_category' => [$categoryIds[$post['category']]],
    ], true));

    [$file, $alt] = $post['image'];
    set_post_thumbnail($id, import_image($file, $id, $alt));

    $images = [];
    foreach ($post['inline'] ?? [] as $key => [$inlineFile, $inlineAlt]) {
        $images[$key] = import_image($inlineFile, $id, $inlineAlt);
    }

    // Inhalt erst jetzt, weil er die IDs und URLs der Bilder braucht
    must(wp_update_post(['ID' => $id, 'post_content' => implode("\n\n", ($post['content'])($images))], true));

    // wp_update_post setzt „Zuletzt geändert“ auf jetzt. Wie auf einer echten Seite soll das Datum zum Beitrag
    // passen: das Veröffentlichungsdatum oder, falls angegeben, der Tag der letzten Überarbeitung.
    // Die Migration übernimmt es als dateModified (src/hooks/setPostModifiedAt.ts).
    $modified = $post['modified'] ?? $post['date'];
    $GLOBALS['wpdb']->update(
        $GLOBALS['wpdb']->posts,
        ['post_modified' => $modified, 'post_modified_gmt' => get_gmt_from_date($modified)],
        ['ID' => $id],
    );
    clean_post_cache($id);
    WP_CLI::log("Beitrag angelegt: " . get_permalink($id));
}

WP_CLI::success(count($posts) . ' Beiträge und ' . count($pages) . ' Seiten angelegt.');
