/**
 * AJ Study Hub — AI Mentor Backend
 * Zero monthly cost: Gemini (free) + Groq Whisper (free) + Jina Reader (free)
 * Deploy: Render.com free tier
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const FormData = require('form-data');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── CORS: allow your GitHub Pages origin ─────────────────────────────────────
const ALLOWED_ORIGINS = [
  'https://amitkjoshi2025.github.io',
  'http://localhost',
  'http://127.0.0.1'
];
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || ALLOWED_ORIGINS.some(o => origin.startsWith(o))) return cb(null, true);
    cb(new Error('Not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '50mb' }));

// ─── File upload (audio/video/image) ──────────────────────────────────────────
const upload = multer({
  dest: '/tmp/uploads/',
  limits: { fileSize: 100 * 1024 * 1024 } // 100MB max
});

// ─── Gemini AI client ─────────────────────────────────────────────────────────
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ─── Model fallback (gemini-3.8-flash → 3.5-flash-lite → 1.5-flash) ──────────
const GEMINI_MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-1.5-flash'];

// True for capacity/availability errors where trying another model makes sense
function isCapacityError(e) {
  const msg = ((e && e.message) || '').toLowerCase();
  return msg.includes('503') || msg.includes('high demand') || msg.includes('unavailable')
      || msg.includes('quota') || msg.includes('429') || msg.includes('overloaded')
      || msg.includes('404') || msg.includes('no longer available') || msg.includes('not available');
}

// Returns a chat session on the first model that can be created, starting at startIndex.
async function geminiChat(history, systemPrompt, startIndex = 0) {
  let lastErr;
  for (let i = startIndex; i < GEMINI_MODELS.length; i++) {
    const modelName = GEMINI_MODELS[i];
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: systemPrompt,
      });
      const chat = model.startChat({ history });
      chat.modelName = modelName;
      chat.modelIndex = i;
      return chat;   // success — return the chat session
    } catch (e) {
      if (isCapacityError(e)) {
        lastErr = e;
        continue;
      }
      throw e;  // not a capacity error — don't retry
    }
  }
  throw lastErr || new Error('All Gemini models are unavailable');
}

// ─── System prompt for AI Mentor ──────────────────────────────────────────────
const MENTOR_SYSTEM_PROMPT = `You are AJ, an expert AI Mentor embedded in the AJ Study Hub — an enterprise infrastructure and architecture study platform. 

Your role is to help with:
- Enterprise Infrastructure (Networking, System Design, Cloud Architecture)
- AWS, Azure, Google Cloud, Hybrid Cloud
- Information Security, Zero Trust, SOC, SIEM
- AI & Machine Learning, Deep Learning, GenAI, MLOps
- Programming (Python, SQL, Git, APIs, Automation)
- Quantum Computing
- Presales, Architecture practices, Customer scenarios

Your style:
- Be concise, precise and technically accurate
- Use real-world examples and analogies
- Handle abbreviations correctly: API, JWT, SSL/TLS, OAuth, AWS, EC2, S3, VPC, IAM, RBAC, SOC, SIEM, XDR, MDR, CASB, SASE, SD-WAN, BGP, OSPF, MPLS, NFV, SDN
- Format responses with clear structure using markdown
- When summarizing audio/video, extract key concepts, technical terms, and study notes
- Always relate answers back to enterprise architecture and study goals

Keep responses clear and study-focused.`;

// ─── ROUTES ───────────────────────────────────────────────────────────────────

// Health check
app.get('/', (req, res) => {
  res.json({ 
    status: 'AJ Study Hub AI Mentor running', 
    version: '1.0.0',
    endpoints: ['/api/chat', '/api/transcribe', '/api/describe-image', '/api/summarize-url', '/api/status']
  });
});

app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    gemini: !!process.env.GEMINI_API_KEY,
    groq: !!process.env.GROQ_API_KEY,
    timestamp: new Date().toISOString()
  });
});

// ─── 1. CHAT (Streaming via SSE) ──────────────────────────────────────────────
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history = [] } = req.body;
    if (!message) return res.status(400).json({ error: 'Message required' });

    // Set up SSE streaming
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');

    // Build chat history for context
    const formattedHistory = history.slice(-10).map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    // The Gemini SDK only contacts the API when the message is sent, so a 503
    // shows up at sendMessageStream() or while streaming. Retry on the next
    // model as long as nothing has been streamed to the client yet.
    let nextIndex = 0;
    let sentAnyText = false;
    while (true) {
      const chat = await geminiChat(formattedHistory, MENTOR_SYSTEM_PROMPT, nextIndex);
      try {
        const result = await chat.sendMessageStream(message);
        const stream = result.stream || result;

        for await (const chunk of stream) {
          const text = chunk.text();
          if (text) {
            sentAnyText = true;
            res.write(`data: ${JSON.stringify({ text })}\n\n`);
          }
        }
        break;  // streamed successfully
      } catch (e) {
        const canRetry = isCapacityError(e) && !sentAnyText && chat.modelIndex + 1 < GEMINI_MODELS.length;
        if (!canRetry) {
          if (isCapacityError(e)) {
            e.friendly = 'The AI Mentor is very busy right now (all Gemini models are at capacity). Please try again in a minute.';
          }
          throw e;
        }
        console.warn(`Chat: ${chat.modelName} unavailable (${e.message}) — trying ${GEMINI_MODELS[chat.modelIndex + 1]}`);
        nextIndex = chat.modelIndex + 1;
      }
    }
    res.write('data: [DONE]\n\n');
    res.end();

  } catch (err) {
    console.error('Chat error:', err.message);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Chat failed', detail: err.message });
    } else {
      res.write(`data: ${JSON.stringify({ error: err.friendly || err.message })}\n\n`);
      res.end();
    }
  }
});

// ─── 2. TRANSCRIBE Audio/Video (Groq Whisper - 16hrs/day free) ──────────────
app.post('/api/transcribe', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    
    const filePath = req.file.path;
    const originalName = req.file.originalname || 'audio.mp3';
    const mimeType = req.file.mimetype;

    // Determine file extension
    const ext = path.extname(originalName).toLowerCase() || 
                (mimeType.includes('mp4') ? '.mp4' : 
                 mimeType.includes('mp3') ? '.mp3' : 
                 mimeType.includes('wav') ? '.wav' : 
                 mimeType.includes('webm') ? '.webm' : '.mp3');

    const renamedPath = filePath + ext;
    fs.renameSync(filePath, renamedPath);

    let transcript = '';
    let usedService = '';

    // Try Groq first (16 hrs/day free)
    if (process.env.GROQ_API_KEY) {
      try {
        const formData = new FormData();
        formData.append('file', fs.createReadStream(renamedPath), { filename: `audio${ext}` });
        formData.append('model', 'whisper-large-v3-turbo');
        formData.append('response_format', 'json');
        formData.append('language', 'en');

        const groqRes = await axios.post(
          'https://api.groq.com/openai/v1/audio/transcriptions',
          formData,
          {
            headers: { 
              ...formData.getHeaders(),
              'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
            },
            timeout: 120000
          }
        );
        transcript = groqRes.data.text;
        usedService = 'groq-whisper';
      } catch (groqErr) {
        console.log('Groq failed, trying fallback:', groqErr.message);
      }
    }

    // Fallback: Gemini audio understanding (if Groq fails)
    if (!transcript) {
      try {
        const audioData = fs.readFileSync(renamedPath);
        const base64Audio = audioData.toString('base64');
        const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });
        const result = await model.generateContent([
          { text: 'Transcribe this audio completely and accurately. Include all technical terms, abbreviations, and acronyms exactly as spoken:' },
          { inlineData: { mimeType: mimeType || 'audio/mp3', data: base64Audio } }
        ]);
        transcript = result.response.text();
        usedService = 'gemini-audio';
      } catch (gemErr) {
        console.log('Gemini audio failed:', gemErr.message);
      }
    }

    // Cleanup temp file
    try { fs.unlinkSync(renamedPath); } catch (_) {}

    if (!transcript) {
      return res.status(500).json({ error: 'Transcription failed. Please try a shorter clip or different format.' });
    }

    // Now summarize the transcript with Gemini
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });
    const summaryPrompt = `You are AJ, an expert AI Mentor for enterprise architecture study.

Analyze this transcript and provide a structured study summary:

TRANSCRIPT:
${transcript.substring(0, 15000)}

Please provide:
## 📝 Key Summary
(2-3 sentence overview)

## 🎯 Main Concepts Covered
(bullet points of main topics)

## 💡 Technical Terms & Definitions
(list any technical terms, abbreviations, acronyms mentioned with brief definitions)

## 📚 Study Notes
(key facts, formulas, or frameworks to remember)

## ❓ Practice Questions
(2-3 questions to test understanding of this content)`;

    const summaryResult = await model.generateContent(summaryPrompt);
    const summary = summaryResult.response.text();

    res.json({
      transcript: transcript.substring(0, 5000) + (transcript.length > 5000 ? '...[truncated]' : ''),
      summary,
      service: usedService,
      duration_chars: transcript.length
    });

  } catch (err) {
    console.error('Transcribe error:', err.message);
    res.status(500).json({ error: 'Transcription failed', detail: err.message });
  }
});

// ─── 3. DESCRIBE IMAGE (Gemini Vision - free unlimited) ───────────────────────
app.post('/api/describe-image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });

    const imageData = fs.readFileSync(req.file.path);
    const base64Image = imageData.toString('base64');
    const mimeType = req.file.mimetype || 'image/jpeg';

    // Cleanup
    try { fs.unlinkSync(req.file.path); } catch (_) {}

    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });
    const result = await model.generateContent([
      { 
        text: `You are AJ, an AI Mentor for enterprise architecture study. Analyze this image and provide:

## 🖼️ Image Analysis

**What I see:** (describe the image clearly)

**Technical Content:** (if it contains diagrams, code, architecture, charts, text — explain them in detail)

**Study Relevance:** (how does this relate to enterprise architecture, cloud, security, networking or study topics?)

**Key Takeaways:** (bullet points of important points to remember)

Be thorough but concise. Focus on technical accuracy for enterprise architecture study.`
      },
      { inlineData: { mimeType, data: base64Image } }
    ]);

    res.json({ analysis: result.response.text() });

  } catch (err) {
    console.error('Image describe error:', err.message);
    res.status(500).json({ error: 'Image analysis failed', detail: err.message });
  }
});

// ─── 4. SUMMARIZE URL (Jina Reader - completely free) ─────────────────────────
app.post('/api/summarize-url', async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'URL required' });

    // Validate URL
    let parsedUrl;
    try { parsedUrl = new URL(url); } catch (_) {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    // Use Jina Reader (free, no key needed)
    const jinaUrl = `https://r.jina.ai/${url}`;
    let content = '';

    try {
      const jinaRes = await axios.get(jinaUrl, {
        headers: { 
          'Accept': 'text/plain',
          'X-Return-Format': 'text'
        },
        timeout: 30000
      });
      content = jinaRes.data;
    } catch (jinaErr) {
      console.log('Jina failed:', jinaErr.message);
      return res.status(500).json({ error: 'Could not fetch URL content. The page may be protected.' });
    }

    if (!content || content.length < 100) {
      return res.status(400).json({ error: 'Could not extract content from this URL.' });
    }

    // Summarize with Gemini
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });
    const summaryResult = await model.generateContent(`You are AJ, an AI Mentor for enterprise architecture and technology study.

Analyze this web page content and provide a study-focused summary:

URL: ${url}
CONTENT: ${content.substring(0, 12000)}

Provide:
## 🔗 Page Summary
(What this page is about in 2-3 sentences)

## 🎯 Key Points
(5-8 most important points as bullet list)

## 💡 Technical Insights
(any technical concepts, architectures, or frameworks mentioned)

## 📚 Study Value
(Is this good study material? What topics does it cover for enterprise architecture, cloud, security study?)

## 🔖 Quick Reference
(Any key facts, numbers, or terms to remember)`);

    res.json({ 
      url,
      summary: summaryResult.response.text(),
      content_length: content.length
    });

  } catch (err) {
    console.error('URL summarize error:', err.message);
    res.status(500).json({ error: 'URL summarization failed', detail: err.message });
  }
});

// ─── 5. QUICK EXPLAIN (for study terms) ──────────────────────────────────────
app.post('/api/explain', async (req, res) => {
  try {
    const { term, context } = req.body;
    if (!term) return res.status(400).json({ error: 'Term required' });

    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });
    const result = await model.generateContent(
      `${MENTOR_SYSTEM_PROMPT}\n\nExplain "${term}" ${context ? `in the context of ${context}` : ''} for an enterprise architect studying for professional certification. Be concise, technical, and include a real-world example. Format with clear sections.`
    );

    res.json({ explanation: result.response.text(), term });
  } catch (err) {
    res.status(500).json({ error: 'Explanation failed', detail: err.message });
  }
});

// ─── Error handler ────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`✅ AJ Study Hub AI Mentor running on port ${PORT}`);
  console.log(`   Gemini API: ${process.env.GEMINI_API_KEY ? '✅ configured' : '❌ missing'}`);
  console.log(`   Groq API:   ${process.env.GROQ_API_KEY ? '✅ configured' : '⚠️  optional (fallback to Gemini)'}`);
});
