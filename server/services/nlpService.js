const OpenAI = require('openai');

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Two-pass NLP scoring pipeline.
 *
 * Pass 1 - Bi-Encoder: keyword/skill overlap scan (30% weight)
 * Pass 2 - Cross-Encoder: GPT-4o deep semantic scoring (70% weight)
 * Final score = 0.30 * biEncoderScore + 0.70 * crossEncoderScore
 */
async function scoreResume(resumeText, job) {
  const skillsArray =
    Array.isArray(job.requiredSkills) && job.requiredSkills.length > 0
      ? job.requiredSkills
      : typeof job.skills === 'string'
        ? job.skills.split(',').map(s => s.trim()).filter(Boolean)
        : [];

  const prompt = `You are a resume-to-job-description matching model (cross-encoder).
Score how well this resume fits the role. Return ONLY valid JSON, no markdown, no explanation.

JOB
Title: ${job.title}
Required Skills: ${skillsArray.join(', ')}
Experience Level: ${job.experienceLevel || 'Mid-level'}
Description: ${(job.description || '').slice(0, 500)}

RESUME (first 2500 chars)
${resumeText.slice(0, 2500)}

Return exactly this shape:
{"cross_encoder_score":0.0,"skill_match_ratio":0.0,"matched_skills":[],"missing_skills":[],"experience_years":"","summary":"","gaps":""}`;

  const response = await client.chat.completions.create({
    model: 'gpt-4o',
    max_tokens: 800,
    messages: [{ role: 'user', content: prompt }],
  });

  const raw = response.choices[0].message.content || '';
  const parsed = JSON.parse(raw.replace(/```[a-z]*/g, '').replace(/```/g, '').trim());

  // Pass 1: Bi-Encoder (keyword overlap)
  const resumeLower = resumeText.toLowerCase();
  const matchCount = skillsArray.filter(s => resumeLower.includes(s.toLowerCase())).length;
  const biEncoderScore = skillsArray.length > 0 ? matchCount / skillsArray.length : 0.5;

  // Weighted combination
  const raw100 = 0.30 * biEncoderScore + 0.70 * parsed.cross_encoder_score;
  const finalScore = Math.max(0, Math.min(100, Math.round(raw100 * 100)));

  const grade =
    finalScore >= 85 ? 'A' :
    finalScore >= 70 ? 'B' :
    finalScore >= 55 ? 'C' :
    finalScore >= 40 ? 'D' : 'F';

  return {
    score:             finalScore,
    grade,
    biEncoderScore,
    crossEncoderScore: parsed.cross_encoder_score,
    skillMatchRatio:   parsed.skill_match_ratio,
    matchedSkills:     parsed.matched_skills   || [],
    missingSkills:     parsed.missing_skills   || [],
    experienceYears:   parsed.experience_years || '-',
    summary:           parsed.summary          || '',
    gaps:              parsed.gaps             || '',
  };
}

module.exports = { scoreResume };
