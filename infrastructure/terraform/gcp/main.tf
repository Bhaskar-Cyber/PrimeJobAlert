variable "project_id" {
  description = "GCP Project ID"
  type        = string
}

variable "region" {
  description = "GCP region (asia-south1 Mumbai recommended for India)"
  type        = string
  default     = "asia-south1"
}

variable "project_name" {
  type    = string
  default = "alphabetacareers"
}

variable "environment" {
  type    = string
  default = "production"
}

provider "google" {
  project = var.project_id
  region  = var.region
}

resource "google_artifact_registry_repository" "containers" {
  location      = var.region
  repository_id = "${var.project_name}-${var.environment}"
  description   = "Container images for AlphaBetaCareers frontend and Django backend"
  format        = "DOCKER"
}

output "artifact_registry_repo" {
  value = "${var.region}-docker.pkg.dev/${var.project_id}/${google_artifact_registry_repository.containers.repository_id}"
}
