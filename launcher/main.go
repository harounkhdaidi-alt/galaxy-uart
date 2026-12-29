package main

import (
	_ "embed"
	"io"
	"net"
	"net/http"
	"os"
	"strings"
	"sync/atomic"
	"time"
)

//go:embed GalaxyUART.html
var page []byte

const addr = "127.0.0.1:47355"
const url = "http://" + addr + "/"

// version de la page : la ligne « const VERSION » de l'application
var version = func() string {
	s := string(page)
	if i := strings.Index(s, `const VERSION="`); i >= 0 {
		s = s[i+15:]
		if j := strings.IndexByte(s, '"'); j > 0 && j < 40 {
			return s[:j]
		}
	}
	return "?"
}()

// question au Galaxy UART déjà ouvert sur ce PC
func ask(method, path string) string {
	c := http.Client{Timeout: 1500 * time.Millisecond}
	req, _ := http.NewRequest(method, url+path, nil)
	req.Header.Set("X-GU", "1")
	res, err := c.Do(req)
	if err != nil {
		return ""
	}
	defer res.Body.Close()
	b, _ := io.ReadAll(io.LimitReader(res.Body, 1000))
	return string(b)
}

func listen() net.Listener {
	ln, err := net.Listen("tcp", addr)
	if err == nil {
		return ln
	}
	v := ask("GET", "version")
	if v == version { // déjà lancé : on rouvre juste la fenêtre
		open()
		return nil
	}
	if strings.Contains(v, "<title>Galaxy UART Pro") { // 4.2.2 et avant : elles ne savent pas laisser la place
		alert("Une ancienne version de Galaxy UART est encore ouverte. Ferme sa fenêtre, attends deux minutes, puis relance celle-ci.\n\nAn older Galaxy UART is still open. Close its window, wait two minutes, then start this one again.")
		return nil
	}
	if len(v) < 3 || len(v) > 20 || v[0] < '1' || v[0] > '9' || v[1] != '.' { // pas une version : un autre programme répond à notre place
		alert("Un autre programme occupe le port 47355 de ce PC. Ferme-le, ou redémarre le PC, puis relance Galaxy UART.\n\nAnother program uses port 47355 on this PC. Close it, or restart the PC, then start Galaxy UART again.")
		return nil
	}
	ask("POST", "quit")
	for i := 0; i < 20; i++ {
		time.Sleep(200 * time.Millisecond)
		if ln, err = net.Listen("tcp", addr); err == nil {
			return ln
		}
	}
	open()
	return nil
}

func main() {
	ln := listen()
	if ln == nil {
		return
	}
	var last atomic.Int64
	last.Store(time.Now().Unix())
	mux := http.NewServeMux()
	mux.HandleFunc("GET /ping", func(w http.ResponseWriter, r *http.Request) { last.Store(time.Now().Unix()); w.WriteHeader(204) })
	mux.HandleFunc("GET /version", func(w http.ResponseWriter, r *http.Request) { io.WriteString(w, version) })
	mux.HandleFunc("POST /quit", func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("X-GU") != "1" { // une page web ne peut pas poser cet en-tête sans autorisation
			w.WriteHeader(403)
			return
		}
		w.WriteHeader(204)
		go func() { time.Sleep(150 * time.Millisecond); os.Exit(0) }()
	})
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		last.Store(time.Now().Unix())
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Header().Set("Cache-Control", "no-store")
		w.Write(page)
	})
	go func() { // s'arrête tout seul 2 min après la fermeture de la fenêtre
		for range time.Tick(20 * time.Second) {
			if time.Now().Unix()-last.Load() > 120 {
				os.Exit(0)
			}
		}
	}()
	go open()
	http.Serve(ln, mux)
}
