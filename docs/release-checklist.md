# Mobile Release Checklist

## Repo Icindeki Hazirliklar

- `expo-build-properties` ile minimum platformlar `iOS 16.0` ve `Android 9 (API 28)` olarak sabitlendi.
- Uygulama kimlikleri `com.evimsistemleri.mobile` olarak tanimlandi.
- `eas.json` eklendi; development, preview ve production build profilleri hazir.
- Native tab navigasyonu icin gerekli `react-native-gesture-handler` giris dosyasina tasindi.

## Release Oncesi Zorunlu Dis Ayarlar

- App Store Connect ve Google Play Console kayitlari acilmali.
- Supabase Auth tarafina mobil redirect URL'leri eklenmeli:
  - `evimsistemleri://auth/callback`
  - `evimsistemleri://auth/update-password`
- Production ortam degiskenleri tanimlanmali:
  - `EXPO_PUBLIC_SUPABASE_URL`
  - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
  - `EXPO_PUBLIC_WEB_API_BASE_URL`
  - `EXPO_PUBLIC_EMAILJS_SERVICE_ID`
  - `EXPO_PUBLIC_EMAILJS_TEMPLATE_ID`
  - `EXPO_PUBLIC_EMAILJS_PUBLIC_KEY`
- iOS icin Apple Developer sertifika/provisioning, Android icin Play App Signing/keystore baglanmali.
- Store listing icin ekran goruntuleri, aciklama metni, gizlilik politikasi URL'si ve destek URL'si hazir olmali.

## Yerel Build Gereksinimleri

- Expo SDK 55 icin uyumlu Xcode surumu gerekli. Bu makinede `Xcode 16.2` var ve `expo-doctor` uyumsuzluk raporluyor.
- iOS native derleme icin `CocoaPods` kurulu olmali.
- Android native derleme icin JDK ve Android SDK kurulu olmali.

## Onerilen Komutlar

- `npm run doctor`
- `npm run typecheck`
- `npm run export:android`
- `npm run export:ios`
- `npx expo prebuild --platform android --no-install`
- `npx expo prebuild --platform ios --no-install`
- `eas build --platform android --profile production`
- `eas build --platform ios --profile production`
