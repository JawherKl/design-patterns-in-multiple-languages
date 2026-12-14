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

package main

import "fmt"

type Handler interface {
	SetNext(handler Handler) Handler
	Handle(request string) string
}

// BaseHandler provides default chaining behaviour (like AbstractHandler in PHP).
type BaseHandler struct {
	next Handler
}

func (b *BaseHandler) SetNext(handler Handler) Handler {
	b.next = handler
	return handler
}

func (b *BaseHandler) Handle(request string) string {
	if b.next != nil {
		return b.next.Handle(request)
	}
	return ""
}

type MonkeyHandler struct{ BaseHandler }

func (m *MonkeyHandler) Handle(request string) string {
	if request == "Banana" {
		return "Monkey: I'll eat the " + request + ".\n"
	}
	return m.BaseHandler.Handle(request)
}

type SquirrelHandler struct{ BaseHandler }

func (s *SquirrelHandler) Handle(request string) string {
	if request == "Nut" {
		return "Squirrel: I'll eat the " + request + ".\n"
	}
	return s.BaseHandler.Handle(request)
}

type DogHandler struct{ BaseHandler }

func (d *DogHandler) Handle(request string) string {
	if request == "MeatBall" {
		return "Dog: I'll eat the " + request + ".\n"
	}
	return d.BaseHandler.Handle(request)
}

func clientCode(handler Handler) {
	for _, food := range []string{"Nut", "Banana", "Cup of coffee"} {
		fmt.Println("Client: Who wants a " + food + "?")
		result := handler.Handle(food)
		if result != "" {
			fmt.Print("  " + result)
		} else {
			fmt.Println("  " + food + " was left untouched.")
		}
	}
}

func main() {
	monkey := &MonkeyHandler{}
	squirrel := &SquirrelHandler{}
	dog := &DogHandler{}

	monkey.SetNext(squirrel).SetNext(dog)

	fmt.Println("Chain: Monkey > Squirrel > Dog\n")
	clientCode(monkey)
	fmt.Println()

	fmt.Println("Subchain: Squirrel > Dog\n")
	clientCode(squirrel)
}
