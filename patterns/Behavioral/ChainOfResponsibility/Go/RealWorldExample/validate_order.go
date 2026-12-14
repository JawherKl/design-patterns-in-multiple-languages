package realworldexample

/*
|--------------------------------------------------------------------------
| Chain of Responsibility Design Pattern - Validate Order
|--------------------------------------------------------------------------
| Validates an e-commerce order through a chain of validation handlers.
|--------------------------------------------------------------------------
*/

import "fmt"

type Order struct {
	Items           []string
	PaymentMethod   string
	ShippingAddress string
}

type OrderHandler interface {
	LinkWith(handler OrderHandler) OrderHandler
	Handle(order Order) bool
}

type BaseOrderHandler struct {
	next OrderHandler
}

func (b *BaseOrderHandler) LinkWith(handler OrderHandler) OrderHandler {
	b.next = handler
	return handler
}

func (b *BaseOrderHandler) Handle(order Order) bool {
	if b.next != nil {
		return b.next.Handle(order)
	}
	return true
}

type ItemsInOrderHandler struct{ BaseOrderHandler }

func (i *ItemsInOrderHandler) Handle(order Order) bool {
	if len(order.Items) == 0 {
		fmt.Println("ItemsInOrderHandler: The order must contain at least one item.")
		return false
	}
	return i.BaseOrderHandler.Handle(order)
}

type PaymentHandler struct{ BaseOrderHandler }

func (p *PaymentHandler) Handle(order Order) bool {
	valid := []string{"credit_card", "paypal"}
	ok := false
	for _, m := range valid {
		if order.PaymentMethod == m {
			ok = true
			break
		}
	}
	if !ok {
		fmt.Println("PaymentHandler: Invalid payment method.")
		return false
	}
	return p.BaseOrderHandler.Handle(order)
}

type ShippingAddressHandler struct{ BaseOrderHandler }

func (s *ShippingAddressHandler) Handle(order Order) bool {
	if order.ShippingAddress == "" {
		fmt.Println("ShippingAddressHandler: Shipping address is required.")
		return false
	}
	return s.BaseOrderHandler.Handle(order)
}

func validateClientCode(order Order) {
	handler := &ItemsInOrderHandler{}
	handler.
		LinkWith(&PaymentHandler{}).
		LinkWith(&ShippingAddressHandler{})

	if handler.Handle(order) {
		fmt.Println("Order is valid. Processing...")
	} else {
		fmt.Println("Order validation failed.")
	}
}

func main2() {
	validateClientCode(Order{
		Items:           []string{},
		PaymentMethod:   "credit_card",
		ShippingAddress: "123 Elm Street",
	})
	fmt.Println()

	validateClientCode(Order{
		Items:           []string{"item1", "item2"},
		PaymentMethod:   "bitcoin",
		ShippingAddress: "123 Elm Street",
	})
	fmt.Println()

	validateClientCode(Order{
		Items:           []string{"item1"},
		PaymentMethod:   "paypal",
		ShippingAddress: "456 Maple Avenue",
	})
}
