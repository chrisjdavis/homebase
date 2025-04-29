# System Design
- Web application designed to streamline project management for small teams and freelancers.
- Facilitates issue tracking, project discussions, invoicing, contract matchmaking, and GitHub repo history integration.
- Provides a dynamic dashboard offering an overview of work progress and key metrics.
- Features automatic end-of-day (EOD) reports summarizing work completed.
- Integrates with external services like Stripe for payment processing and GitHub for version control reporting.

# Architecture pattern
- **Frontend:** Single Page Application (SPA) using React and Next.js for dynamic user interfaces and fast navigation.
- **Backend:** Local Node.js server using Express.js for routing and API management.
- Integration of external services like GitHub and Stripe through APIs for seamless operation.
- Clear separation between client-side (UI) and server-side (API) logic.

# State management
- Local UI state managed with React state/hooks for smooth user experience.
- Global state management handled via Context API or Redux for complex application state (e.g., user session, project details).
- Real-time synchronization with external services (e.g., GitHub commits, Stripe invoicing) via API calls.
- Local caching for performance optimization during frequent state changes.

# Data flow
- **Input:** User inputs project data, including issue tracking, conversation threads, and invoices.
- **Processing:** Data is sent to the backend for storage and processing, with integration to GitHub for commit history and Stripe for invoicing.
- **Output:** Processed data is returned to the frontend for user interaction, including progress reports and dynamic project views.
- **Editing:** Users can interact with the dashboard to edit projects, invoicing, and track work completed.
- **Notification:** System-generated EOD reports summarize the progress of work for the day.
- **Publishing:** No direct publishing to external services, but information is made available via API for use in external systems.

# Technical Stack
- **Frontend:** React, Next.js, Tailwind CSS, Shadcn UI, Lucide Icons, Sonner Toast for notifications.
- **Backend:** Local Node.js server using Express.js for routing and API management.
- **Authentication & Payment:** Local Next Auth for secure user authentication, Stripe for payment processing and invoicing.
- **Integrations:** GitHub API for version control reporting, Mailgun API for transactional emails, Stripe API for invoicing.

# Authentication Process
- User registration and login handled by Local Next Auth, offering email/password authentication and secure session management.
- Stripe account integration allows users to provide their own account details for invoicing.
- GitHub integration for tracking commit history and managing project repos directly within Home Base.
- Role-based access control ensures only authorized users can manage projects, create invoices, or access sensitive project data.

# Route Design
- **/dashboard:** Central hub displaying project metrics, issues, conversations, and work progress.
- **/projects:** List of active projects with status and completion indicators.
- **/project-details:** Detailed view of an individual project, including issue tracking, team discussions, and invoice generation.
- **/invoicing:** Interface to generate, manage, and view invoices tied to projects.
- **/settings:** User preferences, project configuration, and integration options (GitHub, Stripe).
- Additional routes for user authentication and API callback handling.

# API Design
- **Project Endpoints:** CRUD operations for projects (create, read, update, delete).
- **Issue Tracking Endpoint:** Operations for managing project tasks, issues, and milestones.
- **Invoicing Endpoint:** Endpoint to manage and process invoices, integrate with Stripe for payment.
- **GitHub Integration Endpoint:** Pull commit history and project repo information from GitHub.
- **Notification Endpoint:** Trigger notifications or email reports based on user activity or project milestones.
- JSON-based request/response structure with error handling for robust API communication.

# Database Design ERD
- **Users Table:**  
  - User ID, name, email, authentication tokens, role (admin, user).
- **Projects Table:**  
  - Project ID, user ID (foreign key), project name, status, timestamps, associated GitHub repo.
- **Issues Table:**  
  - Issue ID, project ID (foreign key), description, assignee, status (open, in-progress, completed).
- **Invoices Table:**  
  - Invoice ID, user ID (foreign key), project ID (foreign key), amount, status (paid, pending), Stripe payment ID.
- **GitHub Integrations Table:**  
  - Integration ID, user ID (foreign key), GitHub repo URL, integration status.
- **Audit Logs Table (Optional):**  
  - Log ID, user ID, action type, timestamp, description.
