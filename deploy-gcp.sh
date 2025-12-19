#!/bin/bash

# Cyrenza Platform - Google Cloud Deployment Script
# This script deploys the Cyrenza platform to Google Cloud Run with Cloud SQL

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
PROJECT_ID="${GCP_PROJECT_ID:-}"
REGION="${GCP_REGION:-us-central1}"
DB_INSTANCE_NAME="${DB_INSTANCE_NAME:-cyrenza-db}"
DB_NAME="${DB_NAME:-cyrenza}"
DB_USER="${DB_USER:-cyrenza_user}"

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    print_error "gcloud CLI is not installed. Please install it from https://cloud.google.com/sdk/docs/install"
    exit 1
fi

# Check if project ID is set
if [ -z "$PROJECT_ID" ]; then
    print_error "GCP_PROJECT_ID environment variable is not set"
    echo "Usage: GCP_PROJECT_ID=your-project-id ./deploy-gcp.sh"
    exit 1
fi

print_status "Starting deployment to Google Cloud Platform"
print_status "Project ID: $PROJECT_ID"
print_status "Region: $REGION"

# Set the project
print_status "Setting GCP project..."
gcloud config set project "$PROJECT_ID"

# Enable required APIs
print_status "Enabling required Google Cloud APIs..."
gcloud services enable cloudbuild.googleapis.com \
    run.googleapis.com \
    sqladmin.googleapis.com \
    secretmanager.googleapis.com \
    containerregistry.googleapis.com

# Check if Cloud SQL instance exists
print_status "Checking Cloud SQL instance..."
if gcloud sql instances describe "$DB_INSTANCE_NAME" --project="$PROJECT_ID" &> /dev/null; then
    print_warning "Cloud SQL instance '$DB_INSTANCE_NAME' already exists"
else
    print_status "Creating Cloud SQL instance '$DB_INSTANCE_NAME'..."
    gcloud sql instances create "$DB_INSTANCE_NAME" \
        --database-version=POSTGRES_15 \
        --tier=db-f1-micro \
        --region="$REGION" \
        --root-password="$(openssl rand -base64 32)" \
        --backup \
        --backup-start-time=03:00
    
    print_status "Waiting for Cloud SQL instance to be ready..."
    sleep 30
fi

# Create database if it doesn't exist
print_status "Creating database '$DB_NAME'..."
gcloud sql databases create "$DB_NAME" \
    --instance="$DB_INSTANCE_NAME" \
    2>/dev/null || print_warning "Database '$DB_NAME' may already exist"

# Create database user if it doesn't exist
print_status "Creating database user '$DB_USER'..."
DB_PASSWORD="$(openssl rand -base64 32)"
gcloud sql users create "$DB_USER" \
    --instance="$DB_INSTANCE_NAME" \
    --password="$DB_PASSWORD" \
    2>/dev/null || print_warning "Database user '$DB_USER' may already exist"

# Store database password in Secret Manager
print_status "Storing database credentials in Secret Manager..."
echo -n "$DB_PASSWORD" | gcloud secrets create cyrenza-db-password \
    --data-file=- \
    --replication-policy="automatic" \
    2>/dev/null || echo -n "$DB_PASSWORD" | gcloud secrets versions add cyrenza-db-password --data-file=-

# Get Cloud SQL connection name
CONNECTION_NAME=$(gcloud sql instances describe "$DB_INSTANCE_NAME" --format='value(connectionName)')
print_status "Cloud SQL Connection Name: $CONNECTION_NAME"

# Build and deploy using Cloud Build
print_status "Building and deploying applications using Cloud Build..."
gcloud builds submit --config=cloudbuild.yaml \
    --substitutions=_INSTANCE_CONNECTION_NAME="$CONNECTION_NAME"

print_status "Deployment initiated successfully!"
print_status "Monitor the build progress in Cloud Build console"
print_status "https://console.cloud.google.com/cloud-build/builds?project=$PROJECT_ID"

# Get Cloud Run URLs
print_status "Waiting for deployments to complete..."
sleep 10

MARKETING_URL=$(gcloud run services describe cyrenza-marketing --region="$REGION" --format='value(status.url)' 2>/dev/null || echo "Not deployed yet")
WORKSPACE_URL=$(gcloud run services describe cyrenza-workspace --region="$REGION" --format='value(status.url)' 2>/dev/null || echo "Not deployed yet")

echo ""
print_status "═══════════════════════════════════════════════════════"
print_status "Deployment Summary"
print_status "═══════════════════════════════════════════════════════"
echo "Marketing Site: $MARKETING_URL"
echo "Workspace App:  $WORKSPACE_URL"
echo "Database Instance: $DB_INSTANCE_NAME"
echo "Database Name: $DB_NAME"
echo "Database User: $DB_USER"
print_status "═══════════════════════════════════════════════════════"
echo ""
print_status "Database password stored in Secret Manager: cyrenza-db-password"
print_warning "Make sure to configure your environment variables in Cloud Run services"
print_status "Deployment complete! 🚀"
