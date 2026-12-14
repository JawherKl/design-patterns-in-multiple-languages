/*
|--------------------------------------------------------------------------
| Chain of Responsibility Design Pattern — Middleware
|--------------------------------------------------------------------------
| The classic CoR pattern declares a single role for objects that make up a
| chain: Handler. In our example, let's differentiate between middleware and
| a final application's handler (Server), which is executed when a request
| gets through all middleware objects.
|--------------------------------------------------------------------------
| @category  Design Pattern
| @package   Behavioral/ChainOfResponsibility/Middleware
| @author    JawherKl
| @version   1.0.0
| @license   MIT License
| @link      https://github.com/JawherKl/design-patterns-in-php
|
| Note: the original PHP version used readline() for interactive input. This
| JS port uses non-interactive scenarios so the file can be run end-to-end
| in a terminal or CI without user prompts.
|--------------------------------------------------------------------------
*/

/**
 * The base Middleware class declares an interface for linking middleware
 * objects into a chain.
 */
class Middleware {
  constructor() {
    /** @type {Middleware|null} */
    this.next = null;
  }

  /**
   * Builds a chain of middleware objects.
   * @param {Middleware} next
   * @returns {Middleware}
   */
  linkWith(next) {
    this.next = next;
    return next;
  }

  /**
   * Subclasses override this method to provide their own checks. A subclass
   * can fall back to the parent implementation if it can't process a request.
   * @param {string} email
   * @param {string} password
   * @returns {boolean}
   */
  check(email, password) {
    if (!this.next) {
      return true;
    }
    return this.next.check(email, password);
  }
}

/**
 * Concrete middleware: checks whether a user with given credentials exists.
 */
class UserExistsMiddleware extends Middleware {
  /**
   * @param {Server} server
   */
  constructor(server) {
    super();
    this.server = server;
  }

  check(email, password) {
    if (!this.server.hasEmail(email)) {
      console.log("UserExistsMiddleware: This email is not registered!");
      return false;
    }

    if (!this.server.isValidPassword(email, password)) {
      console.log("UserExistsMiddleware: Wrong password!");
      return false;
    }

    return super.check(email, password);
  }
}

/**
 * Concrete middleware: checks whether a user has sufficient permissions.
 */
class RoleCheckMiddleware extends Middleware {
  check(email, password) {
    if (email === "admin@example.com") {
      console.log("RoleCheckMiddleware: Hello, admin!");
      return true;
    }
    console.log("RoleCheckMiddleware: Hello, user!");
    return super.check(email, password);
  }
}

/**
 * Concrete middleware: checks whether there are too many failed login requests.
 *
 * Note: the original PHP used die(); this JS version returns false instead so
 * the caller can handle the situation gracefully.
 */
class ThrottlingMiddleware extends Middleware {
  /**
   * @param {number} requestPerMinute
   */
  constructor(requestPerMinute) {
    super();
    this.requestPerMinute = requestPerMinute;
    this.request = 0;
    this.currentTime = Math.floor(Date.now() / 1000);
  }

  check(email, password) {
    const now = Math.floor(Date.now() / 1000);

    if (now > this.currentTime + 60) {
      this.request = 0;
      this.currentTime = now;
    }

    this.request++;

    if (this.request > this.requestPerMinute) {
      console.log("ThrottlingMiddleware: Request limit exceeded!");
      return false;
    }

    return super.check(email, password);
  }
}

/**
 * Application class acting as a real handler. Server uses the CoR pattern to
 * run authentication middleware before launching business logic.
 */
class Server {
  constructor() {
    /** @type {Object<string, string>} */
    this.users = {};
    /** @type {Middleware|null} */
    this.middleware = null;
  }

  /**
   * Configure the server with a chain of middleware objects.
   * @param {Middleware} middleware
   */
  setMiddleware(middleware) {
    this.middleware = middleware;
  }

  /**
   * Gets email + password from the client and sends the authorization
   * request through the middleware chain.
   * @param {string} email
   * @param {string} password
   * @returns {boolean}
   */
  logIn(email, password) {
    if (this.middleware.check(email, password)) {
      console.log("Server: Authorization has been successful!");
      // Do something useful for authorized users.
      return true;
    }
    return false;
  }

  register(email, password) {
    this.users[email] = password;
  }

  hasEmail(email) {
    return Object.prototype.hasOwnProperty.call(this.users, email);
  }

  isValidPassword(email, password) {
    return this.users[email] === password;
  }
}

// ---------------------------------------------------------------------------
// Client code — Scenario demos
// ---------------------------------------------------------------------------

/**
 * Build a fresh Server + chain with the given throttle limit.
 * @param {number} limit
 */
function buildServer(limit) {
  const server = new Server();
  server.register("admin@example.com", "admin_pass");
  server.register("user@example.com", "user_pass");

  const middleware = new ThrottlingMiddleware(limit);
  middleware
    .linkWith(new UserExistsMiddleware(server))
    .linkWith(new RoleCheckMiddleware());

  server.setMiddleware(middleware);
  return server;
}

// --- Scenario 1: valid admin login (short-circuits at RoleCheck) ---
console.log("Scenario 1: Valid admin login:");
const server1 = buildServer(10);
server1.logIn("admin@example.com", "admin_pass");

// --- Scenario 2: valid user login (full chain) ---
console.log("\nScenario 2: Valid user login:");
server1.logIn("user@example.com", "user_pass");

// --- Scenario 3: wrong password (short-circuits at UserExists) ---
console.log("\nScenario 3: Wrong password:");
server1.logIn("user@example.com", "wrong_pass");

// --- Scenario 4: unregistered email (short-circuits at UserExists) ---
console.log("\nScenario 4: Unregistered email:");
server1.logIn("unknown@example.com", "any");

// --- Scenario 5: throttling (fresh chain with limit 2) ---
console.log("\nScenario 5: Throttling — limit 2, three consecutive attempts:");
const server2 = buildServer(2);
server2.logIn("user@example.com", "user_pass"); // request #1 — OK
server2.logIn("user@example.com", "user_pass"); // request #2 — OK
server2.logIn("user@example.com", "user_pass"); // request #3 — throttled