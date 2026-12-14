<table>
  <tr>
    <td align="center">
      <a href="README.md">🇬🇧 Switch to English</a>
    </td>
    <td align="center">
      <a href="README_de.md">🇩🇪 Switch to German</a>
    </td>
  </tr>
</table>

La **Chaîne de responsabilité** (Chain of Responsibility) est un patron de conception comportemental qui permet de faire passer une requête le long d'une chaîne de gestionnaires potentiels jusqu'à ce que l'un d'eux la traite.

---

# Intention
Éviter de coupler l'émetteur d'une requête à son récepteur en donnant à plusieurs objets la possibilité de traiter la requête. Enchaîner les objets récepteurs et faire passer la requête le long de la chaîne jusqu'à ce qu'un objet la traite.

# Problème
Vous avez un flux de travail dans lequel une requête pourrait être traitée par plusieurs gestionnaires, mais vous ne savez pas à l'avance lequel. Coder en dur de longues chaînes de `if/else` crée un code rigide et difficile à étendre. Vous voulez pouvoir ajouter ou réordonner des gestionnaires sans toucher au code client.

# Participants

| Rôle | Responsabilité |
|---|---|
| **Handler (Gestionnaire)** | Déclare l'interface de traitement des requêtes et (en option) conserve une référence au gestionnaire suivant. |
| **ConcreteHandler (Gestionnaire concret)** | Traite les requêtes dont il est responsable ; sinon, transmet la requête à son successeur. |
| **Client** | Construit la chaîne et initie la requête. |

# Structure

```
Client ──▶ Handler1 ──▶ Handler2 ──▶ Handler3 ──▶ (fin)
              │            │            │
         traite ou    traite ou    traite ou
         transmet     transmet     transmet
```

# Quand l'utiliser
- Plus d'un objet peut traiter une requête, et le gestionnaire n'est pas connu a priori.
- Vous voulez adresser une requête à l'un de plusieurs objets sans en spécifier explicitement le récepteur.
- L'ensemble des gestionnaires doit être défini dynamiquement à l'exécution.

# Quand NE PAS l'utiliser
- Un seul gestionnaire est nécessaire (utilisez un simple `if`).
- L'ordre de traitement est critique et fragile — les chaînes longues deviennent difficiles à déboguer.
- La performance est importante et les requêtes risquent de parcourir une longue chaîne sans être traitées.

# Avantages et inconvénients

**Avantages**
- **Principe de responsabilité unique** — chaque gestionnaire fait une seule chose.
- **Principe ouvert/fermé** — ajoutez de nouveaux gestionnaires sans toucher au code client.
- Ordre des gestionnaires flexible à l'exécution.

**Inconvénients**
- Certaines requêtes peuvent ne pas être traitées (la chaîne se termine sans gestionnaire).
- Difficile de déboguer et de retrouver quel gestionnaire a traité la requête.
- Les chaînes longues nuisent à la performance et à la lisibilité.

# Exemple conceptuel
Cet exemple illustre la structure du patron de conception **Chaîne de responsabilité**. Il répond à ces questions :
* De quelles classes se compose-t-il ?
* Quels rôles jouent ces classes ?
* De quelle manière les éléments du patron sont-ils reliés entre eux ?

Après avoir compris la structure du patron, il vous sera plus facile d'appréhender les exemples suivants, basés sur des cas d'usage réels en PHP, Go, JavaScript et Java.

---

# Exemples concrets

## 1. Middleware
L'utilisation la plus répandue du patron Chaîne de responsabilité (CoR) dans le monde PHP se trouve dans les middlewares de requêtes HTTP. Ceux-ci sont implémentés par les frameworks PHP les plus populaires et ont même été standardisés dans le cadre de la PSR-15.

Le principe est le suivant : une requête HTTP doit traverser une pile d'objets middleware pour être traitée par l'application. Chaque middleware peut soit rejeter le traitement ultérieur de la requête, soit la transmettre au middleware suivant. Une fois que la requête a franchi avec succès tous les middlewares, le gestionnaire principal de l'application peut enfin la traiter.

## 2. ValidateOrder
Cet exemple utilise un scénario dans lequel une requête traverse une chaîne de gestionnaires pour valider une commande dans une application e-commerce.

### Explication

1. **OrderHandler (classe abstraite de base) :**
   - Définit l'interface de traitement de la commande et de liaison des gestionnaires en chaîne.

2. **Gestionnaires concrets :**
   - `ItemsInOrderHandler` : vérifie que la commande contient au moins un article.
   - `PaymentHandler` : valide le moyen de paiement.
   - `ShippingAddressHandler` : vérifie que l'adresse de livraison est fournie.

3. **Code client :**
   - Construit une chaîne de gestionnaires et traite différentes commandes pour les valider séquentiellement.

### Sortie
1. La première commande échoue car aucun article n'est présent.
2. La deuxième commande échoue car le moyen de paiement est invalide.
3. La troisième commande passe toutes les vérifications et est traitée avec succès.

## 3. CustomerSupportSystem
Cet exemple simule un système de support client où une demande client passe par différents niveaux de support.

### Explication

1. **SupportHandler (classe abstraite de base) :**
   - Déclare l'interface de traitement des demandes de support et de transmission au gestionnaire suivant.

2. **Gestionnaires concrets :**
   - `BasicSupportHandler` : traite les problèmes simples comme la réinitialisation de mot de passe.
   - `TechnicalSupportHandler` : traite les problèmes techniques comme les bugs logiciels.
   - `ManagerSupportHandler` : traite les problèmes complexes comme les questions de facturation.

