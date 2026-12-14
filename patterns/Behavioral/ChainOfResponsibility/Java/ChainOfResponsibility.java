/*
|--------------------------------------------------------------------------
| Chain of Responsibility Design Pattern - Chain of Responsibility
|--------------------------------------------------------------------------
| Classic example: Monkey > Squirrel > Dog.
|--------------------------------------------------------------------------
| @category  Design Pattern
| @package   Behavioral/ChainOfResponsibility
| @license   MIT License
|--------------------------------------------------------------------------
*/

public class ChainOfResponsibility {

    interface Handler {
        Handler setNext(Handler handler);
        String handle(String request);
    }

    static abstract class AbstractHandler implements Handler {
        private Handler nextHandler;

        @Override
        public Handler setNext(Handler handler) {
            this.nextHandler = handler;
            return handler;
        }

        @Override
        public String handle(String request) {
            if (nextHandler != null) {
                return nextHandler.handle(request);
            }
            return null;
        }
    }

    static class MonkeyHandler extends AbstractHandler {
        @Override
        public String handle(String request) {
            if ("Banana".equals(request)) {
                return "Monkey: I'll eat the " + request + ".\n";
            }
            return super.handle(request);
        }
    }

    static class SquirrelHandler extends AbstractHandler {
        @Override
        public String handle(String request) {
            if ("Nut".equals(request)) {
                return "Squirrel: I'll eat the " + request + ".\n";
            }
            return super.handle(request);
        }
    }

    static class DogHandler extends AbstractHandler {
        @Override
        public String handle(String request) {
            if ("MeatBall".equals(request)) {
                return "Dog: I'll eat the " + request + ".\n";
            }
            return super.handle(request);
        }
    }

    static void clientCode(Handler handler) {
        for (String food : new String[]{"Nut", "Banana", "Cup of coffee"}) {
            System.out.println("Client: Who wants a " + food + "?");
            String result = handler.handle(food);
            if (result != null) {
                System.out.print("  " + result);
            } else {
                System.out.println("  " + food + " was left untouched.");
            }
        }
    }

    public static void main(String[] args) {
        MonkeyHandler monkey = new MonkeyHandler();
        SquirrelHandler squirrel = new SquirrelHandler();
        DogHandler dog = new DogHandler();

        monkey.setNext(squirrel).setNext(dog);

        System.out.println("Chain: Monkey > Squirrel > Dog\n");
        clientCode(monkey);
        System.out.println();

        System.out.println("Subchain: Squirrel > Dog\n");
        clientCode(squirrel);
    }
}