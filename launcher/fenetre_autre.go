//go:build !windows

package main

import "fmt"

func open()            { fmt.Println("fenêtre", url) }
func alert(msg string) { fmt.Println("message", msg) }
