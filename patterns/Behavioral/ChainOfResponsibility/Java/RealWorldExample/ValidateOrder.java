package RealWorldExample;
/*
|--------------------------------------------------------------------------
| Chain of Responsibility Design Pattern - Validate Order
|--------------------------------------------------------------------------
| Validates an e-commerce order through a chain of validation handlers.
|--------------------------------------------------------------------------
*/

import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class ValidateOrder {

    static abstract class OrderHandler {
        private OrderHandler nextHandler;

        public OrderHandler linkWith(OrderHandler handler) {
            this.nextHandler = handler;
            return handler;
        }

        public boolean handle(Map<String, Object> order) {
            if (nextHandler != null) {
                return nextHandler.handle(order);
            }
            return true;
        }
    }

    static class ItemsInOrderHandler extends OrderHandler {
        @Override
        public boolean handle(Map<String, Object> order) {
            List<?> items = (List<?>) order.get("items");
            if (items == null || items.isEmpty()) {
                System.out.println("ItemsInOrderHandler: The order must contain at least one item.");
                return false;
            }
            return super.handle(order);
        }
    }

    static class PaymentHandler extends OrderHandler {
        private final List<String> validPaymentMethods =
                Arrays.asList("credit_card", "paypal");

        @Override
        public boolean handle(Map<String, Object> order) {
            Object method = order.get("payment_method");
            if (method == null || !validPaymentMethods.contains(method.toString())) {
                System.out.println("PaymentHandler: Invalid payment method.");
                return false;
            }
            return super.handle(order);
        }
    }

    static class ShippingAddressHandler extends OrderHandler {
        @Override
        public boolean handle(Map<String, Object> order) {
            Object address = order.get("shipping_address");
            if (address == null || address.toString().isEmpty()) {
                System.out.println("ShippingAddressHandler: Shipping address is required.");
                return false;
            }
            return super.handle(order);
        }
    }

    static void clientCode(Map<String, Object> order) {
        OrderHandler handler = new ItemsInOrderHandler();
        handler
                .linkWith(new PaymentHandler())
                .linkWith(new ShippingAddressHandler());

        if (handler.handle(order)) {
            System.out.println("Order is valid. Processing...");
        } else {
            System.out.println("Order validation failed.");
        }
    }

    static Map<String, Object> order(List<Object> items, String paymentMethod, String address) {
        Map<String, Object> o = new HashMap<>();
        o.put("items", items);
        o.put("payment_method", paymentMethod);
        o.put("shipping_address", address);
        return o;
    }

    public static void main(String[] args) {
        clientCode(order(new ArrayList<>(), "credit_card", "123 Elm Street"));
        System.out.println();

        clientCode(order(Arrays.asList("item1", "item2"), "bitcoin", "123 Elm Street"));
        System.out.println();

        clientCode(order(Arrays.asList("item1"), "paypal", "456 Maple Avenue"));
    }
}