# Hosting on Altervista

Since your project is built with React and Vite and uses Supabase as a backend, Altervista is a great fit. Altervista supports standard static file hosting (which your React app builds into), and Supabase handles all your backend needs externally.

Here is a step-by-step guide to deploying your app to Altervista.

## Step 1: Ensure you have an Altervista account
If you haven't already, register for a free web hosting account at [Altervista](https://en.altervista.org/). 
- Keep note of your username, as your website will be accessible at `yourusername.altervista.org`.

## Step 2: Build the project locally
Altervista needs the **built production version** of your application, not the raw source code.
1. Open your terminal in the project directory.
2. Run the build command:
   ```bash
   npm run build
   ```
3. Vite will package your application and output the final, minified static files into the `dist/` directory inside your project folder.

## Step 3: Deploy the `dist` folder to Altervista
You only need to upload the contents of the `dist/` directory.

### Method A: Using the Altervista File Manager
1. Log in to your Altervista Control Panel.
2. Go to **File Manager** (Gestione File).
3. Open the `dist/` folder on your computer.
4. Drag and drop all the files and folders from inside `dist/` directly into the main directory (root) in the Altervista file manager.

### Method B: Using FTP (e.g., FileZilla)
1. Download an FTP client like [FileZilla](https://filezilla-project.org/).
2. Log in with your Altervista FTP credentials (usually your username and your Altervista password; host is `ftp.yourusername.altervista.org`).
3. On the local site (your computer), navigate to the `dist/` folder.
4. On the remote site (Altervista), open the main directory.
5. Select everything inside `dist/` and upload it to the remote main directory.

## Important Notes

**1. `.htaccess` configuration for React Routing**
I have added a `.htaccess` file inside the `public/` folder. This is a configuration file used by Apache servers (which Altervista runs on). 
When you run `npm run build`, this file will be copied over to `dist/`. This ensures that if you ever add routing to your app (like multiple pages), Altervista will always correctly redirect those pages to `index.html` rather than throwing a "404 Not Found" error.

**2. Hosting on a subfolder?**
If you plan to host your app in a subfolder on your Altervista site (e.g., `yourusername.altervista.org/paws-connect/`), you will need to update the base path in `vite.config.ts` before building:
```typescript
export default defineConfig({
  plugins: [react()],
  base: '/paws-connect/', // <-- Add this line
  // ...
});
```
If you are hosting it on your main homepage (`yourusername.altervista.org`), leave `vite.config.ts` exactly as it is!

**3. Environment Variables (Supabase)**
Your Vite app packages the environment variables at build time. As long as your Supabase API keys were properly set in your `.env` file when you ran `npm run build`, they will be safely baked into your compiled app and will work seamlessly on Altervista.
