<table>
  <tr>
    <td align="center">
      <a href="README.md">🇬🇧 Switch to English</a>
    </td>
    <td align="center">
      <a href="README_fr.md">🇫🇷 Switch to French</a>
    </td>
  </tr>
</table>

Die **Verantwortungskette** (Chain of Responsibility) ist ein Verhaltensmuster, das es ermöglicht, eine Anfrage entlang einer Kette potenzieller Bearbeiter weiterzuleiten, bis einer von ihnen die Anfrage behandelt.

---

# Absicht
Die Kopplung zwischen dem Absender einer Anfrage und ihrem Empfänger vermeiden, indem mehr als einem Objekt die Möglichkeit gegeben wird, die Anfrage zu behandeln. Die empfangenden Objekte verketten und die Anfrage entlang der Kette weiterleiten, bis ein Objekt sie behandelt.

# Problem
Sie haben einen Workflow, in dem eine Anfrage von mehreren Bearbeitern behandelt werden könnte, aber Sie wissen nicht im Voraus, von welchem. Lange `if/else`-Ketten hart zu kodieren führt zu starrem, schwer erweiterbarem Code. Sie möchten Bearbeiter hinzufügen oder umordnen können, ohne den Client-Code anzufassen.

# Teilnehmer

| Rolle | Verantwortlichkeit |
|---|---|
| **Handler (Bearbeiter)** | Deklariert die Schnittstelle zur Behandlung von Anfragen und hält (optional) eine Referenz auf den nächsten Bearbeiter. |
| **ConcreteHandler (Konkreter Bearbeiter)** | Behandelt Anfragen, für die er zuständig ist; andernfalls leitet er die Anfrage an seinen Nachfolger weiter. |
| **Client** | Erstellt die Kette und initiiert die Anfrage. |

# Struktur

```
Client ──▶ Handler1 ──▶ Handler2 ──▶ Handler3 ──▶ (Ende)
              │            │            │
        behandelt    behandelt    behandelt
        oder leitet  oder leitet  oder leitet
        weiter       weiter       weiter
```

# Wann verwenden
- Mehr als ein Objekt kann eine Anfrage behandeln, und der Bearbeiter ist nicht von vornherein bekannt.
- Sie möchten eine Anfrage an eines von mehreren Objekten richten, ohne den Empfänger explizit anzugeben.
- Die Menge der Bearbeiter soll zur Laufzeit dynamisch festgelegt werden.

# Wann NICHT verwenden
- Es wird immer nur ein Bearbeiter benötigt (verwenden Sie ein einfaches `if`).
- Die Reihenfolge der Behandlung ist kritisch und fragil — lange Ketten werden schwer zu debuggen.
- Die Leistung ist wichtig und Anfragen könnten eine lange Kette unbehandelt durchlaufen.

# Vor- und Nachteile

**Vorteile**
- **Single-Responsibility-Prinzip** — jeder Bearbeiter erledigt eine Aufgabe.
- **Open/Closed-Prinzip** — neue Bearbeiter hinzufügen, ohne den Client-Code zu ändern.
- Flexible Reihenfolge der Bearbeiter zur Laufzeit.

**Nachteile**
- Einige Anfragen können unbehandelt bleiben (die Kette läuft ins Leere).
- Schwer zu debuggen und nachzuvollziehen, welcher Bearbeiter die Anfrage verarbeitet hat.
- Lange Ketten beeinträchtigen Leistung und Lesbarkeit.

# Konzeptionelles Beispiel
Dieses Beispiel veranschaulicht die Struktur des Musters **Verantwortungskette**. Es beantwortet folgende Fragen:
* Aus welchen Klassen besteht es?
* Welche Rollen spielen diese Klassen?
* Auf welche Weise sind die Elemente des Musters miteinander verbunden?

Nachdem Sie die Struktur des Musters kennengelernt haben, fällt es Ihnen leichter, die folgenden Beispiele zu verstehen, die auf realen Anwendungsfällen in PHP, Go, JavaScript und Java basieren.

---

# Praxisbeispiele

## 1. Middleware
Die bekannteste Anwendung des Musters Verantwortungskette (CoR) in der PHP-Welt findet sich in HTTP-Request-Middlewares. Diese werden von den beliebtesten PHP-Frameworks implementiert und wurden sogar im Rahmen von PSR-15 standardisiert.

