package RealWorldExample;
/*
|--------------------------------------------------------------------------
| Chain of Responsibility Design Pattern - Middleware
|--------------------------------------------------------------------------
| Note: the PHP original used readline() in an interactive do/while loop.
| This Java port runs deterministic scenarios (no user input) so it can be
| executed in CI. The Server class is the real (terminal) handler.
|--------------------------------------------------------------------------
*/

import java.util.HashMap;
import java.util.Map;

public class Middleware {

    static abstract class MiddlewareBase {
        private MiddlewareBase next;

        public MiddlewareBase linkWith(MiddlewareBase next) {
            this.next = next;
            return next;
        }

        public boolean check(String email, String password) {
            if (next == null) {
                return true;
            }
            return next.check(email, password);
        }
    }

    static class UserExistsMiddleware extends MiddlewareBase {
        private final Server server;

        UserExistsMiddleware(Server server) {
            this.server = server;
        }

        @Override
        public boolean check(String email, String password) {
            if (!server.hasEmail(email)) {
                System.out.println("UserExistsMiddleware: This email is not registered!");
                return false;
            }
            if (!server.isValidPassword(email, password)) {
                System.out.println("UserExistsMiddleware: Wrong password!");
                return false;
            }
            return super.check(email, password);
        }
    }

    static class RoleCheckMiddleware extends MiddlewareBase {
        @Override
        public boolean check(String email, String password) {
            if ("admin@example.com".equals(email)) {
                System.out.println("RoleCheckMiddleware: Hello, admin!");
                return true;
            }
            System.out.println("RoleCheckMiddleware: Hello, user!");
            return super.check(email, password);
        }
    }

    static class ThrottlingMiddleware extends MiddlewareBase {
        private final int requestPerMinute;
        private int request;
        private long currentTime;

        ThrottlingMiddleware(int requestPerMinute) {
            this.requestPerMinute = requestPerMinute;
            this.currentTime = System.currentTimeMillis() / 1000;
        }

        @Override
        public boolean check(String email, String password) {
            long now = System.currentTimeMillis() / 1000;
            if (now > currentTime + 60) {
                request = 0;
                currentTime = now;
            }
            request++;
            if (request > requestPerMinute) {
                System.out.println("ThrottlingMiddleware: Request limit exceeded!");
                // Mirrors PHP's die(). Replace with `return false;` if you want
                // the client to handle the throttle instead of exiting the JVM.
                System.exit(1);
            }
            return super.check(email, password);
        }
    }

    static class Server {
        private final Map<String, String> users = new HashMap<>();
        private MiddlewareBase middleware;

        void setMiddleware(MiddlewareBase middleware) {
            this.middleware = middleware;
        }

        boolean logIn(String email, String password) {
            if (middleware.check(email, password)) {
                System.out.println("Server: Authorization has been successful!");
                return true;
            }
            return false;
        }

        void register(String email, String password) {
            users.put(email, password);
        }

        boolean hasEmail(String email) {
            return users.containsKey(email);
        }

        boolean isValidPassword(String email, String password) {
            return password.equals(users.get(email));
        }
    }

    static Server buildServer(int limit) {
        Server server = new Server();
        server.register("admin@example.com", "admin_pass");
        server.register("user@example.com", "user_pass");

        MiddlewareBase middleware = new ThrottlingMiddleware(limit);
        middleware
                .linkWith(new UserExistsMiddleware(server))
                .linkWith(new RoleCheckMiddleware());

        server.setMiddleware(middleware);
        return server;
    }

    public static void main(String[] args) {
        System.out.println("Scenario 1: Valid admin login:");
        buildServer(10).logIn("admin@example.com", "admin_pass");

        System.out.println("\nScenario 2: Valid user login:");
        buildServer(10).logIn("user@example.com", "user_pass");

        System.out.println("\nScenario 3: Wrong password:");
        buildServer(10).logIn("user@example.com", "wrong_pass");

        System.out.println("\nScenario 4: Unregistered email:");
        buildServer(10).logIn("unknown@example.com", "any");

        System.out.println("\nScenario 5: Throttling — limit 2, three attempts:");
        Server throttled = buildServer(2);
        throttled.logIn("user@example.com", "user_pass"); // #1 OK
        throttled.logIn("user@example.com", "user_pass"); // #2 OK
        throttled.logIn("user@example.com", "user_pass"); // #3 → System.exit(1)
    }
}