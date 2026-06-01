import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import nodemailer from 'nodemailer';
import { z } from 'zod'; // Veri doğrulama için

// 1. GÜVENLİK: Şema Doğrulama (Validation Schema)
// Gelen verinin formatını burada zorunlu kılıyoruz.
const contactSchema = z.object({
  name: z.string().min(3, "İsim en az 2 karakter olmalıdır.").max(100),
  email: z.string().email("Geçerli bir e-posta adresi giriniz."),
  subject: z.string().min(5, "Konu çok kısa.").max(200),
  message: z.string().min(10, "Mesaj en az 10 karakter olmalıdır.").max(5000), // Çok uzun mesajları engeller
});

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // 2. GÜVENLİK: Veriyi Doğrula
    // Eğer kötü niyetli biri Postman ile saçma veri atarsa burada patlar ve işlem durur.
    const validation = contactSchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: 'Geçersiz veri girişi.', errors: validation.error.format() },
        { status: 400 }
      );
    }

    const { name, email, subject, message } = validation.data;

    // 3. ADIM: Veritabanına Kaydet (En Kritik Adım)
    // Prisma, SQL Injection'a karşı korumalıdır. Ekstra bir şey yapmana gerek yok.
    await prisma.contactMessage.create({
      data: { name, email, subject, message },
    });

    // 4. ADIM: Mail Gönderimi (Hata Tolere Edilebilir)
    // Burayı ayrı bir try-catch içine alıyoruz. Mail gitmezse bile kullanıcıya "Başarılı" döneceğiz.
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      // Mail işlemini bekleyelim ama patlarsa ana akışı bozmasın
      await Promise.all([
        // Sana gelen bildirim
        transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: process.env.EMAIL_USER,
          subject: `🔔 Yeni Mesaj: ${subject}`,
          html: `
            <h3>Portfolyondan Yeni Mesaj Var!</h3>
            <p><strong>Kimden:</strong> ${name} (<a href="mailto:${email}">${email}</a>)</p>
            <p><strong>Mesaj:</strong></p>
            <blockquote style="background:#f4f4f5; padding:10px; border-left:4px solid #9333ea;">${message}</blockquote>
          `,
        }),
        // Kullanıcıya giden otomatik yanıt
        transporter.sendMail({
          from: `"Ali Köroğlu" <${process.env.EMAIL_USER}>`,
          to: email,
          subject: `Mesajın ulaştı! 🚀`,
          html: `<p>Merhaba ${name}, mesajını aldım. En kısa sürede dönüş yapacağım.</p>`,
        }),
      ]);
      
      console.log("✅ Mailler başarıyla gönderildi.");

    } catch (mailError) {
      // 5. HATA YÖNETİMİ: Mail gitmedi ama DB'ye kaydettik.
      // Bu hatayı logluyoruz ki sen sonra bakıp "Aa mail sunucum bozulmuş" de.
      // Ama kullanıcıya "Başarılı" dönüyoruz çünkü mesajını aldık.
      console.error("⚠️ UYARI: Mesaj DB'ye kaydedildi ama MAİL gönderilemedi.", mailError);
    }

    // Her durumda başarılı dönüyoruz
    return NextResponse.json({ success: true, message: 'Mesajınız alındı!' });

  } catch (error) {
    console.error('🔴 KRİTİK HATA (DB Hatası):', error);
    // Sadece Veritabanı kaydı başarısız olursa kullanıcıya hata dönüyoruz.
    return NextResponse.json(
      { success: false, message: 'Mesaj kaydedilemedi, lütfen tekrar deneyin.' }, 
      { status: 500 }
    );
  }
}