3. **Code client :**
   - Teste différents cas pour voir comment la chaîne gère différents types de problèmes.

### Sortie

Cas 1 : Demande de réinitialisation de mot de passe :
BasicSupportHandler: Résolu le problème (Réinitialisation de mot de passe).

Cas 2 : Rapport de bug logiciel :
BasicSupportHandler: Escalade du problème au niveau suivant.
TechnicalSupportHandler: Résolu le problème (Correction du bug logiciel).

Cas 3 : Problème de facturation :
BasicSupportHandler: Escalade du problème au niveau suivant.
TechnicalSupportHandler: Escalade du problème au niveau suivant.
ManagerSupportHandler: Résolu le problème (Problème de facturation).

Cas 4 : Problème inconnu :
BasicSupportHandler: Escalade du problème au niveau suivant.
TechnicalSupportHandler: Escalade du problème au niveau suivant.
ManagerSupportHandler: Impossible de résoudre le problème. Veuillez contacter la direction supérieure.

---

# Exemple de code — ValidateOrder (PHP)

```php
<?php

// Handler (classe abstraite de base)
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

// Gestionnaires concrets
class ItemsInOrderHandler extends OrderHandler
{
    public function handle(Order $order): ?string
    {
        if (empty($order->items)) {
            return "Commande échouée : aucun article dans la commande.";
        }
        return parent::handle($order);
    }
}

class PaymentHandler extends OrderHandler
{
    public function handle(Order $order): ?string
    {
        if (!in_array($order->paymentMethod, ['card', 'paypal', 'bank'])) {
            return "Commande échouée : moyen de paiement invalide.";
        }
        return parent::handle($order);
    }
}

class ShippingAddressHandler extends OrderHandler
{
    public function handle(Order $order): ?string
    {
        if (empty($order->shippingAddress)) {
            return "Commande échouée : adresse de livraison manquante.";
        }
        return parent::handle($order);
    }
}

// Gestionnaire terminal — atteint uniquement si toutes les validations passent
class OrderProcessorHandler extends OrderHandler
{
    public function handle(Order $order): ?string
    {
        return "Commande traitée avec succès.";
    }
}

// Code client
$chain = new ItemsInOrderHandler();
$chain->setNext(new PaymentHandler())
      ->setNext(new ShippingAddressHandler())
      ->setNext(new OrderProcessorHandler());

$order1 = new Order([], 'card', '123 Main St');
$order2 = new Order(['apple'], 'crypto', '123 Main St');
$order3 = new Order(['apple'], 'card', '123 Main St');

echo $chain->handle($order1), PHP_EOL;  // Commande échouée : aucun article dans la commande.
echo $chain->handle($order2), PHP_EOL;  // Commande échouée : moyen de paiement invalide.
echo $chain->handle($order3), PHP_EOL;  // Commande traitée avec succès.
```

# Exemple de code — Middleware (JavaScript)

```javascript
// Handler (classe abstraite de base)
class Middleware {
  setNext(mw) {
    this.next = mw;
    return mw;
  }
  handle(req) {
    if (this.next) return this.next.handle(req);
    return null; // atteint l'application
  }
}

// Gestionnaires concrets
class AuthMiddleware extends Middleware {
  handle(req) {
    if (!req.headers?.authorization) {
      return { status: 401, body: 'Non autorisé' };
    }
    return super.handle(req);
  }
}

class RateLimitMiddleware extends Middleware {
  handle(req) {
    if (req.rateLimited) {
      return { status: 429, body: 'Trop de requêtes' };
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

// Code client
const chain = new AuthMiddleware();
chain.setNext(new RateLimitMiddleware())
     .setNext(new LoggerMiddleware());

const req = { method: 'GET', url: '/api/users', headers: { authorization: 'Bearer x' } };
const result = chain.handle(req);
console.log(result ?? 'Traitée par l\'application');
```

---

# Cas d'usage réels
- **Middlewares HTTP** (Laravel, Symfony, Express, PSR-15)
- **Pipelines de journalisation** (niveaux : DEBUG → INFO → ERROR)
- **Propagation d'événements** dans le DOM
- **Gestion des exceptions / blocs catch**
- **Escalade de support** (support N1 → N2 → N3)
- **Chaînes de filtres** dans les conteneurs de servlets (Java)
- **Pipelines d'authentification / d'autorisation**

# Comparaison avec des patrons similaires

| Patron | Différence |
|---|---|
| **Decorator** | Les deux enchaînent des objets, mais Decorator *ajoute un comportement* et appelle toujours l'objet enveloppé. CoR *peut arrêter* la chaîne. |
| **Composite** | Structure en arbre ; CoR est une chaîne linéaire. |
| **Command** | Encapsule une requête sous forme d'objet ; CoR décide *qui* la traite. |
| **Observer** | Diffuse à tous les auditeurs ; CoR s'arrête au premier gestionnaire capable. |

# Pièges courants
- **Requête non traitée** — la chaîne se termine sans gestionnaire ; définissez toujours un gestionnaire de repli.
- **Échec silencieux** — aucune journalisation lorsqu'une requête n'est pas traitée.
- **Chaînes circulaires** — A → B → A provoque une boucle infinie.
- **Chaînes trop longues** — difficiles à appréhender ; envisagez de répartir les responsabilités.

# Patrons associés
- **Decorator** — chaîne sans arrêt.
- **Composite** — arbre de gestionnaires.
- **Command** — les gestionnaires peuvent être des objets Command.
- **Observer** — alternative lorsqu'il faut notifier tous les auditeurs.