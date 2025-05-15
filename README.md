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

## Webhook URL Configuration

Webhooks are now configured automatically based on your environment. Add the following to your `.env` file:

```
WEBHOOK_URL_PROD=https://chrisjdavis.org
WEBHOOK_URL_DEV=http://localhost:3000
```

The system will use the correct domain based on `NODE_ENV` and append `/api/webhooks/github` when creating webhooks. Manual input of webhook URLs is no longer required.

## Daily Rollup Scheduler (Docker Cron)

This project uses a dedicated Docker cron container to automatically generate daily rollups for each project at the time set by the project owner.

- The cron container runs the `scripts/dailyRollup.ts` script every minute.
- The script checks all projects and generates rollups for those scheduled at the current UTC time.
- Output and errors are logged to `/app/rollup-cron.log` inside the cron container.

### How it works
- The cron job is defined in the `crontab` file and mounted into the container by Docker Compose.
- The cron container uses the same environment as the main app (via `.env`).
- The service is defined in `docker-compose.yml` as `homebase-cron`.

### Checking logs
To view the output of the rollup jobs:

```bash
docker-compose exec cron tail -f /app/rollup-cron.log
```

### Customizing the schedule
- Edit the `crontab` file to change the schedule or add more jobs.
- The default is every minute: `* * * * * ...`

### Manual run
You can manually trigger the rollup script with:

```bash
docker-compose exec cron /opt/bitnami/node/bin/ts-node /app/scripts/dailyRollup.ts
```
