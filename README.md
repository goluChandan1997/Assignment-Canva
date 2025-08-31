# Business Card Editor

A modern, feature-rich business card design tool built with React, TypeScript, and Fabric.js.

## Features

- **Canvas-based editing** with real-time preview
- **Multiple element types**: Text, rectangles, circles, images
- **Advanced properties panel**: Position, size, rotation, opacity, colors
- **Layer management** with visibility controls
- **Undo/Redo functionality** with history management
- **Export options**: PNG, JPEG, PDF with quality settings
- **Keyboard shortcuts**: Ctrl+Z, Ctrl+Y, Delete
- **Professional design system** with dark/light mode support
- **Responsive design** optimized for desktop use

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **UI Components**: shadcn/ui (Radix UI)
- **Styling**: Tailwind CSS
- **Canvas Library**: Fabric.js
- **Export**: jsPDF, html2canvas
- **State Management**: React Query
- **Routing**: React Router DOM

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd business-card-editor
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:8080`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run build:dev` - Build for development
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

## Project Structure

```
src/
├── components/
│   ├── CardEditor.tsx          # Main editor component
│   ├── editor/
│   │   ├── Toolbar.tsx         # Left sidebar tools
│   │   ├── LayerPanel.tsx      # Layer management
│   │   ├── PropertiesPanel.tsx # Element properties
│   │   └── ExportPanel.tsx     # Export functionality
│   └── ui/                     # shadcn/ui components
├── pages/
│   ├── Index.tsx               # Main page
│   └── NotFound.tsx            # 404 page
├── hooks/                      # Custom React hooks
├── lib/                        # Utility functions
└── index.css                   # Global styles
```

## Usage

1. **Add Elements**: Use the toolbar on the left to add text, shapes, or images
2. **Edit Properties**: Select any element and use the properties panel on the right
3. **Manage Layers**: Use the layer panel to organize and control element visibility
4. **Export**: Use the export panel to save your design in various formats

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.
