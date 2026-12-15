# دراسة وتعليم | Dirasah & Taalim

Interactive Arabic mathematics for Grade 8 · Syria · Algebra, Unit 1.

مشروع تعليمي مجاني من إعداد يزن، مؤسس [ZoZoPeak.com](https://zozopeak.com/).

[Live lessons / الدروس المباشرة](https://yazanzozopeak.github.io/dirasah-taalim-g8/)

| الدرس | ملفات الطالب | ملفات الأستاذ |
|---|---|---|
| ١. الجمع والطرح للأعداد العادية | [HTML](add-subtract.html) · [Markdown](student.md) | [HTML](teacher.html) · [Markdown](teacher.md) |
| ٢. الضرب للأعداد العادية | [HTML](multiply.html) · [Markdown](multiply.md) | [HTML](multiply-teacher.html) · [Markdown](multiply-teacher.md) |
| ٣. القسمة للأعداد العادية | [HTML](divide.html) · [Markdown](divide.md) | [HTML](divide-teacher.html) · [Markdown](divide-teacher.md) |

## Development / التطوير

- HTML contains the lesson structure, Arabic copy, styles, and JSON-LD.
- The interactive exercises live in `add-subtract-lesson.js`, `multiply-lesson.js`, and `divide-lesson.js`. Shared fraction formatting for the addition lesson and teacher pages lives in `fraction-format.js`. These are JavaScript, not Java.
- Python 3.10+ runs the static build and checks relative links, assets, anchors, canonicals, sitemap parity, and the lesson list in `llms.txt`. No third-party Python packages are needed. The live site remains static and does not run Python on the server.

```sh
python build_site.py
python build_site.py --out dist
python -m http.server 8000 --directory dist
```

Open http://localhost:8000/ for local development. Pick a fresh output directory when rebuilding.

To add a lesson: add the student and teacher HTML/Markdown plus a separate JS file if interactive; link both pages in the homepage and the HTML index, then update the canonical URLs, XML sitemap and `llms.txt`. Run validation and test the exercise with a keyboard and at a narrow viewport before publishing to GitHub Pages.

المصدر المرجعي: [كتاب الجبر السوري للثامن، طبعة 2025–2026، الصفحات 5–16](https://www.app.minhaji.net/download/3772). الشرح والرسوم والتمارين هنا من إعداد المشروع، وليس هذا مستودعاً حكومياً. لا يحتوي على نسخة من الكتاب أو بيانات طلاب.
