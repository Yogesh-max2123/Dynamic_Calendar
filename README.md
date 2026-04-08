# Elegant Interactive Calendar - 

A highly interactive, beautifully designed React calendar component built for the TakeUForward SWE Summer Intern Frontend Engineering Challenge. This project elevates the standard "wall calendar" aesthetic into a fully functional digital dashboard featuring robust event management, dynamic custom theming, and data persistence.

🚀 **[Live Demo (Vercel): ](#)** *https://dynamic-calendar-six.vercel.app/* 

## ✨ Features & Creative Liberties

Going beyond the baseline requirements of date selection and basic notes, I engineered several advanced features to demonstrate strong product sense, UX focus, and state management:

* **Event Management Dashboard (CRUD):** Users can seamlessly Create, Read, Update, and Delete distinct events (Notes, Deadlines, Trips, Birthdays) tied to specific dates, marked visually with emojis directly on the calendar grid.
* **Intelligent Data Persistence:** Engineered with a pure client-side solution using `localStorage` and **Lazy State Initialization** to ensure zero data wipeouts on page refreshes.
* **Dynamic Theme Engine:** A CSS-variable-driven theme switcher allowing users to toggle between 6 curated, highly aesthetic color palettes (Frost, Blush, Mint, Lilac, Amber, Copper), automatically paired with verified high-resolution Unsplash nature imagery.
* **Custom Cover Upload:** Integrated the browser's `FileReader` API to allow users to upload and persist their own custom hero images via Base64 stringification.
* **JSON Data Export:** Built a robust data backup feature utilizing the `Blob` API, allowing users to safely download their entire event history as a `.json` file.
* **Premium UX Details:** * Full Keyboard Navigation (Left/Right arrows for month switching).
  * A "Jump to Today" quick-action button.
  * A dynamic, visual monthly progress bar at the top of the viewport.
  * Fully responsive architecture that gracefully collapses into a stacked mobile layout.

---

## 🛠 Technologies & Technical Choices

This project was built focusing entirely on modern frontend engineering constraints without relying on a backend or database.

* **Core Framework:** React.js bootstrapped with **Vite** for a blazing-fast development experience and optimized production builds.
* **Styling:** **Tailwind CSS**. Allowed for rapid, consistent UI prototyping. The configuration was extended with custom CSS variables to power the application-wide theme switching engine seamlessly.
* **Date Mathematics:** **`date-fns`**. Chosen over native JS `Date` objects to reliably handle complex date intervals, week-start logic, and boundary edge cases without the heavy bundle size of libraries like Moment.js.
* **Icons:** **`lucide-react`** for clean, consistent, and scalable vector assets.

---

## 💻 Running the Project Locally

To evaluate the code and run the application on your local machine, please follow these steps:

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/Yogesh-max2123/Dynamic_Calendar](https://github.com/Yogesh-max2123/Dynamic_Calendar)
2. **Navigate into the project directory:**
  ```bash
    cd calendar
  ```
3. **Install the required dependencies:**
   ```bash
   npm i
   ```
4. **Start the local Vite development server:**
5. **Open your browser and navigate to http://localhost:5173 to interact with the calendar.**

***-Built by Yogesh Dixit***
