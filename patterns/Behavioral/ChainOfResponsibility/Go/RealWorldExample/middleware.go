package realworldexample

/*
|--------------------------------------------------------------------------
| Chain of Responsibility Design Pattern - Middleware
|--------------------------------------------------------------------------
| Non-interactive port of the PHP example. Server is the terminal handler.
|--------------------------------------------------------------------------
*/

import (
	"fmt"
	"os"
	"time"
)

type Middleware interface {
	LinkWith(next Middleware) Middleware
	Check(email, password string) bool
}

type BaseMiddleware struct {
	next Middleware
}

func (b *BaseMiddleware) LinkWith(next Middleware) Middleware {
	b.next = next
	return next
}

func (b *BaseMiddleware) Check(email, password string) bool {
	if b.next == nil {
		return true
	}
	return b.next.Check(email, password)
}

type UserExistsMiddleware struct {
	BaseMiddleware
	server *Server
}

func (u *UserExistsMiddleware) Check(email, password string) bool {
	if !u.server.HasEmail(email) {
		fmt.Println("UserExistsMiddleware: This email is not registered!")
		return false
	}
	if !u.server.IsValidPassword(email, password) {
		fmt.Println("UserExistsMiddleware: Wrong password!")
		return false
	}
	return u.BaseMiddleware.Check(email, password)
}

type RoleCheckMiddleware struct{ BaseMiddleware }

func (r *RoleCheckMiddleware) Check(email, password string) bool {
	if email == "admin@example.com" {
		fmt.Println("RoleCheckMiddleware: Hello, admin!")
		return true
	}
	fmt.Println("RoleCheckMiddleware: Hello, user!")
	return r.BaseMiddleware.Check(email, password)
}

type ThrottlingMiddleware struct {
	BaseMiddleware
	requestPerMinute int
	request          int
	currentTime      int64
}

func NewThrottlingMiddleware(limit int) *ThrottlingMiddleware {
	return &ThrottlingMiddleware{
		requestPerMinute: limit,
		currentTime:      time.Now().Unix(),
	}
}

func (t *ThrottlingMiddleware) Check(email, password string) bool {
	now := time.Now().Unix()
	if now > t.currentTime+60 {
		t.request = 0
		t.currentTime = now
	}
	t.request++
	if t.request > t.requestPerMinute {
		fmt.Println("ThrottlingMiddleware: Request limit exceeded!")
		// Mirrors PHP's die(). Return false instead if you want to handle it.
		os.Exit(1)
	}
	return t.BaseMiddleware.Check(email, password)
}

type Server struct {
	users      map[string]string
	middleware Middleware
}

func NewServer() *Server {
	return &Server{users: make(map[string]string)}
}

func (s *Server) SetMiddleware(mw Middleware) { s.middleware = mw }

func (s *Server) LogIn(email, password string) bool {
	if s.middleware.Check(email, password) {
		fmt.Println("Server: Authorization has been successful!")
		return true
	}
	return false
}

func (s *Server) Register(email, password string) { s.users[email] = password }

func (s *Server) HasEmail(email string) bool {
	_, ok := s.users[email]
	return ok
}

func (s *Server) IsValidPassword(email, password string) bool {
	return s.users[email] == password
}

func buildServer(limit int) *Server {
	server := NewServer()
	server.Register("admin@example.com", "admin_pass")
	server.Register("user@example.com", "user_pass")

	mw := NewThrottlingMiddleware(limit)
	mw.LinkWith(&UserExistsMiddleware{server: server}).
		LinkWith(&RoleCheckMiddleware{})

	server.SetMiddleware(mw)
	return server
}

func main1() {
	fmt.Println("Scenario 1: Valid admin login:")
	buildServer(10).LogIn("admin@example.com", "admin_pass")

	fmt.Println("\nScenario 2: Valid user login:")
	buildServer(10).LogIn("user@example.com", "user_pass")

	fmt.Println("\nScenario 3: Wrong password:")
	buildServer(10).LogIn("user@example.com", "wrong_pass")

	fmt.Println("\nScenario 4: Unregistered email:")
	buildServer(10).LogIn("unknown@example.com", "any")

	fmt.Println("\nScenario 5: Throttling — limit 2, three attempts:")
	throttled := buildServer(2)
	throttled.LogIn("user@example.com", "user_pass") // #1 OK
	throttled.LogIn("user@example.com", "user_pass") // #2 OK
	throttled.LogIn("user@example.com", "user_pass") // #3 → os.Exit(1)
}