Es funktioniert so: Eine HTTP-Anfrage muss einen Stapel von Middleware-Objekten durchlaufen, um von der Anwendung bearbeitet zu werden. Jede Middleware kann entweder die weitere Verarbeitung der Anfrage ablehnen oder sie an die nächste Middleware weitergeben. Sobald die Anfrage alle Middlewares erfolgreich durchlaufen hat, kann der primäre Handler der Anwendung sie schließlich bearbeiten.

## 2. ValidateOrder
Dieses Beispiel verwendet ein Szenario, in dem eine Anfrage eine Kette von Handlern durchläuft, um eine Bestellung in einer E-Commerce-Anwendung zu validieren.

### Erklärung

1. **OrderHandler (abstrakte Basisklasse):**
   - Definiert die Schnittstelle zur Bearbeitung der Bestellung und zur Verkettung von Handlern.

2. **Konkrete Handler:**
   - `ItemsInOrderHandler`: Stellt sicher, dass die Bestellung mindestens einen Artikel enthält.
   - `PaymentHandler`: Validiert die Zahlungsmethode.
   - `ShippingAddressHandler`: Prüft, ob die Lieferadresse angegeben wurde.

3. **Client-Code:**
   - Erstellt eine Handler-Kette und verarbeitet verschiedene Bestellungen, um sie sequenziell zu validieren.

### Ausgabe
1. Die erste Bestellung schlägt fehl, weil Artikel fehlen.
2. Die zweite Bestellung schlägt fehl, weil die Zahlungsmethode ungültig ist.
3. Die dritte Bestellung besteht alle Prüfungen und wird erfolgreich verarbeitet.

## 3. CustomerSupportSystem
Dieses Beispiel simuliert ein Kundensupport-System, bei dem eine Kundenanfrage verschiedene Support-Ebenen durchläuft.

### Erklärung

1. **SupportHandler (abstrakte Basisklasse):**
   - Deklariert die Schnittstelle zur Bearbeitung von Support-Anfragen und zur Weitergabe an den nächsten Handler.

2. **Konkrete Handler:**
   - `BasicSupportHandler`: Behandelt einfache Probleme wie Passwort-Zurücksetzungen.
   - `TechnicalSupportHandler`: Behandelt technische Probleme wie Softwarefehler.
   - `ManagerSupportHandler`: Behandelt komplexe Probleme wie Abrechnungsfragen.

3. **Client-Code:**
   - Testet verschiedene Fälle, um zu sehen, wie die Kette unterschiedliche Problemtypen behandelt.

### Ausgabe

Fall 1: Anfrage zur Passwort-Zurücksetzung:
BasicSupportHandler: Problem gelöst (Passwort-Zurücksetzung).

Fall 2: Meldung eines Softwarefehlers:
BasicSupportHandler: Problem an die nächste Ebene eskaliert.
TechnicalSupportHandler: Problem gelöst (Behebung des Softwarefehlers).

Fall 3: Abrechnungsproblem:
BasicSupportHandler: Problem an die nächste Ebene eskaliert.
TechnicalSupportHandler: Problem an die nächste Ebene eskaliert.
ManagerSupportHandler: Problem gelöst (Abrechnungsproblem).

Fall 4: Unbekanntes Problem:
BasicSupportHandler: Problem an die nächste Ebene eskaliert.
TechnicalSupportHandler: Problem an die nächste Ebene eskaliert.
ManagerSupportHandler: Problem konnte nicht gelöst werden. Bitte wenden Sie sich an die höhere Managementebene.

---

# Codebeispiel — ValidateOrder (PHP)

