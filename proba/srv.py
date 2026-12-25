# раздаёт игру и собирает журнал со временем сервера
import http.server,sys,os,time,functools
ROOT,LOG=sys.argv[1],sys.argv[2];H=os.path.dirname(os.path.abspath(__file__));N=[0]
def log(s):
    with open(LOG,'a') as f:f.write('%.1f %s\n'%(time.time(),s))
class S(http.server.SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(s,*a):pass
    def do_POST(s):
        b=s.rfile.read(int(s.headers.get('content-length',0))).decode('utf8','replace');log(b[:9000]);s.send_response(204);s.send_header('content-length','0');s.end_headers()
    def do_GET(s):
        p=s.path.split('?')[0]
        if p in('/','/index.html'):
            N[0]+=1;log('=== СТРАНИЦА ОТКРЫТА, раз %d · %s'%(N[0],s.path));t=open(ROOT+'/index.html',encoding='utf8').read().replace('<head>','<head><script>'+open(H+'/auto.js',encoding='utf8').read()+'</script>',1).encode();s.send_response(200);s.send_header('content-type','text/html;charset=utf-8');s.send_header('content-length',str(len(t)));s.send_header('cache-control','no-store');s.end_headers();s.wfile.write(t);return
        return super().do_GET()
S.extensions_map={**S.extensions_map,'.js':'text/javascript','.mjs':'text/javascript','.webp':'image/webp','.woff2':'font/woff2','.json':'application/json','.bin':'application/octet-stream'}
http.server.ThreadingHTTPServer(('127.0.0.1',8000),functools.partial(S,directory=ROOT)).serve_forever()
