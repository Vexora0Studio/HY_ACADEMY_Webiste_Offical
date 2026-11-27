import { build } from "esbuild";
import { build as buildVite } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runBuild() {
  try {
    const distPath = path.resolve(process.cwd(), "dist");
    const publicPath = path.resolve(distPath, "public");

    if (!fs.existsSync(distPath)) {
      console.log(`Creating dist directory at: ${distPath}`);
      fs.mkdirSync(distPath, { recursive: true });
    }

    // 1. Build the client using Vite
    console.log("Building client...");
    await buildVite();

    const indexPath = path.join(publicPath, "index.html");
    if (fs.existsSync(indexPath)) {
      fs.copyFileSync(indexPath, path.join(publicPath, "404.html"));
      fs.writeFileSync(path.join(publicPath, ".nojekyll"), "");
    }

    // 2. Build the server using esbuild
    console.log("Building server...");
    await build({
      entryPoints: [path.resolve(__dirname, "../server/index.ts")],
      bundle: true,
      platform: "node",
      format: "esm",
      outfile: path.resolve(distPath, "index.js"),
      alias: {
        "@shared": path.resolve(__dirname, "../shared"),
      },
      plugins: [
        {
          name: 'make-all-packages-external',
          setup(build) {
            // Exclude ./vite dynamic import so dev dependencies are not loaded/evaluated in production
            build.onResolve({ filter: /^\.\/vite$/ }, args => {
              return { path: args.path, external: true };
            });
            // Filter to exclude node_modules from bundling, but include @shared and local files
            let filter = /^[^./]/ 
            build.onResolve({ filter }, args => {
              if (args.path.startsWith("@shared")) {
                return null; // Let esbuild handle it
              }
              return { path: args.path, external: true };
            })
          },
        },
      ],
      loader: {
        ".ts": "ts",
      },
    });

    console.log("Build completed successfully!");
  } catch (error) {
    console.error("Build failed:", error);
    process.exit(1);
  }
}

runBuild();
