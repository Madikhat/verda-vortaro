// Генерирует reminders/HHMM.ics — ежедневные напоминания для календаря (каждые 30 минут с 06:00 до 23:30).
// Время «плавающее» (без часового пояса): календарь телефона показывает его в местном времени.
// Запуск: node tools/make-reminders.js
const fs = require('fs'), path = require('path');
const out = path.join(__dirname, '..', 'reminders'); fs.mkdirSync(out, {recursive: true});
const URL = 'https://madikhat.github.io/verda-vortaro/';
const start = '20261212';
for (let h = 6; h < 24; h++) for (const m of [0, 30]) {
  const hm = String(h).padStart(2, '0') + String(m).padStart(2, '0');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Verda Vortaro//RU', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT', `UID:verda-vortaro-daily-${hm}@madikhat.github.io`, 'DTSTAMP:20261212T000000Z',
    `DTSTART:${start}T${hm}00`, 'DURATION:PT20M', 'RRULE:FREQ=DAILY',
    'SUMMARY:Эсперанто: 20 минут в Verda Vortaro',
    `DESCRIPTION:Повторите слова\\, пройдите урок и скажите пару фраз вслух. ${URL}`,
    `URL:${URL}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Пора заниматься эсперанто!', 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
  fs.writeFileSync(path.join(out, hm + '.ics'), ics);
}
console.log('ok', fs.readdirSync(out).length);
