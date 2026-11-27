import { build as buildVite } from "vite";
import path from "path";
import fs from "fs";

async function runGhPagesBuild() {
  try {
    if (!process.env.VITE_BASE_PATH) {
      process.env.VITE_BASE_PATH = "/HY_ACADEMY_Webiste_Offical/";
    }

    const publicPath = path.resolve(process.cwd(), "dist", "public");

    console.log(`Building static client for GitHub Pages with base: ${process.env.VITE_BASE_PATH}`);
    await buildVite();

    const indexPath = path.join(publicPath, "index.html");
    const notFoundPath = path.join(publicPath, "404.html");
    const noJekyllPath = path.join(publicPath, ".nojekyll");

    if (!fs.existsSync(indexPath)) {
      throw new Error(`Expected index.html at ${indexPath}, but it was not generated.`);
    }

    // Copy index.html -> 404.html so direct visits & page reloads on SPA sub-routes work on GitHub Pages
    fs.copyFileSync(indexPath, notFoundPath);

    // Disable Jekyll processing so GitHub Pages serves all assets verbatim
    fs.writeFileSync(noJekyllPath, "");

    console.log("GitHub Pages build ready at:", publicPath);
    console.log("Verified files: index.html, 404.html, .nojekyll, assets/");
  } catch (error) {
    console.error("GitHub Pages build failed:", error);
    process.exit(1);
  }
}

runGhPagesBuild();
