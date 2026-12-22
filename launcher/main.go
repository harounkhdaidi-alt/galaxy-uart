package main

import (
	_ "embed"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"sync/atomic"
	"syscall"
	"time"
)

//go:embed GalaxyUART.html
var page []byte

const addr = "127.0.0.1:47355"
const url = "http://" + addr + "/"

func open() {
	pf := []string{os.Getenv("ProgramFiles(x86)"), os.Getenv("ProgramFiles"), os.Getenv("LOCALAPPDATA")}
	for _, exe := range []string{`Microsoft\Edge\Application\msedge.exe`, `Google\Chrome\Application\chrome.exe`} {
		for _, b := range pf {
			if b == "" {
				continue
			}
			p := filepath.Join(b, exe)
			if _, err := os.Stat(p); err == nil {
				c := exec.Command(p, "--app="+url, "--window-size=1400,900")
				c.SysProcAttr = &syscall.SysProcAttr{HideWindow: true}
				if c.Start() == nil {
					return
				}
			}
		}
	}
	exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start()
}

func main() {
	ln, err := net.Listen("tcp", addr)
	if err != nil { // déjà lancé : on rouvre juste la fenêtre
		open()
		return
	}
	var last atomic.Int64
	last.Store(time.Now().Unix())
	mux := http.NewServeMux()
	mux.HandleFunc("/ping", func(w http.ResponseWriter, r *http.Request) { last.Store(time.Now().Unix()); w.WriteHeader(204) })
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
