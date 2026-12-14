/*
|--------------------------------------------------------------------------
| Chain of Responsibility Design Pattern — Validate Order
|--------------------------------------------------------------------------
| This example demonstrates the Chain of Responsibility pattern to validate
| an e-commerce order through a chain of validation handlers.
|
| Note: the original PHP file's header comment erroneously mentioned
| "Factory Method Design Pattern" and "notifications (Email, SMS)" — that
| was a copy-paste artefact. Corrected here.
|--------------------------------------------------------------------------
| @category  Design Pattern
| @package   Behavioral/ChainOfResponsibility/ValidateOrder
| @author    JawherKl
| @version   1.0.0
| @license   MIT License
| @link      https://github.com/JawherKl/design-patterns-in-php
|--------------------------------------------------------------------------
*/

/**
 * The base Handler class declares an interface for linking handlers into a chain.
 */
class OrderHandler {
  constructor() {
    /** @type {OrderHandler|null} */
    this.nextHandler = null;
  }

  /**
   * Sets the next handler in the chain.
   * @param {OrderHandler} handler
   * @returns {OrderHandler}
   */
  linkWith(handler) {
    this.nextHandler = handler;
    return handler;
  }

  /**
   * Processes the request or passes it to the next handler in the chain.
   * @param {object} order
   * @returns {boolean} — true if all validations passed
   */
  handle(order) {
    if (this.nextHandler) {
      return this.nextHandler.handle(order);
    }
    return true;
  }
}

/**
 * Checks that the order contains at least one item.
 */
class ItemsInOrderHandler extends OrderHandler {
  handle(order) {
    if (!order.items || order.items.length === 0) {
      console.log("ItemsInOrderHandler: The order must contain at least one item.");
      return false;
    }
    return super.handle(order);
  }
}

/**
 * Checks that the payment method is valid.
 */
class PaymentHandler extends OrderHandler {
  constructor() {
    super();
    this.validPaymentMethods = ['credit_card', 'paypal'];
  }

  handle(order) {
    if (!this.validPaymentMethods.includes(order.payment_method)) {
      console.log("PaymentHandler: Invalid payment method.");
      return false;
    }
    return super.handle(order);
  }
}

/**
 * Checks that the shipping address is provided.
 */
class ShippingAddressHandler extends OrderHandler {
  handle(order) {
    if (!order.shipping_address) {
      console.log("ShippingAddressHandler: Shipping address is required.");
      return false;
    }
    return super.handle(order);
  }
}

/**
 * Client code that builds the chain and processes an order.
 * @param {object} order
 */
function clientCode(order) {
  const handler = new ItemsInOrderHandler();
  handler
    .linkWith(new PaymentHandler())
    .linkWith(new ShippingAddressHandler());

  if (handler.handle(order)) {
    console.log("Order is valid. Processing...");
  } else {
    console.log("Order validation failed.");
  }
}

// ---------------------------------------------------------------------------
// Test orders
// ---------------------------------------------------------------------------

// Test order with missing items
const order1 = {
  items: [],
  payment_method: 'credit_card',
  shipping_address: '123 Elm Street',
};
clientCode(order1);

console.log();

// Test order with invalid payment method
const order2 = {
  items: ['item1', 'item2'],
  payment_method: 'bitcoin',
  shipping_address: '123 Elm Street',
};
clientCode(order2);

console.log();

// Valid order
const order3 = {
  items: ['item1'],
  payment_method: 'paypal',
  shipping_address: '456 Maple Avenue',
};
clientCode(order3);