import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const VALID_PARTNER_IDS = new Set([
  'malaysia',
  'singapore',
  'japan',
  'china',
  'korea',
  'usa',
  'australia',
  'saudi',
  'eu',
  'india',
  'brazil',
]);

function clampInt(val: unknown, min: number, max: number, fallback = 0): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? Math.round(val) : fallback;
  return Math.max(min, Math.min(max, n));
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'karier-politik-indonesia' });
  });

  app.post('/api/diplomacy/discuss', async (req, res) => {
    const body = req.body ?? {};
    const summitName = typeof body.summitName === 'string' ? body.summitName.trim().slice(0, 80) : 'KTT Dunia';
    const topic = typeof body.topic === 'string' ? body.topic.trim().slice(0, 500) : '';
    const year = clampInt(body.year, 1945, 2200, 2026);
    const partnerIds: string[] = Array.isArray(body.partnerIds)
      ? body.partnerIds.filter((id: unknown): id is string => typeof id === 'string' && VALID_PARTNER_IDS.has(id)).slice(0, 8)
      : [];
    const targetLabel = typeof body.targetLabel === 'string' ? body.targetLabel.trim().slice(0, 80) : 'Seluruh negara peserta';

    if (topic.length < 5) {
      res.status(400).json({ error: 'Tuliskan topik atau usulan diplomasi minimal 5 karakter.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Layanan diskusi bebas belum terhubung ke server AI. Pastikan GEMINI_API_KEY sudah aktif di lingkungan server.',
      });
      return;
    }

    try {
      const prompt = [
        `Konteks sidang internasional: ${summitName} tahun ${year}.`,
        `Fokus mitra diplomasi: ${targetLabel}.`,
        `ID negara mitra yang tersedia: malaysia, singapore, japan, china, korea, usa, australia, saudi, eu, india, brazil.`,
        partnerIds.length > 0 ? `ID mitra pilihan pemain: ${partnerIds.join(', ')}.` : 'Pemain membuka forum multilateral.',
        `Usulan/topik bebas dari Presiden RI: "${topic}"`,
        '',
        'Evaluasi usulan ini secara realistis sebagai hasil sidang diplomatik internasional.',
        'Aturan penilaian:',
        '- Bahasa Indonesia yang jelas, ringkas, dan formal diplomatik.',
        '- Jika usulan konstruktif & saling menguntungkan, beri delta positif seimbang.',
        '- Jika usulan terlalu sepihak, agresif, atau merugikan stabilitas, beri tanggapan kritis dan delta kecil atau negatif yang adil.',
        '- Batasi relationDelta antara -6 sampai +12; approvalDelta, popularitasDelta, ecoDelta, jaringanDelta antara -4 sampai +7; integritasDelta antara -4 sampai +5.',
        '- Pilih 2 sampai 6 partnerIds relevan dari daftar ID yang tersedia (atau gunakan ID pilihan pemain jika ada).',
      ].join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction:
          'Anda adalah panel fasilitator sidang diplomasi internasional (KTT G20, ASEAN, PBB, APEC, BRICS, OKI) dalam gim simulasi kenegaraan Indonesia. Balas selalu dalam JSON valid sesuai skema, ringkas, objektif, dan autentik.',
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string', description: 'Judul singkat kesepakatan atau sesi sidang (maks 8 kata).' },
              diplomaticResponse: { type: 'string', description: 'Tanggapan negara mitra dan dinamika sidang (2-3 kalimat).' },
              declarationPoint: { type: 'string', description: 'Poin deklarasi bersama yang dicapai (1 kalimat tegas).' },
              tone: { type: 'string', enum: ['sepakat', 'hati_hati', 'tegang'] },
              partnerIds: {
                type: 'array',
                items: { type: 'string' },
                description: 'ID negara mitra yang paling terdampak dari daftar yang valid.',
              },
              relationDelta: { type: 'integer', description: 'Perubahan hubungan bilateral (-6 sampai 12).' },
              approvalDelta: { type: 'integer', description: 'Perubahan kepuasan publik (-4 sampai 7).' },
              popularitasDelta: { type: 'integer', description: 'Perubahan popularitas (-4 sampai 7).' },
              ecoDelta: { type: 'integer', description: 'Perubahan modal ekonomi (-4 sampai 7).' },
              jaringanDelta: { type: 'integer', description: 'Perubahan jaringan (-4 sampai 7).' },
              integritasDelta: { type: 'integer', description: 'Perubahan integritas (-4 sampai 5).' },
            },
            required: [
              'title',
              'diplomaticResponse',
              'declarationPoint',
              'tone',
              'partnerIds',
              'relationDelta',
              'approvalDelta',
              'popularitasDelta',
              'ecoDelta',
              'jaringanDelta',
              'integritasDelta',
            ],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Respons sidang tidak tersedia. Silakan coba lagi.' });
        return;
      }

      const parsed = JSON.parse(rawText) as Record<string, unknown>;
      const chosenPartners = Array.isArray(parsed.partnerIds)
        ? parsed.partnerIds.filter((id: unknown): id is string => typeof id === 'string' && VALID_PARTNER_IDS.has(id)).slice(0, 8)
        : [];
      const finalPartners = chosenPartners.length > 0 ? chosenPartners : partnerIds.length > 0 ? partnerIds : ['usa', 'china', 'japan'];

      res.json({
        title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim().slice(0, 100) : `Pembahasan ${summitName}`,
        diplomaticResponse:
          typeof parsed.diplomaticResponse === 'string'
            ? parsed.diplomaticResponse.trim().slice(0, 500)
            : 'Para delegasi menanggapi usulan Indonesia secara terbuka dan mencatat poin strategis untuk tindak lanjut.',
        declarationPoint:
          typeof parsed.declarationPoint === 'string'
            ? parsed.declarationPoint.trim().slice(0, 260)
            : 'Membentuk kelompok kerja bersama untuk menindaklanjuti usulan Indonesia.',
        tone: parsed.tone === 'tegang' || parsed.tone === 'hati_hati' ? parsed.tone : 'sepakat',
        partnerIds: finalPartners,
        relationDelta: clampInt(parsed.relationDelta, -6, 12, 6),
        approvalDelta: clampInt(parsed.approvalDelta, -4, 7, 3),
        popularitasDelta: clampInt(parsed.popularitasDelta, -4, 7, 3),
        ecoDelta: clampInt(parsed.ecoDelta, -4, 7, 3),
        jaringanDelta: clampInt(parsed.jaringanDelta, -4, 7, 4),
        integritasDelta: clampInt(parsed.integritasDelta, -4, 5, 1),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menghubungi layanan diskusi diplomasi.';
      res.status(502).json({ error: msg });
    }
  });

  if (process.env.NODE_ENV !== 'production' && process.env.npm_lifecycle_event !== 'start') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    app.use((req, res, next) => {
      const urlPath = (req.url || '').split('?')[0];
      const isMediaAsset = /\.(webp|png|jpe?g|gif|svg|ico|woff2?|ttf|mp3|ogg|wav)$/i.test(urlPath);
      if (!isMediaAsset) {
        const origSetHeader = res.setHeader.bind(res);
        res.setHeader = ((name: string, value: number | string | readonly string[]) => {
          if (name.toLowerCase() === 'cache-control') {
            return origSetHeader(name, 'no-store, no-cache, must-revalidate');
          }
          return origSetHeader(name, value);
        }) as typeof res.setHeader;
        origSetHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      }
      next();
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(
        express.static(distDir, {
          setHeaders: (res, filePath) => {
            if (filePath.endsWith('index.html')) {
              res.setHeader('Cache-Control', 'no-cache');
            }
          },
        }),
      );
      app.get('*', (_req, res) => {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Karier Politik Indonesia server running on http://localhost:${PORT}`);
  });
}

startServer();
