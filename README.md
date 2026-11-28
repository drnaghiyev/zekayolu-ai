# ZəkaYolu AI (Android tətbiqi)

7-ci sinif riyaziyyat, Azərbaycan dili və ingilis dili üzrə fərdi təhsil prototipi.
Tətbiq `www/index.html` faylındadır. GitHub Actions onu Android APK-ya çevirir.
Şagirdin irəliləyişi yalnız telefonda saxlanılır, heç bir serverə göndərilmir.

## Bir dəfəlik quraşdırma

1. **GitHub-da yeni repository yarat** (ad: `zekayolu-ai`). Repository **public** olmalıdır,
   çünki tətbiq yeniliyi GitHub-dan public şəkildə yoxlayır. Kodda heç bir parol və ya açar yoxdur.
2. **Bu qovluğun məzmununu repository-yə yüklə.** Ən asanı GitHub Desktop-dur.
   `.github/workflows/build-apk.yml` faylının da yükləndiyindən əmin ol.
3. **İmza açarı yarat.** Bu açar hər yeniləmənin eyni tətbiq kimi qurulmasını təmin edir.
   Terminalda (Java və ya Android Studio lazımdır):

   ```
   keytool -genkeypair -v -keystore zekayolu.keystore -alias zekayolu -keyalg RSA -keysize 2048 -validity 10000
   base64 -w0 zekayolu.keystore        # Mac-da: base64 -i zekayolu.keystore
   ```

   GitHub-da `Settings > Secrets and variables > Actions > New repository secret` ilə 4 secret əlavə et:

   | Ad | Dəyər |
   |---|---|
   | KEYSTORE_BASE64 | yuxarıdakı base64 çıxışı |
   | KEYSTORE_PASSWORD | açar faylı üçün seçdiyin parol |
   | KEY_ALIAS | zekayolu |
   | KEY_PASSWORD | açar üçün parol |

   **`zekayolu.keystore` faylının ehtiyat nüsxəsini saxla.** İtirsən, mövcud tətbiqi yeniləmək mümkün olmaz.
   Faylı repository-yə yükləmə.

## İlk APK

```
git tag v1.0.0
git push origin v1.0.0
```

`Actions` bölməsində iş bitəndən sonra `Releases` səhifəsində `zekayolu-ai.apk` görünəcək.
Qızının telefonunda həmin linki aç, APK-nı endir və quraşdır. Android bir dəfə
"bu mənbədən tətbiq quraşdırmağa icazə ver" soruşacaq.

## Yeniləmə necə işləyir

1. Kodu dəyiş və commit et. **Commit mesajının ilk sətri şagirdə yenilik qeydi kimi görünəcək**
   (məsələn: `Yeni: məntiq oyunları və dərs xatırlatması`).
2. Yeni versiya nömrəsi ilə tag göndər:
   ```
   git tag v1.0.1
   git push origin v1.0.1
   ```
3. GitHub yeni APK yığır və Release-ə yükləyir.
4. Telefonda tətbiq açılanda (və ya hər 6 saatdan bir) yeni versiya yoxlanılır.
   Varsa, ekranda "Yeni versiya var" xəbərdarlığı və **Yenilə** düyməsi çıxır.
   Düyməyə basanda yeni APK endirilir, telefon quraşdırmanı təsdiq etməyi soruşur.

## Məhdudiyyətlər

- Android, Google Play xaricindəki tətbiqləri səssiz yeniləməyə icazə vermir. Şagird son addımda
  quraşdırmanı özü təsdiqləməlidir.
- Xəbərdarlıq tətbiq açıq olanda göstərilir. Tətbiq bağlı olanda push bildirişi üçün Firebase
  Cloud Messaging lazımdır, hələ qurulmayıb.
- Tətbiqi silsən, şagirdin irəliləyişi də silinir (yalnız telefonda saxlanılır). Yeniləmə isə məlumatı silmir.
- Real AI, hesablar və server hələ yoxdur. Bu, işlək prototipdir.
