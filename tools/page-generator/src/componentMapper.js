const fs = require('fs');
const path = require('path');

function loadComponentMap(projectInfoPath) {
  const projectInfo = JSON.parse(fs.readFileSync(projectInfoPath, 'utf-8'));
  const map = {};

  // Map componentId to component name
  (projectInfo.components || []).forEach(comp => {
    map[comp.nodeId] = {
      name: comp.name,
      fileName: toKebabCase(comp.name),
      exportName: toPascalCase(comp.name)
    };
  });

  return map;
}

function getComponentImport(componentId, componentMap) {
  const comp = componentMap[componentId];
  if (!comp) {
    console.warn(`Component not found for componentId: ${componentId}`);
    return null;
  }

  return {
    importName: comp.exportName,
    importPath: `../components/${comp.fileName}`,
    componentName: comp.name
  };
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

module.exports = {
  loadComponentMap,
  getComponentImport
};

