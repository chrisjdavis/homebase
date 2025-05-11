This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Production Deployment with Docker Compose & Nginx

### Prerequisites
- Docker and Docker Compose installed on the server
- Environment variables set in a .env file (see .env.example or project docs)

### Steps
1. **Copy your project to the production server**
2. **Set up your .env file**
   - Ensure all required environment variables are set (DATABASE_URL, NEXTAUTH_URL, NEXTAUTH_SECRET, etc.)
3. **Build and start the containers**
   ```sh
   docker-compose up -d --build
   ```
4. **Nginx will listen on port 80 and proxy requests to the Next.js app**
   - Static files are served from /public
   - All other requests are proxied to the Next.js server
5. **To view logs:**
   ```sh
   docker-compose logs -f
   ```
6. **To update the app:**
   - Pull new code, then run:
     ```sh
     docker-compose up -d --build
     ```
7. **To stop the app:**
   ```sh
   docker-compose down
   ```

### Notes
- For HTTPS, set up SSL termination (see Nginx docs or use a service like Let's Encrypt)
- For database migrations, run:
  ```sh
  docker-compose exec app npx prisma migrate deploy
  ```
- For troubleshooting, check both app and nginx logs
