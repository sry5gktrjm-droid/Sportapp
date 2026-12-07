// =====================================================================
//  Rechtstexte – Dozers Athletic
//  >>> NUR DIESEN BLOCK AUSFÜLLEN (alles in [eckigen Klammern] ersetzen) <<<
// =====================================================================
window.LEGAL = {
  name:    "[Vorname Nachname]",          // du als Anbieter (oder Firmenname)
  strasse: "[Strasse Nr.]",
  ort:     "[PLZ Ort]",
  land:    "Schweiz",
  email:   "[kontakt@deine-domain.ch]",   // muss erreichbar sein
  telefon: "",                            // optional, z. B. "+41 79 000 00 00"
  uid:     "",                            // optional: UID/MWST-Nr., falls vorhanden
  mwst:    false,                         // true, sobald du MWST-pflichtig bist
  stand:   "Dezember 2026",
  website: "https://fullmusclehouse-9wp7.netlify.app"
};
// =====================================================================
//  Ab hier nichts ändern müssen – Texte passen sich automatisch an.
// =====================================================================
window.LEGAL_TEXT = function (L) {
  const adr = `${L.name}<br>${L.strasse}<br>${L.ort}<br>${L.land}`;
  const preis = L.mwst ? "inkl. gesetzlicher Mehrwertsteuer" : "(keine MWST, da der Anbieter nicht mehrwertsteuerpflichtig ist)";
  return {
    impressum: `
<h3>Anbieter</h3><p>${adr}</p>
<p>E-Mail: <a href="mailto:${L.email}">${L.email}</a>${L.telefon ? `<br>Telefon: ${L.telefon}` : ""}${L.uid ? `<br>UID: ${L.uid}` : ""}</p>
<h3>Verantwortlich für den Inhalt</h3><p>${L.name}</p>
<h3>Haftungsausschluss</h3><p>Die Inhalte der App (Trainingspläne, Ernährungs- und Nährwertangaben) werden mit Sorgfalt erstellt, jedoch ohne Gewähr für Richtigkeit, Vollständigkeit und Aktualität. Sie ersetzen keine ärztliche, physiotherapeutische oder ernährungsberaterische Beratung.</p>
<h3>Marken und Bilder</h3><p>Genannte Händler (Migros, Coop, Aldi, Lidl, Denner) und Vereine dienen nur der Orientierung; es besteht keine Verbindung zu diesen Unternehmen. Nährwerte können von den Angaben auf der Verpackung abweichen.</p>`,

    agb: `
<p class="lg-s">Stand: ${L.stand}</p>
<h3>1. Geltungsbereich</h3><p>Diese Allgemeinen Geschäftsbedingungen (AGB) gelten für die Nutzung der App „Dozers Athletic“ (${L.website}) und für das Abonnement „Dozers Premium“. Anbieter ist ${L.name}, ${L.strasse}, ${L.ort} (nachfolgend „Anbieter“).</p>
<h3>2. Leistungen</h3><p>Die App bietet kostenlos u. a. Trainingskalender, Satz-Erfassung, Pausentimer, Gewichtsvorschläge, Habit-Tracker, Erinnerungen und Cloud-Speicherung. Mit Dozers Premium stehen zusätzlich Plan-Assistent und Wochenplanung, Foto-Erkennung von Nährwerten, der Ernährungsbereich sowie der Körper-Verlauf zur Verfügung. Der Anbieter darf Funktionen weiterentwickeln und anpassen, sofern der Kern der Premium-Leistung erhalten bleibt.</p>
<h3>3. Konto</h3><p>Für die Nutzung ist ein Konto mit E-Mail-Adresse und Passwort nötig. Die Nutzung ist ab 18 Jahren oder mit Zustimmung der gesetzlichen Vertretung erlaubt. Du hältst dein Passwort geheim und bist für Aktivitäten in deinem Konto verantwortlich.</p>
<h3>4. Gratis-Testphase</h3><p>Neue Konten erhalten einmalig 7 Tage Zugang zu allen Premium-Funktionen. Die Testphase endet automatisch und kostenlos; es werden keine Zahlungsdaten verlangt und kein Abo abgeschlossen.</p>
<h3>5. Preise und Zahlung</h3><p>Dozers Premium kostet CHF 9.90 pro Monat oder CHF 79.– pro Jahr ${preis}. Massgebend ist der in der App vor dem Kauf angezeigte Preis. Die Zahlung erfolgt im Voraus über den Zahlungsdienstleister Payrexx AG (Schweiz) mit den dort angebotenen Zahlungsmitteln. Vor dem Abschluss kannst du Plan und Angaben auf der Zahlungsseite prüfen und korrigieren; nach erfolgreicher Zahlung erhältst du eine Bestätigung per E-Mail.</p>
<h3>6. Laufzeit, Verlängerung und Kündigung</h3><p>Das Abo läuft einen Monat bzw. ein Jahr und verlängert sich automatisch um dieselbe Dauer, wenn es nicht gekündigt wird. Du kannst jederzeit in der App unter <b>Mehr → Konto → Abo kündigen</b> oder per E-Mail an ${L.email} kündigen. Die Kündigung wirkt auf das Ende der bezahlten Periode; bis dahin bleibt Premium aktiv. Für angebrochene Perioden erfolgt keine anteilige Rückerstattung, ausser das Gesetz schreibt es vor. Schlägt eine Zahlung fehl, kann Premium nach einer Kulanzfrist von 7 Tagen pausiert werden.</p>
<h3>7. Preisänderungen</h3><p>Preisänderungen werden mindestens 30 Tage im Voraus in der App oder per E-Mail angekündigt und gelten ab der nächsten Verlängerung. Bist du nicht einverstanden, kannst du vorher kündigen.</p>
<h3>8. Gesundheitshinweis</h3><p>Training und Ernährungsumstellung erfolgen auf eigene Verantwortung. Die Pläne und Nährwertangaben sind allgemeine Empfehlungen und keine medizinische Beratung. Kläre bei Vorerkrankungen, Verletzungen, Schmerzen oder Unsicherheit vorab mit einer Ärztin oder einem Arzt ab, ob das Training für dich geeignet ist, und brich eine Übung bei Beschwerden ab. Automatische Erkennungen (z. B. Nährwerte per Foto) können fehlerhaft sein.</p>
<h3>9. Verfügbarkeit</h3><p>Der Anbieter bemüht sich um eine hohe Verfügbarkeit, kann aber keinen unterbruchsfreien Betrieb garantieren (z. B. bei Wartung oder Störungen der Hosting- und Zahlungsanbieter). Die App funktioniert grösstenteils auch offline.</p>
<h3>10. Haftung</h3><p>Der Anbieter haftet für Schäden nur bei Vorsatz oder grober Fahrlässigkeit, soweit gesetzlich zulässig. Die Haftung für leichte Fahrlässigkeit, Folgeschäden, entgangenen Gewinn und Datenverlust ist ausgeschlossen. Die Haftung für Personenschäden bleibt nach Gesetz vorbehalten.</p>
<h3>11. Missbrauch</h3><p>Bei missbräuchlicher Nutzung (z. B. Angriffe auf die Server, Weitergabe von Konten) kann der Anbieter das Konto sperren.</p>
<h3>12. Konto löschen</h3><p>Du kannst dein Konto jederzeit in der App unter <b>Mehr → Konto → Konto löschen</b> löschen. Ein laufendes Abo wird dabei gekündigt.</p>
<h3>13. Änderungen der AGB</h3><p>Änderungen werden in der App bekanntgegeben. Nutzt du die App nach Inkrafttreten weiter, gelten die neuen AGB; bei wesentlichen Änderungen zu deinem Nachteil kannst du das Abo vorher kündigen.</p>
<h3>14. Anwendbares Recht und Gerichtsstand</h3><p>Es gilt schweizerisches Recht. Gerichtsstand ist der Wohnsitz des Anbieters; zwingende Gerichtsstände für Konsumentinnen und Konsumenten (Art. 32 ZPO) bleiben vorbehalten.</p>`,

    datenschutz: `
<p class="lg-s">Stand: ${L.stand} · nach dem Schweizer Datenschutzgesetz (DSG)</p>
<h3>1. Verantwortlicher</h3><p>${adr}<br>E-Mail: <a href="mailto:${L.email}">${L.email}</a></p>
<h3>2. Welche Daten wir bearbeiten</h3><ul>
<li><b>Konto:</b> E-Mail-Adresse und Passwort (nur als verschlüsselter Hash gespeichert, nie im Klartext).</li>
<li><b>App-Daten:</b> Trainingseinträge, Gewichte, Habits, Einstellungen, Spielplan, Ernährungs- und Menüeinträge sowie Körpergewicht und Körpermasse. Diese Angaben können Rückschlüsse auf deine Gesundheit zulassen; wir bearbeiten sie nur, damit die App für dich funktioniert.</li>
<li><b>Fotos:</b> Fotos von Lebensmitteln oder Nährwerttabellen werden direkt auf deinem Gerät ausgewertet und nicht auf unsere Server hochgeladen.</li>
<li><b>Erinnerungen:</b> Push-Adresse deines Geräts, gewählte Erinnerungszeiten und Zeitzone.</li>
<li><b>Abo:</b> Abo-Status, Plan, Laufzeit und eine Referenznummer. Zahlungsdaten (z. B. Kartennummer) gibst du nur bei Payrexx ein; wir erhalten sie nicht.</li>
<li><b>Technische Daten:</b> Beim Aufruf entstehen beim Hosting-Anbieter technisch nötige Protokolldaten (z. B. IP-Adresse, Zeitpunkt, Browser).</li></ul>
<h3>3. Zwecke</h3><p>Bereitstellung der App und deines Kontos, Speicherung und Synchronisierung deiner Daten über Geräte hinweg, Versand von Erinnerungen und Passwort-Reset-E-Mails, Abwicklung des Abos sowie Sicherheit und Missbrauchsschutz. Wir nutzen keine Werbe- oder Tracking-Tools und verkaufen keine Daten.</p>
<h3>4. Speicherung auf deinem Gerät</h3><p>Die App speichert deine Daten zusätzlich lokal im Speicher deines Browsers bzw. der Home-Bildschirm-App (localStorage, Offline-Cache). Diese Daten bleiben auf deinem Gerät, bis du dich abmeldest oder sie löschst.</p>
<h3>5. Empfänger und Dienstleister</h3><ul>
<li><b>Netlify, Inc.</b> (USA) – Hosting der App und Speicherung der Konto- und Cloud-Daten.</li>
<li><b>Payrexx AG</b> (Schweiz) – Zahlungsabwicklung und Abo-Verwaltung.</li>
<li><b>Google LLC</b> (USA) – Versand von E-Mails über Gmail (z. B. Passwort-Reset) sowie Laden der Schriftarten (Google Fonts), wobei deine IP-Adresse an Google übermittelt wird.</li>
<li><b>Push-Dienste</b> von Apple, Google bzw. Mozilla – Zustellung der Erinnerungen an dein Gerät.</li></ul>
<p>Diese Dienstleister bearbeiten die Daten in unserem Auftrag oder zur Erbringung ihres Dienstes. Bei einer Übermittlung in Staaten ohne angemessenen Datenschutz (z. B. USA) stützen wir uns auf die Zertifizierung des Dienstleisters unter dem Swiss-U.S. Data Privacy Framework oder auf Standardvertragsklauseln.</p>
<h3>6. Aufbewahrung</h3><p>Konto- und App-Daten speichern wir, solange dein Konto besteht. Löschst du dein Konto, werden Konto- und Cloud-Daten gelöscht. Abo- und Zahlungsbelege bewahren wir bzw. Payrexx so lange auf, wie es gesetzliche Pflichten verlangen (in der Regel 10 Jahre).</p>
<h3>7. Sicherheit</h3><p>Die Übertragung erfolgt verschlüsselt (HTTPS). Passwörter werden mit einem modernen Hash-Verfahren gespeichert; wiederholte Fehlversuche werden gesperrt.</p>
<h3>8. Deine Rechte</h3><p>Du kannst Auskunft über deine Daten verlangen sowie deren Berichtigung, Löschung oder Herausgabe. Viele Rechte kannst du direkt in der App ausüben: Backup exportieren (Mehr → Speicher), Passwort ändern, Konto löschen. Für alle Anliegen genügt eine E-Mail an ${L.email}. Du hast zudem das Recht, dich beim Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB) zu beschweren.</p>
<h3>9. Änderungen</h3><p>Wir passen diese Erklärung an, wenn sich die App oder die Rechtslage ändert. Es gilt die jeweils in der App veröffentlichte Fassung.</p>`
  };
};
