<table>
  <tr>
    <td align="center">
      <a href="README_fr.md">🇫🇷 Switch to French</a>
    </td>
    <td align="center">
      <a href="README_de.md">🇩🇪 Switch to German</a>
    </td>
  </tr>
</table>

**Chain of Responsibility** is a behavioral design pattern that allows passing a request along a chain of potential handlers until one of them handles the request.

---

# Intent
Avoid coupling the sender of a request to its receiver by giving more than one object a chance to handle the request. Chain the receiving objects and pass the request along the chain until one object handles it.

# Problem
You have a workflow where a request could be handled by several handlers, but you don't know in advance which one. Hard-coding long `if/else` chains creates rigid, hard-to-extend code. You want to add or reorder handlers without touching the client code.

# Participants

| Role | Responsibility |
|---|---|
| **Handler** | Declares the interface for handling requests and (optionally) holds a reference to the next handler. |
| **ConcreteHandler** | Handles requests it is responsible for; otherwise forwards the request to its successor. |
| **Client** | Builds the chain and initiates the request. |

# Structure

```
Client ──▶ Handler1 ──▶ Handler2 ──▶ Handler3 ──▶ (end)
              │            │            │
        handles or   handles or   handles or
        forwards     forwards     forwards
```

# When to use
- More than one object may handle a request, and the handler is not known a priori.
- You want to issue a request to one of several objects without specifying the receiver explicitly.
- The set of handlers should be specified dynamically at runtime.

# When NOT to use
- Only one handler is ever needed (use a simple `if`).
- The order of handling is critical and fragile — long chains become hard to debug.
- Performance matters and requests may travel a long chain unhandled.

# Pros & Cons

**Pros**
- **Single Responsibility Principle** — each handler does one thing.
- **Open/Closed Principle** — add new handlers without touching client code.
- Flexible ordering of handlers at runtime.

**Cons**
- Some requests may end up unhandled (the chain falls through).
- Hard to debug and trace which handler processed the request.
- Long chains hurt performance and readability.

# Conceptual Example
This example illustrates the structure of the **Chain of Responsibility** design pattern. It focuses on answering these questions:
* What classes does it consist of?
* What roles do these classes play?
* In what way are the elements of the pattern related?

After learning about the pattern's structure, it will be easier for you to grasp the following examples based on real-world PHP, Go, JavaScript, and Java use cases.

---

# Real World Examples

## 1. Middleware
The most widely known use of the Chain of Responsibility (CoR) pattern in the PHP world is found in HTTP request middleware. These are implemented by the most popular PHP frameworks and are even standardized as part of PSR-15.

It works like this: an HTTP request must pass through a stack of middleware objects in order to be handled by the app. Each middleware can either reject further processing of the request or pass it to the next middleware. Once the request successfully passes all middleware, the primary handler of the app can finally handle it.

## 2. ValidateOrder
This example uses a scenario where a request goes through a chain of handlers to validate an order in an e-commerce application.

### Explanation

1. **OrderHandler (Abstract Base Class):**
   - Defines the interface for handling the order and linking handlers into a chain.

2. **Concrete Handlers:**
   - `ItemsInOrderHandler`: Ensures the order contains at least one item.
   - `PaymentHandler`: Validates the payment method.
   - `ShippingAddressHandler`: Checks if the shipping address is provided.

3. **Client Code:**
   - Builds a chain of handlers and processes different orders to validate them sequentially.

### Output
1. First order fails due to missing items.
2. Second order fails due to an invalid payment method.
3. Third order passes all checks and is processed successfully.

## 3. CustomerSupportSystem
This example simulates a Customer Support System where a customer inquiry goes through different levels of support.

### Explanation

1. **SupportHandler (Abstract Base Class):**
   - Declares the interface for handling support requests and passing them to the next handler.

2. **Concrete Handlers:**
   - `BasicSupportHandler`: Handles simple issues like password resets.
   - `TechnicalSupportHandler`: Handles technical issues like software bugs.
   - `ManagerSupportHandler`: Handles complex issues like billing problems.

3. **Client Code:**
   - Tests various cases to see how the chain handles different types of issues.

### Output

Case 1: Password reset request:
BasicSupportHandler: Resolved the issue (Password reset).

Case 2: Software bug report:
BasicSupportHandler: Escalating the issue to the next level.
TechnicalSupportHandler: Resolved the issue (Software bug fix).

