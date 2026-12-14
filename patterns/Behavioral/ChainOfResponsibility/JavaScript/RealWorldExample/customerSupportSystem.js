/*
|--------------------------------------------------------------------------
| Chain of Responsibility Design Pattern — Customer Support System
|--------------------------------------------------------------------------
| This example simulates a Customer Support System where a customer inquiry
| goes through different levels of support.
|--------------------------------------------------------------------------
| @category  Design Pattern
| @package   Behavioral/ChainOfResponsibility/CustomerSupportSystem
| @author    JawherKl
| @version   1.0.0
| @license   MIT License
| @link      https://github.com/JawherKl/design-patterns-in-php
|--------------------------------------------------------------------------
*/

/**
 * Abstract base class defining the base handler for support requests.
 * (JS has no `abstract` keyword — this class is a convention-only base.)
 */
class SupportHandler {
  constructor() {
    /** @type {SupportHandler|null} */
    this.nextHandler = null;
  }

  /**
   * Sets the next handler in the chain.
   * @param {SupportHandler} handler
   * @returns {SupportHandler}
   */
  setNext(handler) {
    this.nextHandler = handler;
    return handler;
  }

  /**
   * Handles the request or passes it to the next handler.
   * @param {string} issue
   */
  handleRequest(issue) {
    if (this.nextHandler) {
      this.nextHandler.handleRequest(issue);
    } else {
      console.log("SupportHandler: No further support available.");
    }
  }
}

/**
 * First level support handler (Basic Support).
 */
class BasicSupportHandler extends SupportHandler {
  handleRequest(issue) {
    if (issue === 'password_reset') {
      console.log("BasicSupportHandler: Resolved the issue (Password reset).");
    } else {
      console.log("BasicSupportHandler: Escalating the issue to the next level.");
      super.handleRequest(issue);
    }
  }
}

/**
 * Second level support handler (Technical Support).
 */
class TechnicalSupportHandler extends SupportHandler {
  handleRequest(issue) {
    if (issue === 'software_bug') {
      console.log("TechnicalSupportHandler: Resolved the issue (Software bug fix).");
    } else {
      console.log("TechnicalSupportHandler: Escalating the issue to the next level.");
      super.handleRequest(issue);
    }
  }
}

/**
 * Third level support handler (Manager Support).
 */
class ManagerSupportHandler extends SupportHandler {
  handleRequest(issue) {
    if (issue === 'billing_issue') {
      console.log("ManagerSupportHandler: Resolved the issue (Billing issue).");
    } else {
      console.log("ManagerSupportHandler: Unable to resolve the issue. Please contact higher management.");
    }
  }
}

/**
 * Client code to test the chain of responsibility.
 * @param {SupportHandler} handler
 * @param {string} issue
 */
function clientCode(handler, issue) {
  handler.handleRequest(issue);
}

// ---------------------------------------------------------------------------
// Build the chain
// ---------------------------------------------------------------------------
const basicSupport     = new BasicSupportHandler();
const technicalSupport = new TechnicalSupportHandler();
const managerSupport   = new ManagerSupportHandler();

basicSupport
  .setNext(technicalSupport)
  .setNext(managerSupport);

// ---------------------------------------------------------------------------
// Test the chain with different issues
// ---------------------------------------------------------------------------
console.log("Case 1: Password reset request:");
clientCode(basicSupport, 'password_reset');

console.log("\nCase 2: Software bug report:");
clientCode(basicSupport, 'software_bug');

console.log("\nCase 3: Billing issue:");
clientCode(basicSupport, 'billing_issue');

console.log("\nCase 4: Unknown issue:");
clientCode(basicSupport, 'unknown_issue');