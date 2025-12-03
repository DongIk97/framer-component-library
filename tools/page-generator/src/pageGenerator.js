const fs = require('fs');
const path = require('path');
const { parseXML, extractComponents, extractLayoutAttributes } = require('./xmlParser');
const { loadComponentMap, getComponentImport } = require('./componentMapper');

function generatePageComponent(xmlPath, projectInfoPath, outputPath, pageName) {
  const xmlContent = fs.readFileSync(xmlPath, 'utf-8');
  const xmlObj = parseXML(xmlContent);
  const componentMap = loadComponentMap(projectInfoPath);

  if (!xmlObj) {
    console.error(`Failed to parse XML: ${xmlPath}`);
    return;
  }

  const components = extractComponents(xmlObj);
  const imports = new Set();
  const componentElements = [];

  // Generate imports and component elements
  components.forEach(comp => {
    const importInfo = getComponentImport(comp.componentId, componentMap);
    if (importInfo) {
      imports.add(`import ${importInfo.importName} from '${importInfo.importPath}'`);
      
      // Generate component JSX with props
      const propsString = Object.entries(comp.props)
        .map(([key, value]) => {
          if (typeof value === 'string') {
            return `${key}="${value}"`;
          } else if (typeof value === 'boolean') {
            return `${key}={${value}}`;
          } else if (typeof value === 'number') {
            return `${key}={${value}}`;
          } else {
            return `${key}={${JSON.stringify(value)}}`;
          }
        })
        .join(' ');

      componentElements.push(`      <${importInfo.importName}${propsString ? ' ' + propsString : ''} />`);
    }
  });

  // Generate page component
  const pageContent = `'use client'

${Array.from(imports).join('\n')}
import '../components/styles.css'

export default function ${toPascalCase(pageName)}Page() {
  return (
    <div className="framer-page">
${componentElements.join('\n')}
    </div>
  )
}
`;

  fs.writeFileSync(outputPath, pageContent);
  console.log(`✅ Generated page: ${outputPath}`);
}

function generatePagesIndex(pagesDir, pages) {
  const exports = pages.map(page => {
    const pageName = toPascalCase(page.name);
    return `export { default as ${pageName}Page } from './page-${toKebabCase(page.name)}'`;
  });

  const indexContent = `// Auto-generated pages index
${exports.join('\n')}
`;

  fs.writeFileSync(path.join(pagesDir, 'index.ts'), indexContent);
}

function toPascalCase(str) {
  return str
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join('')
    .replace(/[^a-zA-Z0-9]/g, '');
}

function toKebabCase(str) {
  return str
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '');
}

function generateAllPages(templateDir, projectInfoPath) {
  const pagesDir = path.join(templateDir, 'src', 'pages');
  const templateName = path.basename(templateDir);
  const sourcePagesDir = path.join(__dirname, '../../../../framer-templates', templateName, 'pages');
  
  if (!fs.existsSync(sourcePagesDir)) {
    console.log(`No pages directory found: ${sourcePagesDir}`);
    return;
  }

  const projectInfo = JSON.parse(fs.readFileSync(projectInfoPath, 'utf-8'));
  const pages = projectInfo.pages || [];

  fs.mkdirSync(pagesDir, { recursive: true });

  pages.forEach(page => {
    const xmlFileName = `page-${toKebabCase(page.name)}.xml`;
    const xmlPath = path.join(sourcePagesDir, xmlFileName);
    
    if (fs.existsSync(xmlPath)) {
      const outputPath = path.join(pagesDir, `page-${toKebabCase(page.name)}.tsx`);
      generatePageComponent(xmlPath, projectInfoPath, outputPath, page.name);
    } else {
      console.warn(`XML file not found: ${xmlPath}`);
    }
  });

  generatePagesIndex(pagesDir, pages);
}

module.exports = {
  generatePageComponent,
  generateAllPages
};

