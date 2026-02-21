# Expense Tracker

A modern, professional expense tracking web application built with Next.js 14, TypeScript, and Tailwind CSS. Track your personal finances with an intuitive interface, visual analytics, and export capabilities.

## Features

- **Add & Manage Expenses**: Create, edit, and delete expenses with validation
- **Smart Filtering**: Filter by date range, category, and search descriptions
- **Visual Analytics**: Interactive charts showing spending patterns and category breakdowns
- **Dashboard Summary**: Overview cards with total spending, monthly totals, and top categories
- **Data Export**: Export expenses to CSV format
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Data Persistence**: Uses localStorage to save your data

## Categories

- Food
- Transportation
- Entertainment
- Shopping
- Bills
- Other

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn package manager

### Installation

1. Clone or download this repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) (or the port shown in terminal) in your browser

### Building for Production

```bash
npm run build
npm start
```

## How to Use

### Adding Expenses
1. Fill out the expense form on the left side of the page
2. Enter amount, select category, add description, and choose date
3. Click "Add Expense" to save

### Managing Expenses
- **View**: All expenses appear in the list on the right side
- **Search**: Use the search box to find specific expenses
- **Filter**: Filter by category and date range
- **Edit**: Click the edit icon on any expense to modify it
- **Delete**: Click the trash icon to remove an expense

### Dashboard & Analytics
- View summary cards showing total and monthly spending
- See your top spending category
- Analyze spending patterns with interactive charts
- View category breakdown with visual progress bars

### Exporting Data
Click the "Export CSV" button in the header to download your expenses as a CSV file.

## Project Structure

```
src/
├── app/                    # Next.js app router pages
├── components/
│   ├── ui/                # Reusable UI components
│   ├── forms/             # Form components
│   ├── charts/            # Chart components
│   └── layout/            # Layout components
├── hooks/                 # Custom React hooks
├── lib/                   # Core types and storage
└── utils/                 # Utility functions
```

## Technologies Used

- **Next.js 14**: React framework with App Router
- **TypeScript**: Type safety and better development experience
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Recharts**: Interactive charts for data visualization
- **Lucide React**: Modern icon library
- **date-fns**: Date manipulation and formatting
- **LocalStorage**: Client-side data persistence

## Development

### Available Scripts

- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm start`: Start production server
- `npm run lint`: Run ESLint for code quality

### Adding New Features

The application is built with modularity in mind:

1. **Types**: Add new interfaces in `src/lib/types.ts`
2. **Storage**: Extend storage functions in `src/lib/storage.ts`
3. **Components**: Create new components in appropriate directories
4. **Utilities**: Add helper functions in `src/utils/`

## License

This project is open source and available under the MIT License.