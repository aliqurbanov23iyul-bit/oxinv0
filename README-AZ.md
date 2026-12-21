# OXINVO · Əl ilə yoxlanan depozit və çıxarışlar

## Maliyyə komandası üçün

- /admin#/methods bölməsində biznesin qəbul kartını və bankda görünən alıcı adını daxil edin. Yalnız müştəriyə göstərilməsi nəzərdə tutulan kartı qeyd edin. Kart nömrəsi təsdiqdən sonra admin panelində maskalanır. CVV, PIN və bank şifrəsi daxil etməyin.
- Kartı dəyişmək və ya qəbulu dayandırmaq üçün eyni bölmədən istifadə edin. Yeni deploy tələb olunmur. Əvvəlki rekvizitlə artıq göndərilmiş ödənişləri sorğu ID-si və bank çıxarışı ilə ayrıca tutuşdurun. Müştəridən ikinci dəfə ödəniş istəməyin.
- Tether üçün TRC20, ERC20 və BEP20 şəbəkələri dəstəklənir. Hər şəbəkədə qəbul ünvanını ayrıca yoxlayın. Görünürlük və USDT qəbulu seçimlərini işarələyib yadda saxlayın. Əvvəlki önizləmə ünvanları avtomatik aktivləşmir.
- /admin#/deposits bölməsində alıcını, göndərənin kimliyini, məbləği və bankda tamamlanmış əməliyyat ID-sini tutuşdurun. İlkin bank hesabına maliyyə sistemində daimi, unikal kod verin. Həmin hesab üçün həmişə eyni kodu işlədin. Fərqli hesablar üçün eyni kodu istifadə etməyin. Kart nömrəsi və ya tam bank rekviziti yazmayın. Kodda 5–48 latın hərfi, rəqəm, alt xətt və ya defis işlədin.
- USDT üzrə müştərinin TXID-sini müstəqil yoxlayın. Şəbəkə, token, ünvan, məbləğ, göndərənin müştəriyə aid olması və əməliyyatın yekunlaşması yoxlanmalıdır. Qaytarma üçün yalnız təsdiqlənmiş ilkin göndərən ünvanını yazın. Birja, ortaq hesab və ya geri ödəniş üçün yararsız ünvanı təsdiqləməyin. Məlumat uyğun gəlmirsə sorğunu yoxlamada saxlayın.
- Təsdiq AZN balansını bir dəfə artırır. 1 USDT = 1,70 AZN sabitdir. USDT depoziti iki onluq rəqəmlə daxil edilir. Balans qəpiyə yuvarlaqlaşdırılır. AZN depozitinin standart minimumu 5 AZN, USDT üçün 2,95 USDT-dir.
- /admin#/withdrawals bölməsində sorğunu yoxlamaya götürün. Hər ilkin hesab və şəbəkə üçün minimum çıxarış 50 AZN-dir. Yalnız eyni istifadəçinin eyni təsdiqlənmiş mənbədəki depozitləri birləşir. Əvvəlki depozit üçün mənbə yoxdursa /admin#/transactions bölməsində həmin depoziti açın və bank qeydləri əsasında mənbə kodunu təsdiqləyin.
- Köçürməni yalnız ilkin bank hesabına və ya eyni şəbəkədəki ilkin şəxsi ünvana maliyyə əməkdaşı özü edir. Əvvəlcə digər əməkdaşın artıq göndərmədiyini və faktiki ünvanın qeydə uyğun olduğunu təsdiqləyin. USDT qarşılığı altı onluq rəqəmlə göstərilir. Yalnız köçürmə tamamlandıqdan sonra mənbə kodunu və ya ünvanı təkrar daxil edin, çıxan əməliyyatın ID-sini və ya TXID-sini yazın. Panel faktiki köçürməni etmir və kənarda seçilmiş alıcını avtomatik yoxlamır. Ləğv və rədd gözləyən məbləği sərbəst buraxır.
- İdarəetmə mövcud admin sessiyası ilə işləyir. Ayrı əməkdaş hesabları və fərdi imza sistemi əlavə edilməyib. Daxili audit jurnalı bank sənədlərini əvəz etmir.

## Texniki qeydlər

Vercel Production mühitində OX_CARD_STORAGE_KEY 32 baytlıq təsadüfi açarın 64 simvolluq hex yazılışıdır. Bu açarı repoya yazmayın və saxlanmış kart yenidən şifrələnmədən dəyişməyin. Kart AES-256-GCM ilə şifrələnir. OX_RECEIVING_CARD və OX_RECEIVING_NAME yalnız paneldə hələ heç bir seçim edilməyibsə əvvəlki quraşdırmalar üçün işləyir. API mövcud PostgreSQL bazasında miqrasiyaları tranzaksiyada tətbiq edir. Köhnə server koduna təkbaşına qayıtmayın, çıxarış bölüşdürmələri yeni sxemdən asılıdır.

Node 24 ilə npm ci, npm run build, npm test və CHROMIUM_PATH ilə npm run test:browser işlədin. JSX dəyişəndə payments/admin.js faylını yenidən yığın. Sınaqlar lokal PostgreSQL və uydurma məlumatlardan istifadə edir. Test ünvanlarına və kartlara pul göndərməyin.
