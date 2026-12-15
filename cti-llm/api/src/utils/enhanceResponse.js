/**
 * Enhances LLM responses with better formatting and structure
 */
function enhanceResponse(content, technicalLevel = "expert") {
  // Ensure code blocks have proper formatting
  content = content.replace(/```sql\s+([\s\S]*?)```/g, (_, code) => {
    return "```sql\n" + code.trim() + "\n```";
  });
  
  // Ensure Markdown tables are properly formatted
  content = content.replace(/\|\s*\n\s*\|/g, '|\n|'); // Fix broken table rows

  // Format pipe tables properly if they're missing header separators
  content = content.replace(/(\|[^\n]+\|\n)(?!\|[-:]+\|)/g, (match, headerRow) => {
    const columns = headerRow.split('|').filter(Boolean).length;
    if (columns > 0) {
      const separator = '|' + Array(columns).fill('---').join('|') + '|';
      return headerRow + separator + '\n';
    }
    return match;
  });
  
  // Add highlight callouts for important security warnings
  content = content.replace(/(critical|severe|high risk|urgent)(\s+\w+)/gi, 
    "⚠️ $1$2");
    
  // Add structure if missing
  if (!content.includes('##') && !content.includes('**')) {
    const parts = content.split('\n\n');
    if (parts.length > 1) {
      content = parts[0] + "\n\n**Key Points:**\n- " + 
        parts.slice(1).join('\n- ');
    }
  }
  
  // Simplify for non-technical users if needed
  if (technicalLevel === "basic") {
    content = simplifyTechnicalContent(content);
  }
  
  // Ensure tables have proper headers
  content = content.replace(/\|\s*---\s*\|\s*---\s*\|/g, '| Header 1 | Header 2 |\n|---|---|');
  
  // Make important terms bold
  content = content.replace(/(CRITICAL|HIGH|URGENT)(\s+\w+)/gi, '**$1$2**');
  
  return content;
}

function simplifyTechnicalContent(content) {
  // Replace technical terms with simpler versions
  const replacements = {
    "SQL query": "database search",
    "lateral movement": "access between systems",
    "IoCs": "suspicious activity indicators",
    // Add more replacements
  };
  
  Object.entries(replacements).forEach(([technical, simple]) => {
    content = content.replace(new RegExp(technical, 'gi'), simple);
  });
  
  // Remove code blocks and replace with descriptions
  content = content.replace(/```[\s\S]*?```/g, "[Technical command omitted]");
  
  return content;
}

module.exports = enhanceResponse;
