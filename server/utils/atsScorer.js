const Groq = require('groq-sdk');

const client = process.env.GROQ_API_KEY ? new Groq({ apiKey: process.env.GROQ_API_KEY }) : null;

/**
 * Basic keyword-overlap fallback scorer, used when GROQ_API_KEY is not configured
 * or when the AI call fails for any reason - keeps the feature usable offline.
 */
const fallbackScore = (resumeText, jobDescription, skillsRequired = []) => {
  const text = (resumeText || '').toLowerCase();
  const skills = skillsRequired.length
    ? skillsRequired
    : (jobDescription || '')
        .toLowerCase()
        .match(/[a-zA-Z+#.]{2,}/g) || [];

  const uniqueSkills = [...new Set(skills.map((s) => s.toLowerCase().trim()).filter(Boolean))];
  const matched = uniqueSkills.filter((s) => text.includes(s));
  const missing = uniqueSkills.filter((s) => !text.includes(s));
  const score = uniqueSkills.length ? Math.round((matched.length / uniqueSkills.length) * 100) : 50;

  return {
    score,
    verdict: score >= 75 ? 'Strong Match' : score >= 50 ? 'Moderate Match' : 'Weak Match',
    matchedSkills: matched.slice(0, 20),
    missingSkills: missing.slice(0, 20),
    strengths: matched.length ? [`Resume mentions ${matched.length} relevant keyword(s)`] : [],
    improvements: missing.length ? [`Consider adding experience related to: ${missing.slice(0, 5).join(', ')}`] : [],
    feedback:
      'AI scoring is unavailable right now (GROQ_API_KEY missing or request failed), so a keyword-matching fallback score was used instead.',
  };
};

/**
 * Uses Groq (LLM) to analyze a resume against a job description and produce
 * an ATS-style compatibility score plus actionable feedback.
 * @param {string} resumeText
 * @param {object} job - { title, description, skillsRequired, requirements }
 * @returns {Promise<object>}
 */
const scoreResumeAgainstJob = async (resumeText, job) => {
  const { title = '', description = '', skillsRequired = [], requirements = [] } = job || {};

  if (!client) {
    return fallbackScore(resumeText, description, skillsRequired);
  }

  const prompt = `You are an expert ATS (Applicant Tracking System) and technical recruiter. 
Compare the RESUME below against the JOB POSTING and return a strict JSON object (no markdown, no code fences) with this exact shape:
{
  "score": <integer 0-100, overall ATS match score>,
  "verdict": <one of "Strong Match", "Moderate Match", "Weak Match">,
  "matchedSkills": [<skills/keywords from the job that appear in the resume>],
  "missingSkills": [<important skills/keywords from the job missing from the resume>],
  "strengths": [<2-4 short bullet strengths of this resume for this specific job>],
  "improvements": [<2-4 short actionable suggestions to improve the resume for this job>],
  "feedback": <a concise 2-3 sentence overall summary>
}

JOB TITLE: ${title}
JOB DESCRIPTION: ${description}
REQUIRED SKILLS: ${skillsRequired.join(', ')}
REQUIREMENTS: ${requirements.join(', ')}

RESUME TEXT:
"""
${(resumeText || '').slice(0, 8000)}
"""

Return ONLY the JSON object described above.`;

  try {
    const completion = await client.chat.completions.create({
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: 'You are a precise ATS resume scoring engine. Always respond with valid JSON only.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    const raw = completion.choices?.[0]?.message?.content || '{}';
    const parsed = JSON.parse(raw);

    return {
      score: Math.max(0, Math.min(100, Number(parsed.score) || 0)),
      verdict: parsed.verdict || 'Moderate Match',
      matchedSkills: Array.isArray(parsed.matchedSkills) ? parsed.matchedSkills : [],
      missingSkills: Array.isArray(parsed.missingSkills) ? parsed.missingSkills : [],
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
      improvements: Array.isArray(parsed.improvements) ? parsed.improvements : [],
      feedback: parsed.feedback || '',
    };
  } catch (error) {
    console.error('Groq ATS scoring failed, using fallback scorer:', error.message);
    return fallbackScore(resumeText, description, skillsRequired);
  }
};

module.exports = { scoreResumeAgainstJob };
