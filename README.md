# جَدول — CSV عربي بدون إنترنت

افتح ملف CSV (أو الصق بياناته) وشوفه جدول عربي مرتب، وبعدين حوّله JSON أو نزّله CSV تاني. بيقرأ UTF-8 تلقائيًا، وبيقرأ ملفات إكسل العربية بترميز Windows-1256 لما تختاره. كل حاجة على جهازك.

## التشغيل
python3 -m http.server 8080 ثم افتح http://localhost:8080

## الملفات
- index.html — الواجهة.
- app.js — القراءة والترميز والجدول والتنزيل.
- papaparse.min.js — مكتبة Papa Parse (MIT) كما هي.
- jadwal.css — طبقة التطبيق فوق نظام «نَوى».
- sw.js — عامل خدمة بكاش jadwal-*.
- manifest.webmanifest + icon.svg — التثبيت.
- LICENSE — رخصة MIT للمكتبة. NOTICE — قائمة التغييرات.

## الترخيص
كود الواجهة © جَدول contributors. مكتبة CSV تحت MIT (انظر LICENSE وNOTICE).
