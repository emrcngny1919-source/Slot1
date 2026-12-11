# GOLD STAR SLOT

Bu depo, Telegram botundan bağımsız GOLD STAR SLOT Android/PWA oyun projesini içerir.

## Render ücretsiz kurulum

Depodaki `render.yaml` Blueprint yapılandırması doğrudan `npm install` ve `npm start` komutlarını kullanır. ZIP arşivine gerek yoktur.

- Servis adı: `gold-star-slot`
- Plan: Render Free
- Kullanıcı kayıtları ve sanal GS bakiyeleri şu an ücretsiz servisin geçici dosya alanında saklanır; kalıcı garanti edilmez.
- Yönetici kullanıcı adı: `goldadmin`
- Yönetici şifresi: Render'da gizli ortam değişkeni olarak belirlenmelidir.

## Önemli

- Ücretsiz serviste kalıcı disk yoktur. Yeniden başlatma veya dağıtım sonrası kullanıcı hesapları ve sanal bakiyeler kaybolabilir.
- Bu oyun Telegram botundan ve onun bakiyesinden bağımsızdır.
- Oyun yalnızca nakde çevrilemeyen sanal GS kredileri kullanır; para yatırma, para çekme veya nakit ödül yoktur.
- Gerçek `SESSION_SECRET` ve `ADMIN_PASSWORD` değerlerini bu herkese açık depoya koyma.
- Render Dashboard'da ücretli bir plan veya disk gösterilirse onaylama.
- Android APK henüz derlenmiş değildir; sunucu yayına alındıktan sonra ayrıca Android paketi derlenmelidir.
