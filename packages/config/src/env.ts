import { findPackageJSON } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

function loadEnv() {
  const NODE_ENV = process.env.NODE_ENV ?? "development";
  if (NODE_ENV === "development") {
    const executionFolderURL = pathToFileURL(process.cwd() + path.sep);
    const packageJsonPath = findPackageJSON(".", executionFolderURL);

    if (!packageJsonPath) {
      throw new Error(`package.json not found for ${executionFolderURL}`);
    }

    const packageRoot = path.dirname(packageJsonPath);
    const rootEnvFile = path.resolve(packageRoot, "..", "..", ".env");

    process.loadEnvFile(rootEnvFile);
  }
}

loadEnv();
