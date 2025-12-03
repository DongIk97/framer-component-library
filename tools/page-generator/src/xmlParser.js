const { XMLParser } = require('fast-xml-parser');

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  textNodeName: '#text',
  parseAttributeValue: true,
  trimValues: true
});

function parseXML(xmlContent) {
  try {
    const result = parser.parse(xmlContent);
    return result;
  } catch (error) {
    console.error('Error parsing XML:', error);
    return null;
  }
}

function extractComponents(xmlObj, components = []) {
  if (!xmlObj || typeof xmlObj !== 'object') return components;

  // Check if this is a ComponentInstance
  if (xmlObj['@_componentId']) {
    components.push({
      componentId: xmlObj['@_componentId'],
      nodeId: xmlObj['@_nodeId'],
      props: extractProps(xmlObj),
      children: []
    });
  }

  // Recursively process children
  for (const key in xmlObj) {
    if (key === '@_' || key === '#text') continue;
    const value = xmlObj[key];
    
    if (Array.isArray(value)) {
      value.forEach(item => extractComponents(item, components));
    } else if (typeof value === 'object') {
      extractComponents(value, components);
    }
  }

  return components;
}

function extractProps(xmlObj) {
  const props = {};
  for (const key in xmlObj) {
    if (key.startsWith('@_')) {
      const propName = key.substring(2);
      if (propName !== 'nodeId' && propName !== 'componentId') {
        props[propName] = xmlObj[key];
      }
    }
  }
  return props;
}

function extractLayoutAttributes(xmlObj) {
  const layout = {};
  const layoutKeys = [
    'layout', 'stackDirection', 'stackDistribution', 'stackAlignment',
    'gap', 'padding', 'width', 'height', 'backgroundColor', 'borderRadius'
  ];

  for (const key of layoutKeys) {
    if (xmlObj[`@_${key}`]) {
      layout[key] = xmlObj[`@_${key}`];
    }
  }

  return layout;
}

module.exports = {
  parseXML,
  extractComponents,
  extractLayoutAttributes
};

