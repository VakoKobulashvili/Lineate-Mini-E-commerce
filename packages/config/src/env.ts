import { existsSync } from "node:fs";
import { findPackageJSON } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

function loadEnv() {
  const NODE_ENV = process.env.NODE_ENV ?? "development";
  // Tests also read the repo root .env for DATABASE_URL.
  if (NODE_ENV === "development" || NODE_ENV === "test") {
    const executionFolderURL = pathToFileURL(process.cwd() + path.sep);
    const packageJsonPath = findPackageJSON(".", executionFolderURL);

    if (!packageJsonPath) {
      throw new Error(`package.json not found for ${executionFolderURL}`);
    }

    const packageRoot = path.dirname(packageJsonPath);
    const rootEnvFile = path.resolve(packageRoot, "..", "..", ".env");

    // Docker injects env vars, so a missing .env file is fine.
    if (existsSync(rootEnvFile)) {
      process.loadEnvFile(rootEnvFile);
    }
  }
}

loadEnv();
