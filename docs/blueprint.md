# **App Name**: J-APIDocs

## Core Features:

- Home Page: Display welcome message and Super Admin/Admin login buttons.
- Super Admin Login: Authenticate super admin via a 6-digit PIN code entered in a Swal2 modal and auto logout when superadmin change pin
- Super Admin Dashboard: Manage admin accounts: list, create, edit, and delete admins. The deletion have to use Super Admin pin to verify identity.
- Create Admin Account: Modal form to create a new admin account with admin name and 6-digit PIN.
- Edit Admin Account: Modal form to edit an existing admin account's name and PIN.
- API Call: Using Axios to call APIs
- Local Storage Implementation: Storing login infomations in Local storage

## Style Guidelines:

- Color scheme: Dark background with orange accents, incorporating light and dark mode with a toggle button at the bottom right.
- Primary color: Deep orange (#FF7043), evoking a sense of energy and highlighting crucial interface components.
- Background color: Very dark gray (#212121) to give a modern feel and provide contrast, desaturated to 20%.
- Accent color: A lighter orange (#FFA726) for interactive elements and key calls to action, contrasting clearly with the primary color.
- Font: 'Inter', a grotesque-style sans-serif font that provides a modern, machined look and ensures readability.
- Consistent layout with a fixed bottom-right position for the light/dark mode toggle.
- Simple, flat icons for admin actions (edit, delete, create) and user roles.
- Subtle transitions for modal appearance and form interactions.