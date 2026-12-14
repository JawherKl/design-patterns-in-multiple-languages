package realworldexample

/*
|--------------------------------------------------------------------------
| Chain of Responsibility Design Pattern - Customer Support System
|--------------------------------------------------------------------------
*/

import "fmt"

type SupportHandler interface {
	SetNext(handler SupportHandler) SupportHandler
	HandleRequest(issue string)
}

type BaseSupportHandler struct {
	next SupportHandler
}

func (b *BaseSupportHandler) SetNext(handler SupportHandler) SupportHandler {
	b.next = handler
	return handler
}

func (b *BaseSupportHandler) HandleRequest(issue string) {
	if b.next != nil {
		b.next.HandleRequest(issue)
	} else {
		fmt.Println("SupportHandler: No further support available.")
	}
}

type BasicSupportHandler struct{ BaseSupportHandler }

func (b *BasicSupportHandler) HandleRequest(issue string) {
	if issue == "password_reset" {
		fmt.Println("BasicSupportHandler: Resolved the issue (Password reset).")
	} else {
		fmt.Println("BasicSupportHandler: Escalating the issue to the next level.")
		b.BaseSupportHandler.HandleRequest(issue)
	}
}

type TechnicalSupportHandler struct{ BaseSupportHandler }

func (t *TechnicalSupportHandler) HandleRequest(issue string) {
	if issue == "software_bug" {
		fmt.Println("TechnicalSupportHandler: Resolved the issue (Software bug fix).")
	} else {
		fmt.Println("TechnicalSupportHandler: Escalating the issue to the next level.")
		t.BaseSupportHandler.HandleRequest(issue)
	}
}

type ManagerSupportHandler struct{ BaseSupportHandler }

func (m *ManagerSupportHandler) HandleRequest(issue string) {
	if issue == "billing_issue" {
		fmt.Println("ManagerSupportHandler: Resolved the issue (Billing issue).")
	} else {
		fmt.Println("ManagerSupportHandler: Unable to resolve the issue. Please contact higher management.")
	}
}

func supportClientCode(handler SupportHandler, issue string) {
	handler.HandleRequest(issue)
}

func main() {
	basic := &BasicSupportHandler{}
	technical := &TechnicalSupportHandler{}
	manager := &ManagerSupportHandler{}

	basic.SetNext(technical).SetNext(manager)

	fmt.Println("Case 1: Password reset request:")
	supportClientCode(basic, "password_reset")

	fmt.Println("\nCase 2: Software bug report:")
	supportClientCode(basic, "software_bug")

	fmt.Println("\nCase 3: Billing issue:")
	supportClientCode(basic, "billing_issue")

	fmt.Println("\nCase 4: Unknown issue:")
	supportClientCode(basic, "unknown_issue")
}
