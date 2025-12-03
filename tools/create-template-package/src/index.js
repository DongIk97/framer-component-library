const fs = require('fs');
const path = require('path');

const FRAMER_TEMPLATES_DIR = path.join(__dirname, '../../../../framer-templates');
const PACKAGES_DIR = path.join(__dirname, '../../../packages');

function createTemplatePackage(templateNumber) {
  const templateName = `template-${String(templateNumber).padStart(3, '0')}`;
  const sourceDir = path.join(FRAMER_TEMPLATES_DIR, templateName);
  const targetDir = path.join(PACKAGES_DIR, templateName);
  
  if (!fs.existsSync(sourceDir)) {
    console.error(`Template ${templateName} not found in ${FRAMER_TEMPLATES_DIR}`);
    return;
  }

  // Read PROJECT_INFO.json
  const projectInfoPath = path.join(sourceDir, 'PROJECT_INFO.json');
  const projectInfo = JSON.parse(fs.readFileSync(projectInfoPath, 'utf-8'));

  // Create package directory structure
  fs.mkdirSync(targetDir, { recursive: true });
  fs.mkdirSync(path.join(targetDir, 'src'), { recursive: true });
  fs.mkdirSync(path.join(targetDir, 'src', 'components'), { recursive: true });
  fs.mkdirSync(path.join(targetDir, 'src', 'code-components'), { recursive: true });
  fs.mkdirSync(path.join(targetDir, 'src', 'styles'), { recursive: true });
  fs.mkdirSync(path.join(targetDir, 'src', 'pages'), { recursive: true });

  // Copy components
  const componentsSource = path.join(sourceDir, 'components');
  if (fs.existsSync(componentsSource)) {
    copyDirectory(componentsSource, path.join(targetDir, 'src', 'components'));
  }

  // Copy code-components
  const codeComponentsSource = path.join(sourceDir, 'code-components');
  if (fs.existsSync(codeComponentsSource)) {
    copyDirectory(codeComponentsSource, path.join(targetDir, 'src', 'code-components'));
  }

  // Copy styles
  const stylesSource = path.join(sourceDir, 'styles');
  if (fs.existsSync(stylesSource)) {
    copyDirectory(stylesSource, path.join(targetDir, 'src', 'styles'));
  }

  // Copy PROJECT_INFO.json
  fs.copyFileSync(projectInfoPath, path.join(targetDir, 'PROJECT_INFO.json'));

  // Create package.json
  const packageJson = {
    name: `@framer-library/${templateName}`,
    version: "1.0.0",
    description: `Framer template ${templateName} - ${projectInfo.projectName}`,
    main: "./dist/index.js",
    module: "./dist/index.mjs",
    types: "./dist/index.d.ts",
    exports: {
      ".": {
        "import": "./dist/index.mjs",
        "require": "./dist/index.js",
        "types": "./dist/index.d.ts"
      },
      "./styles": "./src/components/styles.css",
      "./pages": "./dist/pages/index.mjs"
    },
    files: [
      "dist",
      "src/components/styles.css",
      "src/components/chunks",
      "src/code-components",
      "src/styles",
      "PROJECT_INFO.json"
    ],
    scripts: {
      "build": "tsup",
      "dev": "tsup --watch",
      "clean": "rm -rf dist"
    },
    dependencies: {
      "unframer": "^3.2.17"
    },
    peerDependencies: {
      "react": "^18.0.0 || ^19.0.0"
    },
    keywords: [
      "framer",
      "react",
      "components",
      "template"
    ],
    license: "MIT"
  };

  fs.writeFileSync(
    path.join(targetDir, 'package.json'),
    JSON.stringify(packageJson, null, 2)
  );

  // Create tsup.config.ts
  const tsupConfig = `import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  external: ['react', 'unframer'],
  outDir: 'dist',
})`;

  fs.writeFileSync(path.join(targetDir, 'tsup.config.ts'), tsupConfig);

  // Create tsconfig.json
  const tsconfig = {
    extends: "../../tsconfig.base.json",
    compilerOptions: {
      outDir: "./dist",
      rootDir: "./src"
    },
    include: ["src/**/*"],
    exclude: ["node_modules", "dist"]
  };

  fs.writeFileSync(
    path.join(targetDir, 'tsconfig.json'),
    JSON.stringify(tsconfig, null, 2)
  );

  // Create src/index.ts
  createIndexFile(targetDir, projectInfo);

  console.log(`✅ Created package for ${templateName}`);
}

function copyDirectory(src, dest) {
  if (!fs.existsSync(src)) return;
  
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    // Skip node_modules, .git, and other unnecessary directories
    if (entry.isDirectory() && (
      entry.name === 'node_modules' ||
      entry.name === '.git' ||
      entry.name === '.next' ||
      entry.name === 'dist' ||
      entry.name === 'build'
    )) {
      continue;
    }

    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDirectory(srcPath, destPath);
    } else {
      // Skip package-lock.json and other lock files
      if (entry.name === 'package-lock.json' || entry.name === 'yarn.lock' || entry.name === 'pnpm-lock.yaml') {
        continue;
      }
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function createIndexFile(targetDir, projectInfo) {
  const components = projectInfo.components || [];
  const codeComponents = projectInfo.codeComponents || [];
  
  let exports = [];
  
  // Export components
  components.forEach(comp => {
    const compName = toPascalCase(comp.name);
    const fileName = toKebabCase(comp.name);
    exports.push(`export { default as ${compName} } from './components/${fileName}'`);
  });

  // Export code components
  codeComponents.forEach(comp => {
    const compName = comp.name.replace(/\.tsx?$/, '');
    exports.push(`export { default as ${compName} } from './code-components/${comp.name}'`);
  });

  // Export styles
  exports.push(`export { default as styles } from './components/styles.css'`);

  const indexContent = `// Auto-generated index file
${exports.join('\n')}

// Re-export all components as default
export * from './components';
`;

  fs.writeFileSync(path.join(targetDir, 'src', 'index.ts'), indexContent);
}

function toPascalCase(str) {
  return str
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join('');
}

function toKebabCase(str) {
  return str
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
}

// Main execution
const templateNumber = process.argv[2];
if (!templateNumber) {
  console.error('Usage: node index.js <template-number>');
  process.exit(1);
}

createTemplatePackage(parseInt(templateNumber));

