# AZN ilə alış və satış

Terminal BTC/USD, ETH/USD və SOL/USD qrafiklərində “Al” və “Sat” formasını göstərir. Alışa AZN, satışa aktiv miqdarı daxil edilir. Təsdiq ekranında miqdar, komissiya və yekun AZN məbləği göstərilir. Qrafik məlumatından sifariş qiyməti hesablanmır. Demo əməliyyatları əvvəlki qaydada işləyir.

## Broker bağlantısı

İcra xidməti qoşulana qədər sifariş qəbulu bağlıdır. Serverdəki `api/_payments/spot-provider.js` modulunu brokerin protokoluna uyğunlaşdırın və ya aşağıdakı müqaviləni dəstəkləyən öz xidmətinizə qoşun. Bu ünvan birjanın açıq qiymət API-si üçün nəzərdə tutulmayıb.

| Server dəyişəni | Təyinat |
|---|---|
| `OX_SPOT_URL` | İcra xidmətinin HTTPS baza ünvanı |
| `OX_SPOT_TOKEN` | Yalnız serverdə saxlanılan Bearer tokeni |
| `OX_SPOT_ENABLED` | `1` sifariş qəbuluna icazə verir. Standartda bağlıdır. |

Açarları GitHub-a və brauzerə göndərməyin. İcra xidməti OXINVO istifadəçisini özündəki uyğun hesaba bağlamalı, ticarət icazəsini və real vəsaiti yoxlamalı, aktivin saxlanmasını və AZN hesablaşmasını təmin etməlidir. İlkin ödəniş mənbəyi təsdiqlənmiş sərbəst AZN və bu modulun uçotunda sərbəst olan aktivlər istifadə olunur. Kreditlə satış yoxdur.

## Sorğular

Bütün sorğular JSON ilə POST edilir. Hər sorğuda `Authorization` və `Idempotency-Key` başlıqları var. Ümumi sahələr `orderId` (UUID), `accountId` (üzvün UUID-si), `asset` (BTC, ETH, SOL), `side` (buy, sell) və `currency` (AZN) olur. Cavab eyni sahələri dəyişmədən qaytarmalıdır.

1. `/quote` alışda `cents` (komissiya daxil tam qəpik), satışda `units` (aktivin 100 milyonda biri ilə tam ədəd) qəbul edir. Cavabda `status` dəyəri `quoted` olur. `quoteId`, `expiresMs` (Unix millisaniyə, 1–120 saniyə), `cents`, `units` və `fee` (tam qəpik) tələb edilir. Satışdakı `cents` komissiyadan sonra hesaba daxil olan məbləğdir. `quoteId` xidmət daxilində unikal olmalıdır. Qiymət sorğusu heç bir əməliyyat icra etmir.
2. `/execute` təsdiqdən sonra ümumi sahələri, qiymət təklifinin beş sahəsini və `execute-<orderId>` açarını alır. İcra xidməti həmin sifarişi ən çox bir dəfə icra etməli, vaxtı keçmiş təklifi rədd etməli və yekun qiymətə zəmanət verməlidir. Qismən icra bu modulda dəstəklənmir. Yalnız tam hesablaşma olduqda `status` dəyəri `filled` və unikal `receipt` qaytarılır. İcra edilmədiyi qəti təsdiqlənibsə `rejected`, digər hallarda `pending` qaytarılır. Hər üç nəticə üçün HTTP 200 və bütün sifariş sahələri dəyişmədən tələb olunur.
3. `/status` eyni məlumatlarla sifarişin cari vəziyyətini qaytarır. Bu sorğu yeni sifariş yaratmamalı və köhnə cavabı keşdən verməməlidir. İcra cavabı itərsə sistem yalnız vəziyyəti soruşur. Qeyri-müəyyən nəticədə məbləğ ehtiyatda qalır. “Statusu yenilə” düyməsi və açıq terminalda 8 saniyəlik yoxlama var. Terminal bağlı olanda yoxlama yenidən açılışda davam edir. Ayrı fon prosesi daxil deyil.

Hər aktiv üzrə ən kiçik vahid 0.00000001-dir. Məbləğ həddi bir sifariş üçün 1 000 000 AZN-dir. Xidmət daha sərt hədd tətbiq edə bilər. Bir üzvün eyni anda yalnız bir təsdiqlənmiş, nəticəsi gözlənilən sifarişi ola bilər. Nəticəsi gözlənilən sifariş varsa, xidməti və ya onun ünvanını dəyişməzdən əvvəl həmin sifarişi uzlaşdırın.

## Yoxlama və yerləşdirmə

Node 24 və lokal Chromium ilə aşağıdakı əmrləri istifadə edin.

```sh
npm ci
npm run build
node --test tests/*.test.mjs
CHROMIUM_PATH=/usr/bin/chromium node tests/spot-browser.mjs
```

Sınaqlar təcrid olunmuş PostgreSQL və yerli broker cavablarından istifadə edir. Öz inteqrasiyanızı əvvəlcə brokerin sınaq sistemində yoxlayın. `008_spot.sql` ilk API bağlantısında tətbiq olunur və `ox_azn_available` görünüşünə sifariş üzrə ehtiyatı və yekun hesablaşmanı əlavə edir. Ehtiyat nüsxəsi götürün. Aktiv sifarişlər və ya qalıqlar varsa əvvəlki balans görünüşünü bərpa etməyin. Canlı bazada dəyişiklik bu kodun GitHub-a yazılması ilə icra olunmur.
