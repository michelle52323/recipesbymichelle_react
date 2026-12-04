# Project Description

This project is the second‑generation version of my original .NET Razor Pages recipe app. The first version (source available at https://github.com/michelle52323/recipesbymichelle_razor) proved the concept.  A clean, mobile‑friendly recipe manager that lets you store, edit, and view your own recipes - with ingredients, steps, recipe categories, search other's recipes, and distraction‑free cooking.  This release is a full SPA rebuild using React + RESTful APIs for a faster, smoother, more modern experience. All core features were carried forward, and many were redesigned or expanded for better usability, consistency, and long‑term maintainability.  Several new features were added to enhance your experience.

## Live URL

https://www.recipesbymichelle.app/

## Tech Stack

**Front-end**
- React
- TypeScript
- Bootstrap

**Back-end**
- .NET 8 Web API
- C#
- Entity Framework Core
- SQL Server

## Deployment ##

- Front-end: Azure Static Web Apps
- Back-end: Azure Web App Service
- Database: Azure SQL Database

## Original Features (From Razor Build) ##
- Add and edit recipes including ingredients and steps
- View recipes on your phone while cooking
- Search other's recipes
- Favorites list
- Support for Imperial (U.S.) and Metric units
- Theme selector with seven predefined themes, allowing users to customize the appearance of the app
- Print friendly recipe pages

## Features Introduced in the React Rebuild ##
- Recipe font choice — Choose between a clean sans‑serif style or a handwritten aesthetic (Google Caveat) for a more personal, cookbook‑like feel.
- Ingredient auto‑correction — Quantities and units auto‑correct on blur based on the selected measurement system, reducing errors and improving consistency.
- Enhanced steps editor — Supports basic formatting (bold, italic, underline) for clearer, more readable cooking instructions.
- Recipe Import — Import recipes directly from any supported URL, automatically extracting ingredients, instructions, and metadata for a seamless onboarding experience.
- Category Management — Organize your entire recipe collection with flexible multi‑category support, custom sort orders, and intuitive tools for adding, moving, or removing categories.
- Modernized UI — Enjoy a fully upgraded interface featuring improved layout geometry, refined spacing, and a smoother, more accessible user experience across desktop and mobile.

## New Features (Brand‑New Additions) ##
- The dashboard has been fully rebuilt into a real “home base” for the app. It now shows your Cooking Tip of the Day (rotating daily with a 4 AM cutoff), a Favorites Preview for quick access to your top recipes, and a Cooking Profile — a clean bar chart of your top 5 categories, each slice clickable so you can jump straight into that category. It’s fast, readable, and finally feels like a proper landing page.
- Recipe background/paper choice - Choose from panels (sans-serif font only), cards (handwritten font only), notebook paper (both fonts), and colored notebook paper (both fonts) which matches the theme.

## Screenshots ##

- ![Dashboard - Dark Teal](./screenshots/00-Dashboard.png)
*A look at the new dashboard with the daily cooking tip, favorites preview, and your top‑5 cooking profile.*

- ![Recipe Ingredients - Dark Teal](./screenshots/01-Ingredients.png)
*Edit recipe ingredients with a clean, structured interface designed for fast, error‑free entry.*

- ![Recipe Steps - Dark Teal](./screenshots/02-Steps.png)
*Add and organize step‑by‑step instructions using a distraction‑free editing layout.*

- ![View Recipe - Dark Teal](./screenshots/03-View-Recipe.png)
*View recipes in a clear, mobile‑friendly layout optimized for cooking.*

- ![View Recipe using Handwritten Font - Dark Teal](./screenshots/04A-Handwritten-Font.png)
*Recipes can be displayed in either a clean sans‑serif style or a handwritten aesthetic, giving users a more personal, cookbook-like feel.*

- ![View Recipe using Notebook Paper - Dark Teal](./screenshots/04B-Notebook-Paper.png)
*Personalize your recipe display with a variety of backgrounds and paper styles, including traditional notebook paper for a nostalgic, handwritten recipe experience.*

- ![View Recipe using Colored Notebook Paper - Dark Teal](./screenshots/04C-Notebook-Paper-Color.png)
*Enjoy a classic notebook paper design with colors that adapt to your selected theme.*

- ![Search Recipes - Dark Teal](./screenshots/05-Search-Recipes.png)
*Search recipes by keyword and browse results with a simple, responsive grid.*

- ![Category List - Dark Teal](./screenshots/06-Category-List.png)
Browse your recipes in a clean, modern layout. Use the **View By** menu to switch between viewing **Categories** or **All Recipes**, making it easy to see both organized and uncategorized recipes. Adjust the ordering with the **Sort By** menu, choosing between alphabetical or custom sorting to organize your collection exactly the way you prefer.

- ![Category Expanded - Dark Teal](./screenshots/07-Category-Expanded.png)
*Open any category to view all recipes assigned to it. Each category displays its recipes in a simple, readable format, making it easy to explore dishes within a specific group.*

- ![Theme selector - Spring Garden](./screenshots/08-Theme-Selector.png)
*Seven predefined themes allow users to personalize the appearance of the app.*

- ![Dashboard - Winter Grove](./screenshots/09-Dashboard-Winter-Grove.png)
*The dashboard shown in Winter Grove theme — blending the new layout with the seasonal look*