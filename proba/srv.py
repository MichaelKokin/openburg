# раздаёт игру и собирает журнал со временем сервера
import http.server,sys,os,time,functools,re
ROOT,LOG=sys.argv[1],sys.argv[2];H=os.path.dirname(os.path.abspath(__file__));N=[0]
def log(s):
    with open(LOG,'a') as f:f.write('%.1f %s\n'%(time.time(),s))
class S(http.server.SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(s,*a):pass
    def do_POST(s):
        b=s.rfile.read(int(s.headers.get('content-length',0)))
        if s.path=='/tik':open('/tmp/tik','w').close();s.send_response(204);s.send_header('content-length','0');s.end_headers();return
        if s.path.startswith('/kadr/'):
            n=''.join(c for c in s.path[6:] if c.isalnum() or c in'-_')[:60];open(os.path.join(os.path.dirname(LOG),n+('.txt' if n.endswith('-msl') else '.bmp')),'wb').write(b);s.send_response(204);s.send_header('content-length','0');s.end_headers();return
        b=b.decode('utf8','replace');log(b[:9000]);s.send_response(204);s.send_header('content-length','0');s.end_headers()
    def do_GET(s):
        # v=N в адресе: та же игра, но файлы из proba/vN подменены. Так в одной пробе идут «с правкой» и «без»
        p,_,q=s.path.partition('?');s.directory=ROOT;m=re.search(r'(?:^|&)v=(\d+)',q)
        if m and p=='/':s.send_response(302);s.send_header('location','/v%s/?%s'%(m[1],q));s.send_header('content-length','0');s.end_headers();return
        m=re.match(r'/v(\d+)(/.*)$',p)
        if m:
            p=m[2];s.path=p
            if os.path.isfile(H+'/v'+m[1]+p):s.directory=H+'/v'+m[1]
        if p=='/kontrol':  # простая страница без игры: видно ли её на снимке экрана вообще
            t='<!DOCTYPE html><meta charset=utf-8><title>kontrol</title><body style="margin:0;background:#2b5;font:700 64px sans-serif;color:#fff"><p style="margin:40px">КОНТРОЛЬ: обычный текст</p><button style="margin:40px;font-size:40px">кнопка</button><div style="width:300px;height:200px;margin:40px;background:#d22"></div>'.encode()
            s.send_response(200);s.send_header('content-type','text/html; charset=utf-8');s.send_header('content-length',str(len(t)));s.end_headers();s.wfile.write(t);return
        if p=='/okno':  # игра в окошке размером с экран айфона: столько же точек, сколько рисует он
            t=('<!DOCTYPE html><meta charset=utf-8><title>okno</title><body style="margin:0;background:#555"><iframe allow="autoplay" style="border:0;width:402px;height:714px" src="/?%s"></iframe>'%s.path.partition('?')[2].replace('"','')).encode();s.send_response(200);s.send_header('content-type','text/html;charset=utf-8');s.send_header('content-length',str(len(t)));s.end_headers();s.wfile.write(t);return
        if p in('/','/index.html'):
            N[0]+=1;log('=== СТРАНИЦА ОТКРЫТА, раз %d · %s'%(N[0],s.path));t=open(ROOT+'/index.html',encoding='utf8').read().replace('<head>','<head><script>'+open(H+'/auto.js',encoding='utf8').read()+'</script>',1).encode();s.send_response(200);s.send_header('content-type','text/html;charset=utf-8');s.send_header('content-length',str(len(t)));s.send_header('cache-control','no-store');s.end_headers();s.wfile.write(t);return
        return super().do_GET()
S.extensions_map={**S.extensions_map,'.js':'text/javascript','.mjs':'text/javascript','.webp':'image/webp','.woff2':'font/woff2','.json':'application/json','.bin':'application/octet-stream'}
http.server.ThreadingHTTPServer(('127.0.0.1',8000),functools.partial(S,directory=ROOT)).serve_forever()
