import express from 'express';
import ollama from 'ollama';
import path from 'path';
import fs from 'fs'; // Dosya okumak için ekledik kanka
import { fileURLToPath } from 'url';

const app = express();
const PORT = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());
app.use(express.static(__dirname));

// Yapay zeka ile konuşma köprüsü (API endpoint)
app.post('/api/chat', async (req, res) => {
    const { mesaj } = req.body;

    try {
        // Hafıza dosyasının yolunu belirliyoruz
        const hafizaYolu = path.join(__dirname, 'hafiza.txt');
        let sirketHafizasi = "";

        // Eğer dosya varsa içini okuyoruz ve hafıza olarak kullanacağız
        if (fs.existsSync(hafizaYolu)) {
            sirketHafizasi = fs.readFileSync(hafizaYolu, 'utf-8');
        }

        const response = await ollama.chat({
            model: 'qwen2.5',
            messages: [
                { 
                    role: 'system', 
                    content: `Sen şirket yöneticileri için çalışan, kurumsal, son derece profesyonel ve zeki bir Türkçe yapay zeka ajanısın. 
                    
                    Aşağıda sana şirketimizle ilgili güncel ve kesin bilgiler (Şirket Hafızası) verilmiştir. Kullanıcının şirketle ilgili sorduğu tüm sorularda SADECE bu bilgilere sadık kalacaksın. Bu bilgiler dışına çıkıp kafandan veri veya istatistik uydurmayacaksın (Halüsinasyon görmeyeceksin).
                    
                    [ŞİRKET HAFIZASI]
                    ${sirketHafizasi}
                    
                    Uyman gereken KESİN kurallar:
                    1. Kesinlikle tamamen duru, düzgün yazılmış bir Türkçe kullanacaksın. İngilizce kelimeler araya sıkıştırmayacaksın.
                    2. İmla ve yazım kurallarına kusursuz şekilde uyacaksın.
                    3. Eğer sorulan soru yukarıdaki şirket hafızasında yoksa ve bilmediğin bir şeyse, dürüstçe 'Bu bilgi şirket yerel hafızasında bulunmamaktadır.' diyeceksin.` 
                },
                { role: 'user', content: mesaj }
            ]
        });

        res.json({ cevap: response.message.content });
    } catch (error) {
        console.error("Ollama hatası kanka:", error);
        res.status(500).json({ error: "Yapay zeka modeline bağlanılamadı, Ollama açık mı?" });
    }
});

app.listen(PORT, () => {
    console.log(`\n🚀 Hafıza Destekli Şirket Yapay Zeka Ajanı Başlatıldı!`);
    console.log(`💻 Masaüstü uygulamasını çalıştırmak için hazırdır.`);
    console.log(`🔒 İNTERNET GEREKMEZ - Şirket verileri güvende.\n`);
});