```php
<?php

// Handler (abstrakte Basisklasse)
abstract class OrderHandler
{
    private ?OrderHandler $next = null;

    public function setNext(OrderHandler $handler): OrderHandler
    {
        $this->next = $handler;
        return $handler;
    }

    public function handle(Order $order): ?string
    {
        if ($this->next !== null) {
            return $this->next->handle($order);
        }
        return null;
    }
}

// Konkrete Handler
class ItemsInOrderHandler extends OrderHandler
{
    public function handle(Order $order): ?string
    {
        if (empty($order->items)) {
            return "Bestellung fehlgeschlagen: keine Artikel in der Bestellung.";
        }
        return parent::handle($order);
    }
}

class PaymentHandler extends OrderHandler
{
    public function handle(Order $order): ?string
    {
        if (!in_array($order->paymentMethod, ['card', 'paypal', 'bank'])) {
            return "Bestellung fehlgeschlagen: ungültige Zahlungsmethode.";
        }
        return parent::handle($order);
    }
}

class ShippingAddressHandler extends OrderHandler
{
    public function handle(Order $order): ?string
    {
        if (empty($order->shippingAddress)) {
            return "Bestellung fehlgeschlagen: Lieferadresse fehlt.";
        }
        return parent::handle($order);
    }
}

// Terminaler Handler — wird nur erreicht, wenn alle Validierungen bestehen
class OrderProcessorHandler extends OrderHandler
{
    public function handle(Order $order): ?string
    {
        return "Bestellung erfolgreich verarbeitet.";
    }
}

// Client-Code
$chain = new ItemsInOrderHandler();
$chain->setNext(new PaymentHandler())
      ->setNext(new ShippingAddressHandler())
      ->setNext(new OrderProcessorHandler());

$order1 = new Order([], 'card', '123 Main St');
$order2 = new Order(['apple'], 'crypto', '123 Main St');
$order3 = new Order(['apple'], 'card', '123 Main St');

echo $chain->handle($order1), PHP_EOL;  // Bestellung fehlgeschlagen: keine Artikel in der Bestellung.
echo $chain->handle($order2), PHP_EOL;  // Bestellung fehlgeschlagen: ungültige Zahlungsmethode.
echo $chain->handle($order3), PHP_EOL;  // Bestellung erfolgreich verarbeitet.
```

# Codebeispiel — Middleware (JavaScript)

```javascript
// Handler (abstrakte Basisklasse)
class Middleware {
  setNext(mw) {
    this.next = mw;
    return mw;
  }
  handle(req) {
    if (this.next) return this.next.handle(req);
    return null; // Anwendung erreicht
  }
}

// Konkrete Handler
class AuthMiddleware extends Middleware {
  handle(req) {
    if (!req.headers?.authorization) {
      return { status: 401, body: 'Nicht autorisiert' };
    }
    return super.handle(req);
  }
}

class RateLimitMiddleware extends Middleware {
  handle(req) {
    if (req.rateLimited) {
      return { status: 429, body: 'Zu viele Anfragen' };
    }
    return super.handle(req);
  }
}

class LoggerMiddleware extends Middleware {
  handle(req) {
    console.log(`[LOG] ${req.method} ${req.url}`);
    return super.handle(req);
  }
}

// Client-Code
const chain = new AuthMiddleware();
chain.setNext(new RateLimitMiddleware())
     .setNext(new LoggerMiddleware());

const req = { method: 'GET', url: '/api/users', headers: { authorization: 'Bearer x' } };
const result = chain.handle(req);
console.log(result ?? 'Von der Anwendung behandelt');
```

---

# Reale Anwendungsfälle
- **HTTP-Middleware** (Laravel, Symfony, Express, PSR-15)
- **Logging-Pipelines** (Log-Level: DEBUG → INFO → ERROR)
- **Event-Bubbling** im DOM
- **Exception-Behandlung / catch-Blöcke**
- **Support-Eskalation** (Support-Ebene 1 → 2 → 3)
- **Filterketten** in Servlet-Containern (Java)
- **Authentifizierungs-/Autorisierungs-Pipelines**

# Vergleich mit ähnlichen Mustern

| Muster | Unterschied |
|---|---|
| **Decorator** | Beide verketten Objekte, aber Decorator *fügt Verhalten hinzu* und ruft das umschlossene Objekt immer auf. CoR *kann die Kette stoppen*. |
| **Composite** | Baumstruktur; CoR ist eine lineare Kette. |
| **Command** | Kapselt eine Anfrage als Objekt; CoR entscheidet, *wer* sie behandelt. |
| **Observer** | Sendet an alle Listener; CoR stoppt beim ersten fähigen Bearbeiter. |

# Häufige Fallstricke
- **Unbehandelte Anfrage** — die Kette endet ohne Bearbeiter; definieren Sie immer einen Fallback.
- **Stiller Fehler** — kein Logging, wenn eine Anfrage durchfällt.
- **Zyklische Ketten** — A → B → A führt zu einer Endlosschleife.
- **Zu lange Ketten** — schwer nachvollziehbar; erwägen Sie, Verantwortlichkeiten aufzuteilen.

# Verwandte Muster
- **Decorator** — Kette ohne Stoppen.
- **Composite** — Baum von Bearbeitern.
- **Command** — Bearbeiter können Command-Objekte sein.
- **Observer** — Alternative, wenn alle Listener benachrichtigt werden müssen.