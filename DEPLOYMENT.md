# Deployment Guide for StreamControl Pro

This guide provides multiple deployment options for your Next.js OBS graphics control platform.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Environment Variables](#environment-variables)
3. [Database Setup](#database-setup)
4. [Deployment Options](#deployment-options)
   - [Vercel (Recommended)](#vercel-recommended)
   - [Railway](#railway)
   - [Docker](#docker)
   - [DigitalOcean App Platform](#digitalocean-app-platform)
   - [AWS EC2](#aws-ec2)
5. [Post-Deployment Steps](#post-deployment-steps)
6. [Monitoring and Maintenance](#monitoring-and-maintenance)

## Prerequisites

Before deploying, ensure you have:
- Node.js 18+ installed locally
- A Git repository with your code
- Database file or remote database setup
- Domain name (optional but recommended)

## Environment Variables

Create a `.env.local` file based on `.env.example`:

```bash
cp .env.example .env.local
```

Required environment variables:
```env
# Database
DATABASE_URL="file:./prod.db"

# Application
NODE_ENV="production"
PORT=3000
HOSTNAME="0.0.0.0"

# Next.js
NEXTAUTH_SECRET="generate-a-secure-secret-here"
NEXTAUTH_URL="https://your-domain.com"
```

### Generating NEXTAUTH_SECRET
```bash
openssl rand -base64 32
```

## Database Setup

### Option 1: SQLite (Default)
For production, you'll want to use a persistent database file:

```bash
# Create production database
npx prisma db push

# Generate Prisma client
npx prisma generate
```

### Option 2: PostgreSQL (Recommended for Production)
Update your `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

Then update your DATABASE_URL:
```env
DATABASE_URL="postgresql://username:password@host:port/database"
```

## Deployment Options

### Vercel (Recommended)

Vercel is the easiest way to deploy Next.js applications.

#### Steps:
1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/your-username/your-repo.git
   git push -u origin main
   ```

2. **Deploy to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Sign up and import your GitHub repository
   - Configure environment variables in Vercel dashboard
   - Deploy

3. **Build Settings**
   In your Vercel dashboard:
   - Build Command: `npm run build`
   - Output Directory: `.next`
   - Install Command: `npm install`

4. **Environment Variables in Vercel**
   Add these in Vercel dashboard > Settings > Environment Variables:
   - `DATABASE_URL`
   - `NODE_ENV` = `production`
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL` = `https://your-app.vercel.app`

#### Vercel-specific Configuration
Create `vercel.json`:
```json
{
  "builds": [
    {
      "src": "server.ts",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "server.ts"
    }
  ]
}
```

### Railway

Railway is great for full-stack applications with databases.

#### Steps:
1. **Install Railway CLI**
   ```bash
   npm install -g @railway/cli
   railway login
   ```

2. **Initialize Railway Project**
   ```bash
   railway init
   railway link
   ```

3. **Configure Environment**
   ```bash
   railway variables
   ```
   Add your environment variables.

4. **Deploy**
   ```bash
   railway up
   ```

#### Railway-specific Configuration
Create `railway.toml`:
```toml
[build]
command = "npm run build"

[deploy]
startCommand = "npm start"

[env]
NODE_ENV = "production"
PORT = "3000"
```

### Docker

Docker deployment provides maximum flexibility and portability.

#### Create Dockerfile
```dockerfile
# Use official Node.js runtime as base image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Build Next.js application
RUN npm run build

# Expose port
EXPOSE 3000

# Start the application
CMD ["npm", "start"]
```

#### Create docker-compose.yml
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=file:./prod.db
      - NEXTAUTH_SECRET=your-secret-here
      - NEXTAUTH_URL=http://localhost:3000
    volumes:
      - ./data:/app/data
    restart: unless-stopped

volumes:
  data:
```

#### Build and Run
```bash
# Build the image
docker build -t streamcontrol-pro .

# Run with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f
```

### DigitalOcean App Platform

DigitalOcean offers a simple PaaS solution.

#### Steps:
1. **Push to GitHub** (same as Vercel steps)

2. **Create DigitalOcean App**
   - Go to DigitalOcean App Platform
   - Connect your GitHub repository
   - Configure the app

3. **App Specification**
   ```yaml
   name: streamcontrol-pro
   services:
   - name: web
     source_dir: /
     github:
       repo: your-username/your-repo
       branch: main
     run_command: npm start
     environment_slug: node-js
     instance_count: 1
     instance_size_slug: basic-xxs
     envs:
     - key: NODE_ENV
       value: production
     - key: DATABASE_URL
       value: ${db.DATABASE_URL}
     - key: NEXTAUTH_SECRET
       value: your-secret-here
     - key: NEXTAUTH_URL
       value: ${APP_URL}
   
   databases:
   - name: db
     engine: PG
     size: db-s-dev-database
     version: "13"
   ```

### AWS EC2

For full control over your infrastructure.

#### Steps:
1. **Launch EC2 Instance**
   - Choose Amazon Linux 2 or Ubuntu
   - Configure security groups (ports 22, 80, 443)
   - Attach IAM role with necessary permissions

2. **Install Dependencies**
   ```bash
   # Update system
   sudo yum update -y   # For Amazon Linux
   # sudo apt update && sudo apt upgrade -y  # For Ubuntu
   
   # Install Node.js
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   
   # Install PM2
   sudo npm install -g pm2
   ```

3. **Deploy Application**
   ```bash
   # Clone repository
   git clone https://github.com/your-username/your-repo.git
   cd your-repo
   
   # Install dependencies
   npm install
   
   # Setup environment
   cp .env.example .env.production
   # Edit .env.production with your values
   
   # Build application
   npm run build
   
   # Start with PM2
   pm2 start server.ts --name streamcontrol-pro
   pm2 startup
   pm2 save
   ```

4. **Configure Nginx**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

## Post-Deployment Steps

### 1. Database Migration
```bash
# Run database migrations
npx prisma db push

# Or for production with PostgreSQL
npx prisma migrate deploy
```

### 2. Create Admin User
Create a script to seed the initial admin user:

```javascript
// scripts/seed-admin.js
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('your-secure-password', 12);
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@yourdomain.com' },
    update: {},
    create: {
      email: 'admin@yourdomain.com',
      name: 'Admin User',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });

  await prisma.subscription.create({
    data: {
      userId: admin.id,
      plan: 'ENTERPRISE',
      status: 'ACTIVE',
    },
  });

  console.log('Admin user created:', admin);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

### 3. SSL Certificate (Recommended)
Use Let's Encrypt for free SSL:

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d your-domain.com
```

### 4. Domain Configuration
Update your DNS settings:
- A record: `@` → your server IP
- CNAME record: `www` → `@`

## Monitoring and Maintenance

### Health Checks
Your application includes a health check endpoint at `/api/health`. Use this for monitoring:

```bash
curl https://your-domain.com/api/health
```

### Logging
Set up proper logging:

```javascript
// Add to your server.ts
const morgan = require('morgan');
app.use(morgan('combined'));
```

### Backups
For SQLite, regularly backup your database:

```bash
# Create backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
cp /app/prod.db /backups/prod_$DATE.db
```

### Updates
Regularly update dependencies:

```bash
npm audit
npm update
```

## Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   sudo lsof -i :3000
   sudo kill -9 <PID>
   ```

2. **Database Connection Issues**
   - Check DATABASE_URL
   - Ensure database file permissions
   - Verify Prisma client generation

3. **Build Failures**
   - Clear Next.js cache: `rm -rf .next`
   - Reinstall dependencies: `rm -rf node_modules && npm install`

4. **Authentication Issues**
   - Verify NEXTAUTH_SECRET
   - Check NEXTAUTH_URL matches your domain
   - Clear browser cookies

### Performance Optimization

1. **Enable Caching**
   ```bash
   # Install Redis for caching
   npm install redis
   ```

2. **CDN for Static Assets**
   - Use Cloudflare or AWS CloudFront
   - Configure Next.js static asset optimization

3. **Database Optimization**
   - Add indexes to frequently queried fields
   - Consider connection pooling

## Support

If you encounter issues during deployment:
1. Check the logs for error messages
2. Verify all environment variables are set correctly
3. Ensure your database is accessible
4. Review the deployment platform's documentation

For additional help, refer to:
- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Vercel Deployment Guide](https://vercel.com/docs)
- [Railway Documentation](https://docs.railway.app)