# OXINVO · AZN ilə kartdan karta köçürmələr

Bu ZIP yalnız dəyişən və əlavə olunan fayllardan ibarətdir. Baza aliqurbanov23iyul-bit/oxinv0, main, 01e0ec38859baf08fa62cd143ed689cb565c38a7. Vercel layihəsi oxinvoo. ZIP-i ayrıca sayt kimi yerləşdirməyin. Baza dəyişibsə fərqləri əvvəlcə müqayisə edin. Faylları həmin versiyanın kök qovluğuna əlavə edin. Mövcud api/auth.js və hesab cədvəlləri tələb olunur.

## Yoxlama

Node 24 ilə npm ci, npm run build, npm test və CHROMIUM_PATH ilə npm run test:browser işlədin. npm run preview:payments müvəqqəti PostgreSQL və uydurma rekvizitlərdən istifadə edir. Test kartına pul göndərməyin. Vercel hazır payments/admin.js, payments/terminal.js və api/payments.js fayllarının sintaksisini yoxlayır. JSX dəyişəndə yenidən build edin.

## Quraşdırma

Vercel layihəsinin Environment Variables bölməsində OX_RECEIVING_CARD üçün yalnız müştəriyə göstərilməsi nəzərdə tutulan 16 rəqəmli qəbul kartını, OX_RECEIVING_NAME üçün bankda görünən alıcı adını daxil edin. Bu iki dəyər giriş etmiş sorğu sahibinə göstərilir. CVV, PIN, son istifadə tarixi, müştəri kartı və ya bank şifrəsi daxil etməyin. Kartın biznes köçürmələri üçün uyğunluğunu bankla təsdiqləyin. Dəyişənlər olmadan kataloq bağlıdır. Kart dəyişəndə köhnə sorğuda yeni kart göstərilmir. Rekvizitlər dəyişəndən sonra yeni deploy lazımdır.

Mövcud DATABASE_URL_DATABASE_URL və ya DATABASE_URL istifadə olunur. İlk API çağırışı ox_azn_ cədvəllərini yaradır. Əvvəlcə ayrıca sınaq bazasında yoxlayın. Köhnə demo tarixçəsi idxal olunmur. Canlı mühitdə heç bir dəyişiklik edilməyib.

## Əməliyyat qaydası

/az/terminal, /tr/terminal və /en/terminal səhifələrində minimum 5 AZN-dir. Müştəri kartı və alıcını yoxlayır, bank tətbiqindən özü köçürür, sonra sorğunu yoxlamaya göndərir. İlk mərhələdə 20 dəqiqə vaxt verilir. Artıq göndərilmiş sorğu əl ilə baxılana qədər gözləyir. Vaxtı keçmiş və ya səhv məbləğlə edilmiş köçürmələrdə təkrar pul göndərmədən bank çıxarışını ayrıca yoxlayın.

/admin#/methods kataloqu, /admin#/deposits gözləyən sorğuları, /admin#/transactions tarixçəni göstərir. Ödənişi sistem bankdan yoxlamır. Sorğunu bank çıxarışındakı faktiki daxilolma, göndərən, vaxt və məbləğlə tutuşdurun. Uyğunluq dəqiq deyilsə təsdiqləməyin. Təsdiq zamanı bankın əməliyyat ID-sini yazın (5–64 latın hərfi, rəqəm, tire və ya alt xətt). Təkrar ID eyni bazada qəbul edilmir. Yalnız ID-nin heşi saxlanır. Qərar yekundur. Sistem USD balansını dəyişmir və məzənnə hesablamır. Telegram təsdiqi və kripto ödənişləri daxil deyil.
