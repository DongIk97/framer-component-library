const fs = require('fs');
const path = require('path');
const { generateAllPages } = require('./pageGenerator');

const PACKAGES_DIR = path.join(__dirname, '../../../packages');
const FRAMER_TEMPLATES_DIR = path.join(__dirname, '../../../../framer-templates');

// Get template number from command line or process all
const templateNumber = process.argv[2];

if (templateNumber) {
  // Generate pages for specific template
  const templateName = `template-${String(templateNumber).padStart(3, '0')}`;
  const templateDir = path.join(PACKAGES_DIR, templateName);
  const projectInfoPath = path.join(templateDir, 'PROJECT_INFO.json');

  if (!fs.existsSync(templateDir)) {
    console.error(`Template package not found: ${templateName}`);
    process.exit(1);
  }

  if (!fs.existsSync(projectInfoPath)) {
    console.error(`PROJECT_INFO.json not found: ${projectInfoPath}`);
    process.exit(1);
  }

  generateAllPages(templateDir, projectInfoPath);
} else {
  // Generate pages for all templates
  const templates = fs.readdirSync(PACKAGES_DIR)
    .filter(dir => dir.startsWith('template-'))
    .sort();

  templates.forEach(templateName => {
    const templateDir = path.join(PACKAGES_DIR, templateName);
    const projectInfoPath = path.join(templateDir, 'PROJECT_INFO.json');

    if (fs.existsSync(projectInfoPath)) {
      console.log(`\n📄 Generating pages for ${templateName}...`);
      generateAllPages(templateDir, projectInfoPath);
    }
  });
}

