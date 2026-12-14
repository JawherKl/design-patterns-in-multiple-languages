package RealWorldExample;

/*
|--------------------------------------------------------------------------
| Chain of Responsibility Design Pattern - Customer Support System
|--------------------------------------------------------------------------
*/

public class CustomerSupportSystem {

    static abstract class SupportHandler {
        private SupportHandler nextHandler;

        public SupportHandler setNext(SupportHandler handler) {
            this.nextHandler = handler;
            return handler;
        }

        public void handleRequest(String issue) {
            if (nextHandler != null) {
                nextHandler.handleRequest(issue);
            } else {
                System.out.println("SupportHandler: No further support available.");
            }
        }
    }

    static class BasicSupportHandler extends SupportHandler {
        @Override
        public void handleRequest(String issue) {
            if ("password_reset".equals(issue)) {
                System.out.println("BasicSupportHandler: Resolved the issue (Password reset).");
            } else {
                System.out.println("BasicSupportHandler: Escalating the issue to the next level.");
                super.handleRequest(issue);
            }
        }
    }

    static class TechnicalSupportHandler extends SupportHandler {
        @Override
        public void handleRequest(String issue) {
            if ("software_bug".equals(issue)) {
                System.out.println("TechnicalSupportHandler: Resolved the issue (Software bug fix).");
            } else {
                System.out.println("TechnicalSupportHandler: Escalating the issue to the next level.");
                super.handleRequest(issue);
            }
        }
    }

    static class ManagerSupportHandler extends SupportHandler {
        @Override
        public void handleRequest(String issue) {
            if ("billing_issue".equals(issue)) {
                System.out.println("ManagerSupportHandler: Resolved the issue (Billing issue).");
            } else {
                System.out.println("ManagerSupportHandler: Unable to resolve the issue. Please contact higher management.");
            }
        }
    }

    static void clientCode(SupportHandler handler, String issue) {
        handler.handleRequest(issue);
    }

    public static void main(String[] args) {
        BasicSupportHandler basicSupport = new BasicSupportHandler();
        TechnicalSupportHandler technicalSupport = new TechnicalSupportHandler();
        ManagerSupportHandler managerSupport = new ManagerSupportHandler();

        basicSupport.setNext(technicalSupport).setNext(managerSupport);

        System.out.println("Case 1: Password reset request:");
        clientCode(basicSupport, "password_reset");

        System.out.println("\nCase 2: Software bug report:");
        clientCode(basicSupport, "software_bug");

        System.out.println("\nCase 3: Billing issue:");
        clientCode(basicSupport, "billing_issue");

        System.out.println("\nCase 4: Unknown issue:");
        clientCode(basicSupport, "unknown_issue");
    }
}