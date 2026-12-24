provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = var.project_name
      Environment = var.environment
      ManagedBy   = "terraform"
    }
  }
}

# Private ECR repositories for frontend and Django backend containers
resource "aws_ecr_repository" "frontend" {
  name                 = "${var.project_name}-${var.environment}-frontend"
  image_tag_mutability = "IMMUTABLE"

  image_scanning_configuration {
    scan_on_push = true
  }
}

resource "aws_ecr_repository" "backend" {
  name                 = "${var.project_name}-${var.environment}-backend"
  image_tag_mutability = "IMMUTABLE"

  image_scanning_configuration {
    scan_on_push = true
  }
}

# CloudWatch log group for application logs
resource "aws_cloudwatch_log_group" "backend" {
  name              = "/${var.project_name}/${var.environment}/backend"
  retention_in_days = 14
}

# Placeholder SSM parameter for Django secret (populate value outside Terraform state)
resource "aws_ssm_parameter" "django_secret_note" {
  name        = "/${var.project_name}/${var.environment}/README_SECRETS"
  type        = "String"
  value       = "Store DJANGO_SECRET_KEY, MYSQL_PASSWORD, and ADMIN_API_KEY as SecureString parameters."
  description = "Guidance marker for secrets storage"
}

output "frontend_ecr_url" {
  value = aws_ecr_repository.frontend.repository_url
}

output "backend_ecr_url" {
  value = aws_ecr_repository.backend.repository_url
}

output "backend_log_group" {
  value = aws_cloudwatch_log_group.backend.name
}
