# GOLD STAR SLOT

Bu depo, Telegram botundan bağımsız GOLD STAR SLOT Android/PWA oyun projesini içerir.

## Render kurulumu

Depodaki `render.yaml` Blueprint yapılandırması, proje arşivini derleme sırasında açar ve Node.js uygulamasını başlatır. Render Dashboard'da yeni Blueprint oluştururken bu depoyu seç.

- Servis adı: `gold-star-slot`
- Veritabanı: SQLite, Render kalıcı diski üzerinde
- Yönetici kullanıcı adı: `goldadmin`
- Yönetici şifresi: Render Blueprint kurulumu sırasında senin belirleyeceğin gizli değer

## Önemli

- Bu oyun Telegram botundan ve onun bakiyesinden bağımsızdır.
- Oyun yalnızca nakde çevrilemeyen sanal GS kredileri kullanır; para yatırma, para çekme veya nakit ödül yoktur.
- Gerçek `SESSION_SECRET` ve `ADMIN_PASSWORD` değerlerini bu herkese açık depoya koyma.
- Blueprint, kalıcı diskli Starter web servisi tanımlar. Ücretini Render ekranında kontrol etmeden Apply/Deploy adımını onaylama.
- Android APK henüz derlenmiş değildir. Sunucu yayına alındıktan sonra Capacitor yapılandırmasına sunucu adresi eklenip Android paketi derlenmelidir.