Case 3: Billing issue:
BasicSupportHandler: Escalating the issue to the next level.
TechnicalSupportHandler: Escalating the issue to the next level.
ManagerSupportHandler: Resolved the issue (Billing issue).

Case 4: Unknown issue:
BasicSupportHandler: Escalating the issue to the next level.
TechnicalSupportHandler: Escalating the issue to the next level.
ManagerSupportHandler: Unable to resolve the issue. Please contact higher management.

---

# Code Example — ValidateOrder (PHP)

```php
<?php

// Handler (abstract base class)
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

// Concrete handlers
class ItemsInOrderHandler extends OrderHandler
{
    public function handle(Order $order): ?string
    {
        if (empty($order->items)) {
            return "Order failed: no items in order.";
        }
        return parent::handle($order);
    }
}

class PaymentHandler extends OrderHandler
{
    public function handle(Order $order): ?string
    {
        if (!in_array($order->paymentMethod, ['card', 'paypal', 'bank'])) {
            return "Order failed: invalid payment method.";
        }
        return parent::handle($order);
    }
}

class ShippingAddressHandler extends OrderHandler
{
    public function handle(Order $order): ?string
    {
        if (empty($order->shippingAddress)) {
            return "Order failed: shipping address missing.";
        }
        return parent::handle($order);
    }
}

// Terminal handler — reached only if all validations pass
class OrderProcessorHandler extends OrderHandler
{
    public function handle(Order $order): ?string
    {
        return "Order processed successfully.";
    }
}

// Client code
$chain = new ItemsInOrderHandler();
$chain->setNext(new PaymentHandler())
      ->setNext(new ShippingAddressHandler())
      ->setNext(new OrderProcessorHandler());

$order1 = new Order([], 'card', '123 Main St');
$order2 = new Order(['apple'], 'crypto', '123 Main St');
$order3 = new Order(['apple'], 'card', '123 Main St');

echo $chain->handle($order1), PHP_EOL;  // Order failed: no items in order.
echo $chain->handle($order2), PHP_EOL;  // Order failed: invalid payment method.
echo $chain->handle($order3), PHP_EOL;  // Order processed successfully.
```

# Code Example — Middleware (JavaScript)

```javascript
// Handler (abstract base)
class Middleware {
  setNext(mw) {
    this.next = mw;
    return mw;
  }
  handle(req) {
    if (this.next) return this.next.handle(req);
    return null; // reached the app
  }
}

// Concrete handlers
class AuthMiddleware extends Middleware {
  handle(req) {
    if (!req.headers?.authorization) {
      return { status: 401, body: 'Unauthorized' };
    }
    return super.handle(req);
  }
}

class RateLimitMiddleware extends Middleware {
  handle(req) {
    if (req.rateLimited) {
      return { status: 429, body: 'Too Many Requests' };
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

// Client code
const chain = new AuthMiddleware();
chain.setNext(new RateLimitMiddleware())
     .setNext(new LoggerMiddleware());

const req = { method: 'GET', url: '/api/users', headers: { authorization: 'Bearer x' } };
const result = chain.handle(req);
console.log(result ?? 'Handled by app');
```

---

# Real-world Use Cases
- **HTTP middleware** (Laravel, Symfony, Express, PSR-15)
- **Logging pipelines** (log levels: DEBUG → INFO → ERROR)
- **Event bubbling** in the DOM
- **Exception handling / catch blocks**
- **Help-desk escalation** (L1 → L2 → L3 support)
- **Filter chains** in servlet containers (Java)
- **Authentication / Authorization pipelines**

# Comparison with Similar Patterns

| Pattern | Difference |
|---|---|
| **Decorator** | Both chain objects, but Decorator *adds behavior* and always calls the wrapped object. CoR *may stop* the chain. |
| **Composite** | Tree structure; CoR is a linear chain. |
| **Command** | Encapsulates a request as an object; CoR decides *who* handles it. |
| **Observer** | Broadcasts to all listeners; CoR stops at the first capable handler. |

# Common Pitfalls
- **Unhandled request** — the chain ends with no handler; always define a fallback.
- **Silent failure** — no logging when a request falls through.
- **Circular chains** — A → B → A causes an infinite loop.
- **Too-long chains** — hard to reason about; consider splitting responsibilities.

# Related Patterns
- **Decorator** — chain without stopping.
- **Composite** — tree of handlers.
- **Command** — handlers can be Command objects.
- **Observer** — alternative when all listeners must be notified.
