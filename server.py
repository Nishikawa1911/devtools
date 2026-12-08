# Запуск: python server.py   (ничего устанавливать не нужно, только Python 3)
import json, os, urllib.request, urllib.error
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

# читаем ключ из файла .env
if os.path.exists('.env'):
    for line in open('.env', encoding='utf-8'):
        if '=' in line and not line.startswith('#'):
            k, v = line.strip().split('=', 1)
            os.environ.setdefault(k, v)

class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory='public', **kw)

    def do_POST(self):
        if self.path != '/api/chat':
            return self.send_error(404)
        d = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        lang = 'орыс' if d.get('lang') == 'ru' else 'қазақ'
        system = ("Сен «Бағдарламаларды өңдеудің құрал-жабдықтары» пәнінің AI мұғалімісің. "
                  "Студентке қысқа, түсінікті түсіндір, мысал кел, дайын жауапты бірден берме: алдымен бағыт бер. "
                  f"Жауап тілі: {lang}. Пәннен тыс сұраққа сыпайы түрде пәнге оралт.\n"
                  "Қазіргі лекция материалы:\n" + str(d.get('lecture', ''))[:6000])
        model = os.environ.get('GEMINI_MODEL', 'gemini-2.5-flash')
        body = json.dumps({'systemInstruction': {'parts': [{'text': system}]},
            'contents': [{'role': 'model' if m['role'] == 'assistant' else 'user', 'parts': [{'text': m['content']}]}
                         for m in d.get('messages', [])[-12:]]}).encode()
        req = urllib.request.Request(
            f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent', body,
            {'content-type': 'application/json', 'x-goog-api-key': os.environ.get('GEMINI_API_KEY', '')})
        try:
            r = json.loads(urllib.request.urlopen(req).read())
            parts = r['candidates'][0]['content']['parts']
            out = {'reply': ''.join(p.get('text', '') for p in parts)}
        except urllib.error.HTTPError as e:
            out = {'error': json.loads(e.read()).get('error', {}).get('message', 'API error')}
        except Exception as e:
            out = {'error': str(e)}
        data = json.dumps(out).encode()
        self.send_response(200); self.send_header('content-type', 'application/json')
        self.end_headers(); self.wfile.write(data)

port = int(os.environ.get('PORT', 3000))
print(f'Открой в браузере: http://localhost:{port}')
ThreadingHTTPServer(('', port), H).serve_forever()
