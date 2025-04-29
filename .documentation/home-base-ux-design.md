## User Interface Directives

### General
- Prioritize a clean, minimal aesthetic that reduces cognitive load.
- Use generous spacing, clear section headers, and intuitive iconography.
- All pages should be responsive and optimized for desktop-first experiences with mobile support in roadmap planning.

### Dashboard
- Display a high-level summary of projects, outstanding invoices, notifications, and recent activity.
- Use visual indicators (badges, charts, or progress bars) to highlight active tasks, unread messages, or unpaid invoices.
- Include quick action buttons for creating a new project, invoice, or task.

### Issue Tracking & Conversations
- Design task views with collapsible details, inline editing, and tagging capabilities.
- Highlight @mentions in messages and comments for quick user recognition.
- Use subtle real-time feedback (toasts, status indicators) for changes or updates.

### Notifications
- Notifications should be accessible from any page via a bell or inbox icon.
- Allow filtering by type (e.g., mentions, status changes, invoices) and marking as read/unread.
- Include the ability to manage notification preferences from the user settings panel.

### Invoicing
- Clearly separate paid vs. unpaid invoices using visual cues like color or icon tags.
- Provide a Stripe integration setup guide in the UI to help users connect their own account.
- Include downloadable invoice PDFs with a consistent layout and branding support.

### GitHub Integration
- Allow users to authorize GitHub access and create/view repos directly from the project detail screen.
- Display commit history as a timeline view, showing messages, authors, and timestamps.
- Link commits to relevant issues where possible.

### EOD Rollups
- Auto-generate summaries drawing from completed issues, messages, and commits.
- Present EOD summaries in a feed-like format with filters by user and project.
- Include options to email rollups to selected stakeholders.

### Accessibility
- Ensure compliance with WCAG 2.1 AA guidelines for color contrast, keyboard navigation, and screen reader support.
- Avoid hidden content that requires hover or mouse-only interaction.

### Visual Design Elements & Color Scheme

- **Dark Mode (Default):**
  - **Background:** Deep, dark shades (e.g., charcoal or navy blue) to reduce eye strain and emphasize the content, creating a focused workspace.
  - **Accent Colors:** A rich green for primary actions (buttons, links, icons) and cool blue for secondary actions and notifications. These colors should be used subtly to highlight important elements without overwhelming the user.
  - **Visual Hierarchy:** Clear visual layers with soft gradients, shadows, and separators to enhance the interface's depth while maintaining a clean and modern design. Important information, such as task status or project updates, should be visually differentiated using the green and blue accent colors.
  
- **Light Mode:**
  - **Background:** A clean, light palette with soft whites or light grays as the primary background colors. This ensures a balanced look while keeping the UI refreshing and easy on the eyes in well-lit environments.
  - **Text and Elements:** Darker text, primarily black or dark gray, to ensure maximum readability. The green and blue accents remain consistent for primary buttons, links, and notifications, providing a cohesive user experience across modes.
  
- **Sidebar & Main Content Contrast:**
  - The sidebar uses a darker tone than the main content area to clearly delineate the navigation from the content. This contrast enhances usability by distinguishing between functional and informational sections.
  - **Icons and Labels:** Modern, simple icons with clear, legible text labels to ensure intuitive navigation and seamless interaction.

### Typography

- **Primary Font:**  
  - A clean, modern sans-serif typeface such as **Inter**, **Roboto**, or **Helvetica Neue**. The typeface should be easily readable, offering excellent legibility even at smaller sizes.
  
- **Font Hierarchy:**
  - **Headings & Buttons:** Use bold weights for headings and interactive elements like buttons and links to draw attention and guide user focus. 
  - **Body Text:** Regular or medium weights are ideal for long-form content, such as project details, task descriptions, and messaging threads. This helps maintain a comfortable reading experience.
  - **Adaptive Sizing:** Ensure that font sizes are responsive, adjusting based on screen size to provide a seamless experience across desktop, tablet, and mobile devices. For instance, larger fonts for headings and smaller but legible fonts for body text.