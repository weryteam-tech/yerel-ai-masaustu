process.env.OLLAMA_CUDA_DISABLE = "1"; 
import express from 'express';
import ollama from 'ollama';
import path from 'path';
import fs from 'fs'; 
import { fileURLToPath } from 'url';

const app = express();
const PORT = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());
app.use(express.static(__dirname));

let chatHistory = [];

app.post('/api/chat', async (req, res) => {
    const { mesaj } = req.body; 

    try {
        // 1. Şirket Kurumsal Hafızasını Canlı Oku
        const hafizaYolu = path.resolve(__dirname, 'hafiza.txt');
        let sirketHafizasi = "";
        if (fs.existsSync(hafizaYolu)) {
            sirketHafizasi = fs.readFileSync(hafizaYolu, { encoding: 'utf-8', flag: 'r' }).trim();
        }

        // 2. Canlı Stok Veritabanını (JSON) Canlı Oku
        const stokYolu = path.resolve(__dirname, 'stoklar.json');
        let stokVerisi = "";
        if (fs.existsSync(stokYolu)) {
            stokVerisi = fs.readFileSync(stokYolu, { encoding: 'utf-8', flag: 'r' }).trim();
        }

        // 3. 📄 YENİ ÖZELLİK: Yüklenen Belge/PDF/Görsel Verisini Canlı Oku (Multimodal Simülasyonu)
        const belgeYolu = path.resolve(__dirname, 'belge.txt');
        let yuklenenBelgeVerisi = "Şu an sisteme yüklenmiş aktif bir harici döküman, fatura veya görsel bulunmamaktadır.";
        if (fs.existsSync(belgeYolu)) {
            const icerik = fs.readFileSync(belgeYolu, { encoding: 'utf-8', flag: 'r' }).trim();
            if (icerik) {
                yuklenenBelgeVerisi = icerik;
            }
        }

        // Sistem talimatına yeni döküman hafızasını da entegre ediyoruz kanka
        const sistemTalimati = { 
            role: 'system', 
            content: `Sen bilgisayar mağazamız için çalışan, kurumsal, son derece profesyonel ve zeki bir Türkçe yapay zeka ajanısın. 
            
            Sana mağaza sistemi ve kullanıcılar tarafından sağlanan 3 farklı veri kaynağı sunulmuştur. Sadece bu bilgilere sadık kalacaksın.
            
            [1. MAĞAZA SABİT HAFIZASI (hafiza.txt)]
            ${sirketHafizasi}
            
            [2. SİSTEMDEN GELEN ANLIK CANLI STOK VERİLERİ (stoklar.json)]
            ${stokVerisi}
            
            [3. KULLANICININ SİSTEME YÜKLEDİĞİ SON BELGE / PDF / GÖRSEL İÇERİĞİ (belge.txt)]
            ${yuklenenBelgeVerisi}
            
            Uyman gereken KESİN kurallar:
            1. Tamamen duru, düzgün yazılmış bir Türkçe kullanacaksın. İmla kurallarına uyacaksın.
            2. Eğer kullanıcı 'Sana bir belge/fatura/resim yüklüyorum', 'Yüklediğim dökümanı analiz et' veya 'Faturada ne yazıyor?' gibi sorular sorarsa, doğrudan [3. KULLANICININ SİSTEME YÜKLEDİĞİ SON BELGE] alanındaki verileri okuyarak analiz yapacaksın.
            3. Ürün stok ve fiyat sorgularında [2. ANLIK CANLI STOK VERİLERİ] listesini baz almaya devam edeceksin.
            4. Bilmediğin veri için 'Bu bilgi mağaza yerel sisteminde veya yüklenen dökümanda bulunmamaktadır.' diyeceksin.` 
        };

        // Geçmişi canlı talimatla besle veya güncelle
        if (chatHistory.length === 0) {
            chatHistory.push(sistemTalimati);
        } else {
            chatHistory[0] = sistemTalimati;
        }

        chatHistory.push({ role: 'user', content: mesaj });

        if (chatHistory.length > 13) {
            chatHistory = [chatHistory[0], ...chatHistory.slice(-12)];
        }

        // Ollama ve Qwen iş başında
        const response = await ollama.chat({
            model: 'qwen2.5', 
            messages: chatHistory
        });

        const botCevabi = response.message.content;
        chatHistory.push({ role: 'assistant', content: botCevabi });

        res.json({ 
            cevap: botCevabi,
            reply: botCevabi,
            message: botCevabi
        });

    } catch (error) {
        console.error("Ollama hatası kanka:", error);
        res.status(500).json({ error: "Yapay zeka modeline bağlanılamadı." });
    }
});

app.post('/api/clear', (req, res) => {
    chatHistory = [];
    res.json({ status: "Sohbet geçmişi sıfırlandı." });
});

app.listen(PORT, () => {
    console.log(`\n🚀 Gelişmiş Stok ve Belge Analiz Ajanı Aktif! http://localhost:${PORT}`);
});