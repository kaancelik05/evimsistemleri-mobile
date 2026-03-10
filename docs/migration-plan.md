# Evim Sistemleri Mobile Plan

## Hedef

Mevcut Next.js uygulamasındaki hesaplama mantigini, Supabase tabanli auth/veri akislarini ve son kullanici ekranlarini Expo tabanli iOS/Android uygulamasina tasimak.

## Kapsam

- Ev ve araba finansmani hesaplayicilari
- Supabase auth: giris, kayit, sifre sifirlama
- Kullanici profili ve hesaplama gecmisi
- Blog listeleme ve detay
- Statik bilgilendirme ekranlari
- Iletisim akisinin mobil uyarlamasi

## Teknik Kararlar

- Expo SDK `55`
- React Native `0.83`
- Expo Router tabanli navigasyon
- Mobilde session persistence icin Supabase + AsyncStorage
- Web ile ayni hesaplama motoru icin ayrik `src/lib/payment-plan.ts`

## Asamalar

1. Proje iskeleti ve bagimliliklar
2. Paylasilan domain katmani
3. Auth provider ve navigation
4. Hesaplayici ekranlari
5. Profil/gecmis/blog ekranlari
6. Kalan statik ekranlar ve entegrasyon tamamlama
7. Cihaz/simulator smoke test

## Notlar

- Web tarafindaki anonim `/api/calculations` rotasi su an gecici stub durumunda. Mobil uygulamada ayni davranis icin opsiyonel web API taban adresi desteklenecek; giris yapmis kullanicilarda esas kayit Supabase tablolarina yapilacak.
- Google OAuth ve sifre sifirlama deep linkleri icin Supabase redirect URL ayarlarina mobil scheme eklenmesi gerekecek.
