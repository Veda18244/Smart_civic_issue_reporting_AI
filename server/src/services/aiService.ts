import { openai, isMockAI } from '../config/openai';
import { Severity } from '@prisma/client';

interface AIAnalysisResult {
  category: string;
  severity: Severity;
  suggestedTitle: string;
  rationale: string;
  suggestedDepartment: string;
}

export async function analyzeIssue(
  description: string,
  imageUrl?: string
): Promise<AIAnalysisResult> {
  // If running in development with mock mode, use keyword rules
  if (isMockAI || !openai) {
    console.log('Running AI classification in Mock Mode...');
    
    const descLower = description.toLowerCase();
    let category = 'Roads & Infrastructure';
    let severity: Severity = Severity.MEDIUM;
    let suggestedTitle = 'Civic Infrastructure Concern';
    let rationale = 'Identified via keyword parsing because OpenAI is in development mock mode.';

    const getDepartment = (cat: string) => {
      switch (cat) {
        case 'Roads & Infrastructure': return 'BBMP Public Works Department';
        case 'Water & Sewage': return 'Bangalore Water Supply and Sewerage Board (BWSSB)';
        case 'Electricity & Lighting': return 'BESCOM Electricity Board';
        case 'Garbage & Sanitation': return 'BBMP Solid Waste Management';
        case 'Traffic & Transport': return 'Bangalore Traffic Police';
        case 'Public Health': return 'BBMP Public Health & Welfare';
        default: return 'Municipal General Ward Office';
      }
    };

    if (descLower.includes('water') || descLower.includes('sewage') || descLower.includes('drain') || descLower.includes('leak')) {
      category = 'Water & Sewage';
      severity = Severity.HIGH;
      suggestedTitle = 'Water Supply or Drainage Issue';
    } else if (descLower.includes('light') || descLower.includes('bulb') || descLower.includes('electricity') || descLower.includes('wire')) {
      category = 'Electricity & Lighting';
      severity = Severity.MEDIUM;
      suggestedTitle = 'Street Light or Power Hazard';
    } else if (descLower.includes('garbage') || descLower.includes('waste') || descLower.includes('trash') || descLower.includes('clean')) {
      category = 'Garbage & Sanitation';
      severity = Severity.LOW;
      suggestedTitle = 'Garbage Accumulation Alert';
      if (descLower.includes('stink') || descLower.includes('overflow')) {
        severity = Severity.HIGH;
      }
    } else if (descLower.includes('accident') || descLower.includes('crash') || descLower.includes('danger') || descLower.includes('collapse')) {
      severity = Severity.CRITICAL;
      suggestedTitle = 'Critical Infrastructure Danger';
    } else if (descLower.includes('pot') || descLower.includes('road') || descLower.includes('asphalt')) {
      category = 'Roads & Infrastructure';
      severity = descLower.includes('deep') ? Severity.HIGH : Severity.MEDIUM;
      suggestedTitle = 'Road Damage / Pothole';
    }

    return { 
      category, 
      severity, 
      suggestedTitle, 
      rationale, 
      suggestedDepartment: getDepartment(category) 
    };
  }

  // Real OpenAI GPT-4o mini analysis
  try {
    const messages: any[] = [
      {
        role: 'system',
        content: `You are an expert AI municipal inspector. Analyze the citizen's civic complaint.
Determine:
1. Category. Choose from: ["Roads & Infrastructure", "Water & Sewage", "Electricity & Lighting", "Garbage & Sanitation", "Public Health", "Traffic & Transport"].
2. Severity. Choose from: ["LOW", "MEDIUM", "HIGH", "CRITICAL"].
3. Suggested Title: A concise, descriptive, citizen-friendly title.
4. Rationale: A 1-2 sentence explanation of your decision.
5. Suggested Department: Identify the municipal body responsible.

You must respond in a strict JSON format with keys: "category", "severity", "suggestedTitle", "rationale", "suggestedDepartment".`,
      },
      {
        role: 'user',
        content: imageUrl
          ? [
              { type: 'text', text: `Description: ${description}` },
              { type: 'image_url', image_url: { url: imageUrl } },
            ]
          : `Description: ${description}`,
      },
    ];

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages,
      response_format: { type: 'json_object' },
      max_tokens: 300,
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error('Empty response from OpenAI');
    }

    const result = JSON.parse(content) as AIAnalysisResult;
    
    // Ensure severity is normalized to Prisma enum values
    const allowedSeverities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
    let finalSeverity: Severity = Severity.MEDIUM;
    if (result.severity && allowedSeverities.includes(result.severity.toUpperCase())) {
      finalSeverity = result.severity.toUpperCase() as Severity;
    }

    return {
      category: result.category || 'Roads & Infrastructure',
      severity: finalSeverity,
      suggestedTitle: result.suggestedTitle || 'Civic Issue Report',
      rationale: result.rationale || 'Processed successfully by AI inspector.',
      suggestedDepartment: result.suggestedDepartment || 'BBMP Public Works Department'
    };
  } catch (error) {
    console.error('Error with OpenAI classification request:', error);
    // Graceful fallback to default values on error
    return {
      category: 'Roads & Infrastructure',
      severity: Severity.MEDIUM,
      suggestedTitle: 'Civic Issue Report',
      rationale: 'Failed to process with AI. Default values assigned.',
      suggestedDepartment: 'BBMP Public Works Department'
    };
  }
}
