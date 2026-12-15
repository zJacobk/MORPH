// Package app exposes application services shared by desktop and web.
// Keep database, AI and operating system integrations behind explicit adapters.
package app

// Service is the initial Go-to-frontend boundary. Business features are not implemented.
type Service struct{}

type Status struct {
	Name  string `json:"name"`
	Stage string `json:"stage"`
}

func (service *Service) Status() Status {
	return Status{Name: "MORPH", Stage: "architecture"}
}
