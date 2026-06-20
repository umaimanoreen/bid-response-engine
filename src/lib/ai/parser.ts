import { ExtractedMetadata } from '../types';

export function parseDocument(text: string): ExtractedMetadata {
  const lines = text.split('\n');
  
  let title = 'Enterprise AI Solution Integration';
  let issuer = 'National IT Board (NITB)';
  let deadline = '2026-09-15';
  let budget_min = 'PKR 10M';
  let budget_max = 'PKR 50M';
  let sector = 'IT Services';
  let customer_type = 'Federal Govt';
  
  // Try to find Title
  const titleMatch = text.match(/(?:PROJECT TITLE|TITLE|PROJECT|SUBJECT):\s*([^\r\n]+)/i);
  if (titleMatch && titleMatch[1]) {
    title = titleMatch[1].trim();
  }

  // Try to find Issuer
  const issuerMatch = text.match(/(?:ISSUED BY|AUTHORITY|ORGANIZATION|CLIENT):\s*([^\r\n]+)/i);
  if (issuerMatch && issuerMatch[1]) {
    issuer = issuerMatch[1].trim();
  }

  // Try to find Deadline
  const deadlineMatch = text.match(/(?:SUBMISSION DEADLINE|DEADLINE|DUE DATE):\s*([A-Z0-9,\-\/\s]+)/i);
  if (deadlineMatch && deadlineMatch[1]) {
    const rawDate = deadlineMatch[1].trim();
    // Try to parse or format the date nicely
    const parsedDate = tryParseDate(rawDate);
    if (parsedDate) {
      deadline = parsedDate;
    }
  }

  // Try to find Budget
  const budgetMatch = text.match(/(?:ESTIMATED BUDGET|BUDGET|VALUE|COST):\s*([^\r\n]+)/i);
  if (budgetMatch && budgetMatch[1]) {
    const rawBudget = budgetMatch[1].trim();
    budget_min = rawBudget;
    budget_max = rawBudget;
  }

  // Determine Sector based on content
  if (text.match(/road|bridge|building|construction|fwo|nlc|infrastructure|civil/i)) {
    sector = 'Construction';
  } else if (text.match(/power|solar|grid|electricity|energy|coal|wapda/i)) {
    sector = 'Energy';
  } else if (text.match(/hospital|medical|clinical|health|pims|doctor|medicine/i)) {
    sector = 'Healthcare';
  } else if (text.match(/university|hec|school|education|lms|learning/i)) {
    sector = 'Education';
  } else if (text.match(/telecom|network|sim|jazz|ufone|telenor|telephony/i)) {
    sector = 'Telecom';
  } else if (text.match(/bank|sbp|banking|finance|accounting|audit|tax/i)) {
    sector = 'Finance';
  } else if (text.match(/logistics|freight|shipping|transport|port|fleet/i)) {
    sector = 'Logistics';
  } else {
    sector = 'IT Services'; // Default
  }

  // Determine Customer Type
  if (text.match(/federal|sbp|nitb|fbr|fwo|nlc|hec|national/i)) {
    customer_type = 'Federal Govt';
  } else if (text.match(/provincial|punjab|sindh|kpk|balochistan|cda/i)) {
    customer_type = 'Provincial Govt';
  } else if (text.match(/international|unhcr|world bank|imf|embassy/i)) {
    customer_type = 'International';
  } else {
    customer_type = 'Private Sector';
  }

  // Approximate pages (word count / 300, min 1)
  const wordCount = text.split(/\s+/).length;
  const pages = Math.max(1, Math.ceil(wordCount / 300));

  return {
    title,
    issuer,
    deadline,
    budget_min,
    budget_max,
    pages,
    sector,
    customer_type
  };
}

function tryParseDate(dateStr: string): string | null {
  // e.g. "AUGUST 15, 2026" or "2026-09-30"
  try {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      return d.toISOString().split('T')[0];
    }
  } catch (e) {}
  
  // Regex fallbacks
  const matchIso = dateStr.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (matchIso) {
    return `${matchIso[1]}-${matchIso[2].padStart(2, '0')}-${matchIso[3].padStart(2, '0')}`;
  }
  
  return null;
}
