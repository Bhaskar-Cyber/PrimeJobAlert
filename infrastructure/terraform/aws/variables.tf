variable "aws_region" {
  description = "Primary AWS region (Mumbai recommended for Indian users)"
  type        = string
  default     = "ap-south-1"
}

variable "project_name" {
  description = "Short resource prefix"
  type        = string
  default     = "alphabetacareers"
}

variable "environment" {
  description = "Environment name (staging or production)"
  type        = string
  default     = "production"
}

variable "domain_name" {
  description = "Custom domain name (e.g., alphabetacareers.com)"
  type        = string
  default     = ""
}
