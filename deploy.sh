#!/bin/bash

# Snowflake Demo Deployment Script
# This script builds and deploys the application to AWS

set -e

# Configuration
ENVIRONMENT=${1:-dev}
STACK_NAME="snowflake-demo-${ENVIRONMENT}"
REGION="us-east-1"

echo "🚀 Starting deployment for environment: ${ENVIRONMENT}"
echo "📦 Stack name: ${STACK_NAME}"
echo "🌍 Region: ${REGION}"

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    echo "❌ AWS CLI is not installed. Please install it first."
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install it first."
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build the React app
echo "🔨 Building React application..."
cd client
npm install
npm run build
cd ..

# Create deployment package
echo "📦 Creating deployment package..."
mkdir -p dist
cp -r client/build/* dist/
cp server.js dist/
cp package.json dist/
cp .env dist/

# Deploy CloudFormation stack
echo "☁️  Deploying CloudFormation stack..."
aws cloudformation deploy \
    --template-file cloudformation-template.yaml \
    --stack-name ${STACK_NAME} \
    --parameter-overrides Environment=${ENVIRONMENT} \
    --region ${REGION} \
    --capabilities CAPABILITY_IAM

# Get stack outputs
echo "📋 Getting stack outputs..."
CLOUDFRONT_DOMAIN=$(aws cloudformation describe-stacks \
    --stack-name ${STACK_NAME} \
    --region ${REGION} \
    --query 'Stacks[0].Outputs[?OutputKey==`CloudFrontDomainName`].OutputValue' \
    --output text)

S3_BUCKET=$(aws cloudformation describe-stacks \
    --stack-name ${STACK_NAME} \
    --region ${REGION} \
    --query 'Stacks[0].Outputs[?OutputKey==`StaticAssetsBucketName`].OutputValue' \
    --output text)

echo "✅ Deployment completed!"
echo "🌐 CloudFront URL: https://${CLOUDFRONT_DOMAIN}"
echo "🪣 S3 Bucket: ${S3_BUCKET}"

# Upload static assets to S3
echo "📤 Uploading static assets to S3..."
aws s3 sync dist/ s3://${S3_BUCKET}/ --delete

# Invalidate CloudFront cache
echo "🔄 Invalidating CloudFront cache..."
aws cloudfront create-invalidation \
    --distribution-id $(aws cloudformation describe-stacks \
        --stack-name ${STACK_NAME} \
        --region ${REGION} \
        --query 'Stacks[0].Outputs[?OutputKey==`CloudFrontDistributionId`].OutputValue' \
        --output text) \
    --paths "/*"

echo "🎉 Deployment completed successfully!"
echo "🌐 Your application is available at: https://${CLOUDFRONT_DOMAIN}"
echo ""
echo "📝 Next steps:"
echo "1. Visit the application URL"
echo "2. Click 'Seed Sample Data' to populate with sample data"
echo "3. Explore employee profiles and articles"
echo "4. Test the search functionality"
