# Home Base Product Requirements Document

## Elevator pitch
Home Base is a web application that streamlines project management workflows. Incorporating simple, easy to use issue tracking, conversations with @mentions, a simple, but robust notification system, invoicing through stripe (their own stripe account), github repo history integration, an automated EOD work completed rollup, drawing from all the features of the app, and an intuitive, easy to user dashboard that gives the user a 5000 foot view of their business.

## Who is this App for?
- **Small Teams:** Team looking for a better, faster way to coordinate work to meet deadline and budgets.
- **Freelancers just starting out:** Those who have found themselves without a job, and are taking the leap of faith to work for themselves.

## Functional Requirements

### Integrations
- Stripe, with the ability for the end user to provider their own Stripe details.
- Github, with the ability to create new repos for a project within the app, as well as to pull in commit history and store it in the app.
- Mailgun for sending transactional emails.

### Extensability
- Ability to add more version control providers and payment processors in future versions.

---

## User Stories for *Home Base*

### Project Management & Issue Tracking
- As a **freelancer**, I want to create and manage project tasks with simple issue tracking so that I can keep my workflow organized without being overwhelmed.
- As a **team member**, I want to tag teammates with @mentions in task comments so I can easily loop them into important conversations.

### Communication & Notifications
- As a **user**, I want to receive notifications (email or in-app) when I'm mentioned or assigned to an issue so I don't miss important updates.
- As a **project lead**, I want to see a centralized notification center so I can keep track of all activity across projects.

### Invoicing & Payments
- As a **freelancer**, I want to connect my own Stripe account so I can directly receive client payments through the app.
- As a **team admin**, I want to generate and send invoices from within a project space so that billing is integrated with my workflow.

### End of Day Rollups
- As a **client** or **project manager**, I want to receive an automated summary of what was completed each day so I can track progress without micromanaging.
- As a **freelancer**, I want my daily progress (from tasks, commits, and conversations) to automatically populate an EOD summary so I don’t have to write manual updates.

### Dashboard & Overview
- As a **freelancer or team lead**, I want a clean, high-level dashboard view of all my ongoing projects, invoices, and communications so I can understand the state of my business at a glance.
- As a **client**, I want visibility into project progress (issues completed, commits made, messages sent) from a single, intuitive interface.

### Integrations
- As a **developer**, I want to connect a GitHub repo to a project so commit history is visible to both me and my clients.
- As a **user**, I want to create a new GitHub repo directly from within the app when I start a project so I don’t need to leave Home Base.
- As a **product owner**, I want to be able to add more integrations (e.g., Bitbucket, PayPal) in the future without reworking the core system.

### Email Communication
- As a **user**, I want to receive transactional emails (invoices, invites, task updates) via Mailgun so that I stay informed even when not logged into the app.