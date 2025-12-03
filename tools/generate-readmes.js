const fs = require('fs');
const path = require('path');

const packagesDir = path.join(__dirname, '../packages');
const templates = fs.readdirSync(packagesDir)
  .filter(dir => dir.startsWith('template-'))
  .sort();

templates.forEach(templateName => {
  const templateDir = path.join(packagesDir, templateName);
  const projectInfoPath = path.join(templateDir, 'PROJECT_INFO.json');
  const readmePath = path.join(templateDir, 'README.md');
  
  if (fs.existsSync(projectInfoPath)) {
    const projectInfo = JSON.parse(fs.readFileSync(projectInfoPath, 'utf-8'));
    const projectId = projectInfo.projectId;
    const projectName = projectInfo.projectName;
    const packageName = `@framer-library/${templateName}`;
    
    const framerLink = `https://framer.com/m/${projectId}`;
    
    const componentsList = (projectInfo.components || []).map(c => `- ${c.name}`).join('\n');
    const codeComponentsList = projectInfo.codeComponents && projectInfo.codeComponents.length > 0 
      ? `\n## Code Components\n\n${projectInfo.codeComponents.map(c => `- ${c.name}`).join('\n')}`
      : '';
    const pagesList = (projectInfo.pages || []).map(p => `- ${p.name} (${p.path})`).join('\n');
    
    const readmeContent = `# ${packageName}

${projectName}

## Framer Template

원본 Framer 템플릿: [${framerLink}](${framerLink})

## Installation

\`\`\`bash
pnpm add ${packageName}
\`\`\`

## Usage

\`\`\`tsx
import { Header, Footer } from '${packageName}'
import '${packageName}/styles'

// 또는 페이지 컴포넌트 사용
import { HomePage } from '${packageName}/pages'
\`\`\`

## Components

이 패키지는 다음 컴포넌트들을 제공합니다:

${componentsList}
${codeComponentsList}

## Pages

${pagesList}
`;
    
    fs.writeFileSync(readmePath, readmeContent);
    console.log(`✅ Created README for ${templateName}`);
  }
});

console.log(`\n✅ Generated ${templates.length} README files`);

