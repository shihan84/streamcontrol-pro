# Deployment Checklist

## Pre-Deployment Checklist

### 1. Code Quality
- [ ] Run `npm run lint` - no errors or warnings
- [ ] Run `npm run type-check` - no TypeScript errors
- [ ] Test all major features locally
- [ ] Check console for any errors or warnings

### 2. Environment Configuration
- [ ] Create `.env.local` from `.env.example`
- [ ] Set `NODE_ENV=production`
- [ ] Generate and set `NEXTAUTH_SECRET`
- [ ] Set `NEXTAUTH_URL` to your production domain
- [ ] Configure `DATABASE_URL` for production database
- [ ] Verify all required environment variables are set

### 3. Database Setup
- [ ] Choose database (SQLite for simple, PostgreSQL for production)
- [ ] Run `npx prisma generate`
- [ ] Run `npx prisma db push` or `npx prisma migrate deploy`
- [ ] Run `npm run db:seed` to create initial admin user
- [ ] Test database connection

### 4. Build Process
- [ ] Run `npm run build` - no errors
- [ ] Check build output size
- [ ] Verify all assets are optimized

## Platform-Specific Checklists

### Vercel Deployment
- [ ] Push code to GitHub repository
- [ ] Connect repository to Vercel
- [ ] Set environment variables in Vercel dashboard
- [ ] Configure build settings:
  - Build Command: `npm run build`
  - Output Directory: `.next`
  - Install Command: `npm install`
- [ ] Deploy and test

### Railway Deployment
- [ ] Install Railway CLI: `npm install -g @railway/cli`
- [ ] Login: `railway login`
- [ ] Initialize project: `railway init`
- [ ] Set environment variables: `railway variables`
- [ ] Deploy: `railway up`
- [ ] Test deployed application

### Docker Deployment
- [ ] Build Docker image: `docker build -t streamcontrol-pro .`
- [ ] Test locally: `docker run -p 3000:3000 streamcontrol-pro`
- [ ] Tag for registry: `docker tag streamcontrol-pro your-registry/streamcontrol-pro:latest`
- [ ] Push to registry: `docker push your-registry/streamcontrol-pro:latest`
- [ ] Deploy to container service
- [ ] Test deployed application

### AWS EC2 Deployment
- [ ] Launch EC2 instance (Amazon Linux 2 or Ubuntu)
- [ ] Configure security groups (ports 22, 80, 443)
- [ ] Install Node.js, PM2, Nginx
- [ ] Clone repository and install dependencies
- [ ] Build application: `npm run build`
- [ ] Set up environment variables
- [ ] Start with PM2: `pm2 start server.ts --name streamcontrol-pro`
- [ ] Configure Nginx reverse proxy
- [ ] Set up SSL with Let's Encrypt
- [ ] Test deployed application

## Post-Deployment Checklist

### 1. Basic Functionality
- [ ] Application loads at the domain
- [ ] All pages load without errors
- [ ] Authentication works (login/logout)
- [ ] Database operations work
- [ ] Static assets load correctly

### 2. Performance
- [ ] Page load times are acceptable
- [ ] No console errors in production
- [ ] Images and assets are optimized
- [ ] API responses are fast

### 3. Security
- [ ] HTTPS is working
- [ ] Security headers are set
- [ ] Environment variables are not exposed
- [ ] Database is not publicly accessible
- [ ] Admin panel is secure

### 4. Monitoring
- [ ] Set up logging
- [ ] Configure health checks
- [ ] Set up error tracking
- [ ] Monitor resource usage
- [ ] Set up alerts for critical issues

### 5. Backup and Recovery
- [ ] Database backup strategy in place
- [ ] File backups configured
- [ ] Recovery process documented
- [ ] Backup restoration tested

## Testing Checklist

### User Flow Testing
- [ ] New user registration
- [ ] User login/logout
- [ ] Password reset (if implemented)
- [ ] Dashboard access
- [ ] Create/edit/delete graphics
- [ ] Streaming session management
- [ ] OBS connection
- [ ] Admin panel access and functionality

### Edge Case Testing
- [ ] Invalid login attempts
- [ ] Database connection errors
- [ ] File upload limits
- [ ] Concurrent user access
- [ ] Mobile responsiveness
- [ ] Different browsers

## Production Monitoring

### Health Checks
- [ ] `/api/health` endpoint returns 200
- [ ] Database connectivity check
- [ ] Memory usage monitoring
- [ ] CPU usage monitoring
- [ ] Disk space monitoring

### Logging
- [ ] Application logs are collected
- [ ] Error logs are monitored
- [ ] Access logs are analyzed
- [ ] Performance metrics are tracked

## Maintenance Checklist

### Regular Updates
- [ ] Security updates applied
- [ ] Dependencies updated regularly
- [ ] Database backups performed
- [ ] SSL certificates renewed
- [ ] System patches applied

### Scaling Considerations
- [ ] Load testing performed
- [ ] Database indexing optimized
- [ ] Caching strategy implemented
- [ ] CDN configured for static assets
- [ ] Database connection pooling

## Emergency Procedures

### Rollback Plan
- [ ] Previous version backup available
- [ ] Database backup before deployment
- [ ] Rollback procedure documented
- [ ] Rollback tested

### Incident Response
- [ ] Contact information documented
- [ ] Incident response plan in place
- [ ] Communication channels established
- [ ] Recovery procedures tested

## Notes

- Always test in a staging environment before production
- Keep documentation updated with each deployment
- Monitor application performance after each deployment
- Have a backup plan for critical failures
- Regular security audits recommended