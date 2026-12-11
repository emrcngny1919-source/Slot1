# GOLD STAR SLOT

Bu depo, Telegram botundan bağımsız GOLD STAR SLOT Android/PWA oyun projesini içerir.

## Render ücretsiz kurulum

Depodaki `render.yaml` Blueprint yapılandırması, proje arşivini derleme sırasında açar ve Node.js uygulamasını başlatır. Render Dashboard'da yeni Blueprint oluştururken bu depoyu seç.

- Servis adı: `gold-star-slot`
- Plan: Render Free
- Veritabanı: SQLite, geçici dosya sistemi üzerinde (`/tmp/goldstar.db`)
- Yönetici kullanıcı adı: `goldadmin`
- Yönetici şifresi: Render Blueprint kurulumu sırasında senin belirleyeceğin gizli değer

## Önemli

- Ücretsiz serviste kalıcı disk yoktur. Servis yeniden başlatıldığında, yeniden dağıtıldığında veya uyku/yeniden başlama yaşadığında SQLite verileri kaybolabilir. Kullanıcı hesapları ve sanal bakiyeler kalıcı garanti edilmez.
- Bu oyun Telegram botundan ve onun bakiyesinden bağımsızdır.
- Oyun yalnızca nakde çevrilemeyen sanal GS kredileri kullanır; para yatırma, para çekme veya nakit ödül yoktur.
- Gerçek `SESSION_SECRET` ve `ADMIN_PASSWORD` değerlerini bu herkese açık depoya koyma.
- Render Dashboard'da ücretli bir plan veya disk gösterilirse onaylama.
- Android APK henüz derlenmiş değildir. Sunucu yayına alındıktan sonra Capacitor yapılandırmasına sunucu adresi eklenip Android paketi derlenmelidir.
