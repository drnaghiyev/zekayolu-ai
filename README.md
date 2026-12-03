# Məktəbim AI (Android tətbiqi)

1–11-ci siniflər üçün fərdi təhsil tətbiqi: riyaziyyat, Azərbaycan dili, ingilis dili, fizika (6–11) və kimya (7–11).
Tətbiq `www/` qovluğundadır. GitHub Actions onu Android APK-ya çevirir.
Şagirdin irəliləyişi yalnız telefonda saxlanılır, heç bir serverə göndərilmir.

## Nə var (v2.0)

- **Dərslik**: hər sinif və fənn üçün bölmə və dərslər (242 dərs), mövzular məktəb proqramının ardıcıllığı ilə.
  İzahlar Məktəbim AI-ın öz mətnləridir. Dərsliyin özü üçün tətbiqdən rəsmi portala, [e-derslik.edu.az](https://e-derslik.edu.az)-a keçid var.
  Dərslik mətnləri və şəkilləri müəllif hüququ ilə qorunur, ona görə tətbiqə köçürülməyib.
- **Dərs sinifdəki kimi keçir**: giriş → yeni mövzu (qayda) → addım-addım nümunə → məşq (ipucu, həll, oxşar tapşırıq) → qiymətləndirmə (5 ballıq qiymət) → yekun.
- **Saysız tapşırıq**: 135 generator hər dəfə yeni ədədlərlə və yeni sözlərlə tapşırıq yaradır. Azərbaycan dili tapşırıqları ahəng qanunu ilə qurulur.
- **Ağıllı cavab yoxlaması**: `10/12` = `5/6`, `0,5` = `0.5`, `x = 5` = `5`, `C₄H₁₀` = `C4H10`.
- **Məktəb təqviminə uyğunluq**: hər dərsin təxmini yarımili və həftəsi; "Sinifdə harada qaldıq?" ilə fənn üzrə dəqiq yer.
  Plan və testlər yalnız sinifdə keçilmiş mövzulardan qurulur, keçilməmişlər "qabaqcadan öyrən" kimi qalır.
- **Boşluq tapma**: mövzular arası öncül əlaqələr; şagird ilişəndə əvvəlki sinfin uyğun mövzusu təklif olunur. Başlanğıc testi əvvəlki siniflərin boşluqlarını tapır.
- **KSQ / BSQ məşqi**: bölmə üzrə kiçik summativ (10 sual) və yarımil sonu böyük summativ (qaydaya uyğun siniflər və fənlər).
- **Gündəlik plan**: təkrar vaxtı çatan səhvlər, boşluqlar, keçilmiş yeni dərslər, zəif mövzular.
- **Həftəlik hesabat** valideyn üçün (kopyala / WhatsApp), **bir telefonda bir neçə şagird profili**, şriftlər tətbiqin içində (internetsiz də işləyir).
- **Səhvlər dəftəri**: 1, 3, 7, 14, 30 günlük aralıqla təkrar.
- **İmtahan rejimi**: vaxtla qarışıq test, fənlər üzrə təhlil, cavabların izahı.
- **Valideyn paneli**: son 7 gün, fənlər üzrə mənimsəmə, orta qiymət, zəif mövzular.
- Tətbiq bağlı olanda da gələn gündəlik **xatırlatma**, ingilis sözlərinin **səsləndirilməsi**, lövhə, oyunlar, söz kartları.
- **Ehtiyat nüsxə**: Ayarlar → Ehtiyat nüsxə (yeni telefona köçürmək üçün).
- AZ / RU dil seçimi, açıq və tünd görünüş, PIN kilidi.

## Kodun quruluşu

| Fayl | Nə edir |
|---|---|
| `www/js/core.js` | köməkçilər, tərcümə lüğəti, cavab yoxlaması |
| `www/js/gen-math.js`, `gen-sci.js`, `gen-lang.js` | tapşırıq generatorları |
| `www/js/curriculum.js` | siniflər, bölmələr, dərslər, qaydalar |
| `www/js/engine.js` | irəliləyiş, mənimsəmə, plan, təkrar, imtahan |
| `www/js/app.js` | interfeys |
| `tests/run.js` | avtomatik testlər (`node tests/run.js`) |

Yeni dərs əlavə etmək üçün `curriculum.js`-də uyğun sinfin bölməsinə bir sətir yaz:
`['Başlıq', 'Заголовок', 'generator', { parametrlər }]`.

## Gizli kod, açıq yeniləmə

Kod bu **gizli (private)** repozitoriyada saxlanılır. APK-lar ayrıca **açıq** `zekayolu-releases` repozitoriyasına yüklənir.
Orada kod yoxdur, yalnız APK və versiya qeydləri var. Tətbiq yenilikləri oradan yoxlayır.

Bir dəfəlik quraşdırma:

1. GitHub-da yeni **public** repo yarat: `zekayolu-releases`. "Add a README file" seçimini işarələ, çünki repo boş olmamalıdır.
2. Token yarat: `Settings` (profil) → `Developer settings` → `Fine-grained tokens` → `Generate new token`.
   - Repository access: **Only select repositories** → `zekayolu-releases`
   - Permissions → Repository → **Contents: Read and write**
3. `zekayolu-ai` → `Settings` → `Secrets and variables` → `Actions` → `New repository secret`:
   ad `RELEASES_TOKEN`, dəyər yuxarıdakı token.
4. İlk v2.0.0 versiyasını buraxandan sonra `zekayolu-ai` → `Settings` → `General` → `Danger Zone` → **Change visibility → Private**.
   Ardıcıllıq vacibdir: v2.0.0 repo hələ açıq ikən buraxılmalıdır ki, telefondakı v1.2.0 onu görsün.
   v2.0.0 və sonrakı versiyalar artıq `zekayolu-releases`-ə baxır.

## İmza açarı (bir dəfə)

```
keytool -genkeypair -v -keystore zekayolu.keystore -alias zekayolu -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 zekayolu.keystore        # Mac-da: base64 -i zekayolu.keystore
```

Secret-lər: `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS` (zekayolu), `KEY_PASSWORD`.
**`zekayolu.keystore` faylının ehtiyat nüsxəsini saxla.** İtirsən, mövcud tətbiqi yeniləmək mümkün olmaz.

## Avtomatik yeniləmə (GitHub versiyası)

- Hər buraxılışda APK ilə yanaşı `www.zip` (tətbiqin veb hissəsi) yüklənir. Release qeydinin sonunda `native: X.Y.Z` sətri olur.
- Tətbiq açılanda yeni versiyanı yoxlayır. Telefondakı APK versiyası `native` versiyasından köhnə deyilsə, `www.zip`
  arxa planda endirilir (@capgo/capacitor-updater, öz serverimiz — statistika söndürülüb) və tətbiq arxa plana keçəndə özü yenilənir.
- Android hissəsi dəyişəndə (yeni plaqin, Capacitor versiyası və s.) `NATIVE_VERSION` faylında versiyanı artır. Onda tətbiq APK quraşdırmağı təklif edir.
- GitHub APK paket ID-si `az.zekayolu.app` (köhnə tətbiqin üzərinə yazılır), Google Play AAB isə `az.mektebim.app`.
- Google Play versiyasında bu mexanizm söndürülüb — yeniləməni Play edir.

## Yeni versiya buraxmaq

1. Dəyiş və commit et. **Commit mesajının ilk sətri şagirdə yenilik qeydi kimi görünür.**
2. GitHub-da `Actions` → `APK yarat və Release-ə yüklə` → **Run workflow** düyməsini bas, versiyanı yaz (məs. `v2.0.1`) və təsdiqlə.
   Və ya tag göndər: `git tag v2.0.1 && git push origin v2.0.1`.
3. GitHub testləri işlədir, APK yığır və onu `zekayolu-releases`-ə yükləyir.
4. Telefonda tətbiq açılanda (və hər 6 saatdan bir) yeni versiya yoxlanılır və **Yenilə** düyməsi çıxır.

## Ad dəyişikliyi (v2.1)

Play-də başqa tərtibatçının "Zeka Yolu" adlı oyunu olduğu üçün tətbiq **Məktəbim AI** adlandırıldı, paket ID-si `az.mektebim.app` oldu.
v2.2.0-dan GitHub versiyası yenidən `az.zekayolu.app` ilə yığılır və köhnə tətbiqin üzərinə yazılır; `az.mektebim.app` yalnız Google Play üçündür. v2.1.0-ı GitHub-dan quran varsa, o ayrıca tətbiq kimi qalır. İrəliləyişi köçürmək üçün köhnə tətbiqdə **Ayarlar → Ehtiyat nüsxə → Kopyala**,
yenisində **Bərpa et** istifadə et, sonra köhnəni sil. Repozitoriya adları (`zekayolu-ai`, `zekayolu-releases`) dəyişməyib.

## Məhdudiyyətlər

- Android, Google Play xaricindəki tətbiqləri səssiz yeniləməyə icazə vermir. Son addımda quraşdırmanı şagird özü təsdiqləyir.
- APK-nın içindəki JavaScript kodu texniki bilikli biri tərəfindən açılıb oxuna bilər. Repo gizli olsa da, bu, bütün mobil veb tətbiqlərinə aiddir.
- Real AI, hesablar və server hələ yoxdur. Valideyn paneli yalnız həmin telefondakı məlumatı göstərir.
- Tətbiqi silsən, irəliləyiş də silinir. Ehtiyat nüsxəni Ayarlardan götür.
